import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { FetchArgs, BaseQueryApi, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { toast } from "react-toastify";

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

/** Concurrency guard for refresh */
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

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

				// user may be explicitly null from backend — use null coalescing to avoid falsey-OR
				const currentUser = user ?? JSON.parse(localStorage.getItem("bellagent_user") || "");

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

			// If you decide to also send refresh token per-request:
			// const rt = localStorage.getItem("bellagent_refresh_token");
			// if (rt) headers.set("x-refresh-token", rt);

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

		// -----------------------------------------
		// Preflight: avoid calling /auth/me without token
		// -----------------------------------------
		if (
			(derivedUrl === "/auth/me" ||
				derivedUrl?.includes("/auth/me") ||
				derivedUrl?.includes("/subscription/subscriber/me")) &&
			derivedMethod === "GET"
		) {
			const state = api.getState() as any;
			const token = state?.auth?.token || localStorage.getItem("bellagent_token");
			if (!token) {
				// Short-circuit without network; also don't toast
				return {
					data: { success: false, message: "Not authenticated", data: null },
				} as any;
			}
		}

		// -------------------------------
		// Subscription preflight guards
		// -------------------------------

		// 1) Add-on purchase during trial requires completed profile (only for subscribers)
		if (derivedUrl === "/subscription/subscriber/addons/purchase" && derivedMethod === "POST") {
			const state = api.getState() as any;
			const user = state?.auth?.user;
			const subscription = state?.api?.queries?.["getCurrentSubscription(undefined)"]?.data;

			if (
				subscription?.subscription?.status === "trialing" &&
				user?.role === "subscriber" &&
				user?.isQuestionnairesCompleted === false
			) {
				return {
					error: {
						status: 403,
						data: {
							message: "Please complete your profile before purchasing add-ons during the trial period.",
							success: false,
						},
					},
				};
			}
		}

		// 3) Plan change during trial requires completed profile (only for subscribers)
		if (derivedUrl === "/subscription/subscriber/plan/change" && derivedMethod === "POST") {
			const state = api.getState() as any;
			const user = state?.auth?.user;
			const subscription = state?.api?.queries?.["getCurrentSubscription(undefined)"]?.data;

			if (
				subscription?.subscription?.status === "trialing" &&
				user?.role === "subscriber" &&
				user?.isQuestionnairesCompleted === false
			) {
				return {
					error: {
						status: 403,
						data: {
							message: "Please complete your profile before changing plans during the trial period.",
							success: false,
						},
					},
				};
			}
		}

		// Perform request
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
					// fall through to normal error handling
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
			if (url && (url.includes("/auth/me") || url.endsWith("/me"))) {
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

			// Show error toast unless caller asked to skip it
			if (message && !skipErrToast) toast.error(message);

			// Structured console log for incident reports / Sentry breadcrumb
			try {
				console.error("[API ERROR]", {
					url: derivedUrl,
					method: derivedMethod,
					status,
					code,
					correlationId: cid,
					caseTag,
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
