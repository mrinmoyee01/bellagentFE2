import { cookieStorage } from "@/store/cookieStorage";
import { logout } from "@/store/slices/authSlice";
/* import { signOut } from "@/libs/supabase/auth"; */
import type { AppDispatch } from "@/store/store";
import { apiSlice, aiApiSlice } from "@/store/slices/apiSlice";
import { envConfig } from "@/configs/env";
import { getSessionCorrelationId, getSessionCaseTag } from "@/utils/correlation";
import { generateIdempotencyKey } from "@/utils/idempotency";

export const performLogout = async (
	dispatch: AppDispatch,
	navigate?: (path: string, options?: { replace?: boolean; state?: { [key: string]: any } }) => void,
	logoutState?: { [key: string]: any }
) => {
	try {
		// 1. Trigger cross-tab logout signal immediately
		localStorage.setItem("bellagent_logout_event", Date.now().toString());

		// Sign out from Supabase (handles Google auth sessions)
		// mark: prevent any in-flight refresh during logout
		(window as any)._loggingOut = true;

		// Silent backend logout using raw fetch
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

		/* Supabase sign-out (best-effort)
		signOut(); */

		// Clear persisted auth artifacts (cookie + LS)
		await cookieStorage.removeItem("auth");

		localStorage.removeItem("bellagent_token");
		localStorage.removeItem("bellagent_user");
		localStorage.removeItem("bellagent_refresh_token"); // <-- critical
		localStorage.removeItem("bellagent_session_version"); // <-- fixes ghost session bug

		// Reset RTK Query caches so no query retries after logout
		try {
			dispatch(apiSlice.util.resetApiState());
			dispatch(aiApiSlice.util.resetApiState());
		} catch {}

		// Clear redux auth slice
		dispatch(logout());

		localStorage.removeItem("persist:auth");
		localStorage.removeItem("persist:root");
		sessionStorage.clear();

		// ✅ Hard-reset all RTK Query caches so the next user sees fresh data
		dispatch(apiSlice.util.resetApiState());
		dispatch(aiApiSlice.util.resetApiState());

		// Redirect to login page if navigate function is provided
		if (navigate) {
			navigate("/auth/login", { replace: true, state: logoutState || {} });
		}

		// Dispatch custom event for seamless redirect (handled by LogoutListener)
		// window.dispatchEvent(new Event("bellagent:force-logout"));
	} catch (error) {
		console.error("Error during logout:", error);

		// Ensure cross-tab signal is sent even if something above failed
		localStorage.setItem("bellagent_logout_event", Date.now().toString());

		// Still dispatch logout even if cookie clearing fails
		try {
			dispatch(apiSlice.util.resetApiState());
			dispatch(aiApiSlice.util.resetApiState());
		} catch {}
		dispatch(logout());

		// Still redirect even if there's an error
		if (navigate) {
			navigate("/auth/login", { replace: true });
		} else {
			window.location.replace("/auth/login");
		}
	}
};
