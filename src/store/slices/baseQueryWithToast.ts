// ... (imports remain the same)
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
import { getSessionCorrelationId, getSessionCaseTag } from "@/utils/correlation";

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
 * Helper to force logout the user.
 * Clears all storage and dispatches logout action.
 */
async function forceLogout(api: BaseQueryApi) {
	if ((window as any)._loggingOut) return;
	(window as any)._loggingOut = true;

	try {
		// Silent backend logout via raw fetch
		const token = localStorage.getItem("bellagent_token");
		const sessionVersion = localStorage.getItem("bellagent_session_version");
		if (token) {
			try {
				fetch(`${envConfig.API_BASE_URL}auth/logout`, {
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json",
						"x-correlation-id": getSessionCorrelationId(),
						"x-case-tag": getSessionCaseTag(),
						"idempotency-key": generateIdempotencyKey(),
						...(sessionVersion ? { "x-session-version": sessionVersion } : {}),
					},
					keepalive: true,
				}).catch(() => {
					// fail silently
				});
			} catch {
				// fail silently
			}
		}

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

		// Dispatch custom event for seamless redirect (handled by LogoutListener)
		window.dispatchEvent(new Event("bellagent:force-logout"));
	} catch {
		window.location.replace("/auth/login");
	}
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
export function createBaseQueryWithToast({ baseUrl }: FactoryOptions) {
	const rawBase = fetchBaseQuery({
		baseUrl,
		prepareHeaders: (headers, { getState }) => {
			const state: any = getState();
			const token = state?.auth?.token || localStorage.getItem("bellagent_token");
			if (token) headers.set("Authorization", `Bearer ${token}`);

			// If you decide to also send refresh token per-request:
			// const rt = localStorage.getItem("bellagent_refresh_token");
			// if (rt) headers.set("x-refresh-token", rt);

			const sessionVersion = localStorage.getItem("bellagent_session_version");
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

		let res = await rawBase(realArgs as any, api, extraOptions);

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

			const isSessionRevoked =
				status === 401 && (code === "SESSION_REVOKED" || (err as any)?.data?.error === "SESSION_REVOKED");

			// Only try refresh if we actually have a refresh token and we are NOT in the middle of logout,
			// AND the error is not explicitly a SESSION_REVOKED error (which means the session is permanently dead).
			if (
				(status === 401 || code === "TOKEN_EXPIRED") &&
				!isSessionRevoked &&
				!(window as any)._loggingOut &&
				!!localStorage.getItem("bellagent_refresh_token")
			) {
				try {
					const newToken = await refreshTokens(baseUrl, api);
					if (newToken) {
						// Retry original request with fresh token
						res = await rawBase(realArgs as any, api, extraOptions);
					}
				} catch {
					// If refresh fails, the session is dead.
					await forceLogout(api);
					return res; // Stop further processing after logout
				}
			}

			// Re-evaluate error after potential retry
			if ("error" in res) {
				const finalErr = res.error as FetchBaseQueryError & { data?: any };
				const finalStatus = (finalErr as any)?.status;
				const finalCode = (finalErr as any)?.data?.status;
				const message =
					finalErr.data && typeof finalErr.data === "object" && "message" in finalErr.data
						? (finalErr.data as any).message
						: "error" in finalErr
							? (finalErr as any).error
							: "An unexpected error occurred";

				const isFinalSessionRevoked =
					finalStatus === 401 &&
					(finalCode === "SESSION_REVOKED" || (finalErr as any)?.data?.error === "SESSION_REVOKED");

				// Global 401 logout check
				// FIX: Only hard logout if it is explicitly a 401. CORS errors (status=0 or undefined) should NOT log out.
				// We also now trigger this ONLY IF we couldn't refresh the token (i.e. we are still getting a 401 AFTER retry, or retry wasn't attempted)
				// OR if the error is explicitly a SESSION_REVOKED error.
				if (
					(finalStatus === 401 || isFinalSessionRevoked) &&
					!window.location.pathname.includes("/auth/login")
				) {
					if ((window as any)._loggingOut) {
						if (message && !skipErrToast) toast.error(message);
						return res;
					}
					await forceLogout(api);
				}

				// Check if error is an AbortError/Cancellation
				const isAbortError =
					message?.toLowerCase().includes("aborterror") ||
					(finalErr as any)?.name === "AbortError" ||
					(finalErr as any)?.name === "CanceledError";

				// Show error toast unless caller asked to skip it or it's an abort error
				if (message && !skipErrToast && !isAbortError) toast.error(message);

				// Structured console log for incident reports / Sentry breadcrumb
				try {
					console.error("[API ERROR]", {
						url: derivedUrl,
						method: derivedMethod,
						status: finalStatus,
						code,
						correlationId: cid,
						caseTag,
						message,
					});
				} catch {}
			}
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
