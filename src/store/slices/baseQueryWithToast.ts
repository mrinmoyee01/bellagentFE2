import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { FetchArgs, BaseQueryApi, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";

import { logout, setUser } from "./authSlice";

import { ensureCorrelationHeaders, extractCorrelationFromMeta } from "@/utils/correlation";
import { envConfig } from "@/configs/env";

// import { type RootState } from "@/store/store";   // commented to avoid circular dependency

import { cookieStorage } from "@/store/cookieStorage.ts";
import { ensureIdempotencyHeader, generateIdempotencyKey } from "@/utils/idempotency";

export type FetchArgsWithSkipToast = FetchArgs & {
	skipSuccessToast?: boolean;
	skipErrToast?: boolean;
	/** Optional: provide your own Idempotency-Key for explicit retries */
	idempotencyKey?: string;
	/** override X-Correlation-Id for this call (otherwise auto-generated) */
	correlationId?: string;
	/** optional tag for grouping in observability dashboards (sent as X-Case-Tag) */
	caseTag?: string;
};

interface FactoryOptions {
	baseUrl: string;
	logUserOutOn401?: boolean;
}

interface DecodedToken {
	exp?: number;
}

// Threshold: if token expires within this many milliseconds, proactively refresh.
const REFRESH_THRESHOLD_MS = 10 * 60 * 1000; // 10 minutes

/** Concurrency guard for refresh */
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

/**
 * Helper: decode JWT safely and return { token, expMs } or null
 */
function getTokenExpiryMs(token?: string | null): { token: string; expMs?: number } | null {
	if (!token) return null;
	const raw = token.startsWith("Bearer ") ? token.slice(7) : token;
	const isLikelyJwt = raw.split(".").length === 3;
	if (!isLikelyJwt) return { token: raw, expMs: undefined };
	try {
		const decoded = jwtDecode<DecodedToken>(raw);
		const expMs = decoded?.exp ? decoded.exp * 1000 : undefined;
		return { token: raw, expMs };
	} catch {
		// fail-open: treat as opaque if decode fails
		return { token: raw, expMs: undefined };
	}
}

/**
 * Refresh access/refresh tokens and update redux user/token atomically.
 * Returns new access token or null if refresh not possible.
 */
async function refreshTokens(baseUrl: string, api: BaseQueryApi) {
	if (isRefreshing) return refreshPromise!;
	const rt = localStorage.getItem("bellagent_refresh_token");
	if (!rt) return null;

	isRefreshing = true;
	refreshPromise = fetch(`${baseUrl}auth/refresh`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"x-refresh-token": rt,
			"Idempotency-Key": generateIdempotencyKey(),
		},
		body: JSON.stringify({ refreshToken: rt }),
	})
		.then((r) => r.json())
		.then((json) => {
			if (!json?.success) throw new Error(json?.message || "Refresh failed");
			// (inside the .then after refresh call)
			const { accessToken, refreshToken, user } = json.data || {};
			if (accessToken) {
				localStorage.setItem("bellagent_token", accessToken);
				if (refreshToken) localStorage.setItem("bellagent_refresh_token", refreshToken);

				// Update session version from refresh response if available
				if (user?.sessionVersion) {
					localStorage.setItem("bellagent_session_version", user.sessionVersion);
				}

				// user may be explicitly null from backend — try stored user safely
				let currentUser = user ?? null;
				if (!currentUser) {
					const raw = localStorage.getItem("bellagent_user");
					if (raw) {
						try {
							currentUser = JSON.parse(raw);
						} catch {
							currentUser = null;
						}
					}
				}

				// If logout started while refresh was in-flight, abort any state updates
				if ((window as any)._loggingOut) {
					// return null to signal we couldn't refresh because logout is in progress
					return null;
				}

				api.dispatch(setUser({ user: currentUser, token: accessToken }));
				return accessToken as string;
			}

			return null;
		})
		.finally(() => {
			isRefreshing = false;
			refreshPromise = null;
		});

	return refreshPromise;
}

/**
 * RTK Query baseQuery with:
 * - Authorization header from redux/localStorage
 * - Auto refresh + retry on 401 / TOKEN_EXPIRED
 * - Global toasts (success for mutations, error for failures)
 * - Forced logout on /auth/me failures
 * - Optional logout/invalidate on generic 401s
 * - Trial/profile validations for subscription operations
 */
export function createBaseQueryWithToast({ baseUrl, logUserOutOn401 = true }: FactoryOptions) {
	const rawBase = fetchBaseQuery({
		baseUrl,
		prepareHeaders: (headers, { getState }) => {
			const state: any = getState();
			const token = state?.auth?.token || localStorage.getItem("bellagent_token");
			if (token) headers.set("Authorization", `Bearer ${token}`);

			// const rt = localStorage.getItem("bellagent_refresh_token");
			// if (rt) headers.set("x-refresh-token", rt);

			// Inject session version if available
			const sessionVersion =
				state?.auth?.user?.sessionVersion || localStorage.getItem("bellagent_session_version");
			if (sessionVersion) {
				headers.set("x-session-version", sessionVersion);
			}

			return headers;
		},
	});

	return async (args: string | FetchArgsWithSkipToast, api: BaseQueryApi, extraOptions: object) => {
		// Extract skipSuccessToast and skipErrToast and normalize args
		let skipSuccessToast = false;
		let skipErrToast = false;
		let realArgs: string | FetchArgs = args as any;

		if (typeof args === "object") {
			// Remove the toast flags before sending to rawBase
			const { skipSuccessToast: _skipSuccess, skipErrToast: _skipErr, ...rest } = args as FetchArgsWithSkipToast;
			skipSuccessToast = _skipSuccess ?? false;
			skipErrToast = _skipErr ?? false;
			realArgs = rest;
		}

		// Derive url & method for preflight checks
		const derivedUrl = typeof realArgs === "string" ? realArgs : ((realArgs as FetchArgs)?.url ?? "");
		const derivedMethod =
			typeof realArgs === "string" ? "GET" : ((realArgs as FetchArgs)?.method ?? "GET").toUpperCase();

		// Attach headers before sending
		if (typeof realArgs === "object") {
			const method = derivedMethod;
			// Idempotency for mutations (already in place)
			if (method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE") {
				const explicitKey = (args as any)?.idempotencyKey;
				realArgs = ensureIdempotencyHeader(realArgs as FetchArgs, explicitKey);
			}
			// Correlation always (both queries & mutations)
			const explicitCorrelationId = (args as any)?.correlationId;
			const caseTag = (args as any)?.caseTag;
			realArgs = ensureCorrelationHeaders(realArgs as FetchArgs, {
				explicitCorrelationId,
				caseTag,
			});
		}

		// Perform request
		// const res = await rawBase(realArgs as any, api, extraOptions);
		// --- Proactive refresh preflight ---
		try {
			// Prefer redux state token, fallback to localStorage
			const state: any = api.getState();
			const stateToken = state?.auth?.token || localStorage.getItem("bellagent_token");
			const info = getTokenExpiryMs(stateToken);

			// If token expiry known and within threshold, refresh first (avoids race on many concurrent requests)
			if (info?.expMs && info.expMs - Date.now() <= REFRESH_THRESHOLD_MS) {
				const newToken = await refreshTokens(baseUrl, api);
				if (newToken) {
					// Ensure the outgoing request uses the fresh token
					if (typeof realArgs === "object") {
						(realArgs as FetchArgs).headers = {
							...((realArgs as FetchArgs).headers as Record<string, string> | undefined),
							Authorization: `Bearer ${newToken}`,
						};
					}
				}
			}
		} catch (e) {
			// If something goes wrong during preflight, we swallow it and continue — existing error flow will handle 401s.
			if (envConfig?.DEBUG) console.warn("[Token preflight] error", e);
		}

		const res = await rawBase(realArgs as any, api, extraOptions);

		// ✅ Success path: surface correlation info in dev
		if (!("error" in res)) {
			if (envConfig?.DEBUG) {
				const { correlationId, caseTag } = extractCorrelationFromMeta((res as any)?.meta);
				if (correlationId || caseTag) {
					console.debug(`[Trace] Response → Correlation: ${correlationId} | Case: ${caseTag}`);
				}
			}
		}

		// -------------------------------
		// Error handling + refresh retry
		// -------------------------------
		if ("error" in res) {
			const err = res.error as FetchBaseQueryError & { data?: any };
			const status = (err as any)?.status;
			const code = (err as any)?.data?.status; // e.g. 'TOKEN_EXPIRED'
			// Pull correlation info from meta if available
			const { correlationId, caseTag } = extractCorrelationFromMeta((res as any)?.meta);
			if (envConfig?.DEBUG && (correlationId || caseTag)) {
				console.error(`[Trace] Error → Correlation: ${correlationId} | Case: ${caseTag}`);
			}

			// Best-effort: if meta missing, try to fish from error headers (some adapters attach it)
			const fallbackCorrelation = (err as any)?.meta?.response?.headers?.get?.("x-correlation-id") || undefined;
			const cid = correlationId || fallbackCorrelation;

			// Only try refresh if we actually have a refresh token and we are NOT in the middle of logout
			if (
				(status === 401 || code === "TOKEN_EXPIRED") &&
				!(window as any)._loggingOut &&
				!!localStorage.getItem("bellagent_refresh_token")
			) {
				try {
					const newToken = await refreshTokens(baseUrl, api);
					if (newToken) {
						// Retry original request with fresh token
						return await rawBase(realArgs as any, api, extraOptions);
					}
				} catch {
					// If refresh fails, the session is dead. Force logout immediately.
					if (!(window as any)._loggingOut) {
						(window as any)._loggingOut = true;

						try {
							// Clear all possible auth storage
							await cookieStorage.removeItem("auth");
							localStorage.removeItem("bellagent_token");
							localStorage.removeItem("bellagent_user");
							localStorage.removeItem("bellagent_refresh_token");
							localStorage.removeItem("bellagent_session_version");
							localStorage.removeItem("persist:auth");
							localStorage.removeItem("persist:root");
							sessionStorage.clear();
							api.dispatch(logout());

							setTimeout(() => {
								window.location.replace("/auth/login");
							}, 100);
						} catch {
							window.location.replace("/auth/login");
						}
					}
					return res;
				}
			}

			const url = typeof realArgs === "string" ? realArgs : (realArgs as any)?.url;
			const message =
				err.data && typeof err.data === "object" && "message" in err.data
					? (err.data as any).message
					: "error" in err
						? (err as any).error
						: "An unexpected error occurred";

			// Any error on /auth/me => hard logout
			// FIX: Only hard logout if it is explicitly a 401. CORS errors (status=0 or undefined) should NOT log out.
			if (
				url &&
				(url.includes("/auth/me") || url.endsWith("/me")) &&
				status === 401 &&
				!window.location.pathname.includes("/auth/login")
			) {
				if ((window as any)._loggingOut) {
					// Prevent multiple logout attempts
					if (message && !skipErrToast) toast.error(message);
					return res;
				}
				(window as any)._loggingOut = true;

				try {
					// Clear all possible auth storage
					await cookieStorage.removeItem("auth");
					localStorage.removeItem("bellagent_token");
					localStorage.removeItem("bellagent_user");
					localStorage.removeItem("bellagent_refresh_token");
					localStorage.removeItem("bellagent_session_version");
					localStorage.removeItem("persist:auth");
					localStorage.removeItem("persist:root"); // Sometimes redux-persist uses this

					// Also clear session storage
					sessionStorage.clear();

					// Dispatch logout to redux
					api.dispatch(logout());

					// Small delay to ensure storage is cleared before redirect
					setTimeout(() => {
						window.location.replace("/auth/login");
					}, 100);
				} catch {
					window.location.replace("/auth/login");
				}
			}
			// For other APIs - only 401 errors trigger logout check/invalidation
			else if (logUserOutOn401 && err.status === 401) {
				// You can fine-tune this to your tag strategy
				api.dispatch({ type: "api/invalidateTags", payload: ["User"] });
			}

			// Check if error is an AbortError/Cancellation
			const isAbortError =
				message?.toLowerCase().includes("aborterror") ||
				(err as any)?.name === "AbortError" ||
				(err as any)?.name === "CanceledError";

			// Show error toast unless caller asked to skip it or it's an abort error
			if (message && !skipErrToast && !isAbortError) toast.error(message);

			// Structured console log for incident reports / Sentry breadcrumb
			try {
				console.error("[API ERROR]", {
					url: derivedUrl,
					method: derivedMethod,
					status,
					code,
					correlationId: cid,
					caseTag,
					message,
				});
			} catch {}
		}
		// -------------------------------
		// Success toast for mutations
		// -------------------------------
		else if (api.type === "mutation" && !skipSuccessToast) {
			const data = res.data as any;
			const successMessage = data && typeof data === "object" && "message" in data ? data.message : "";
			if (successMessage) toast.success(successMessage);
		}

		return res;
	};
}
