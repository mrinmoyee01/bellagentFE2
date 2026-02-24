import { cookieStorage } from "@/store/cookieStorage";
import { logout } from "@/store/slices/authSlice";
/* import { signOut } from "@/libs/supabase/auth"; */
import type { AppDispatch } from "@/store/store";
import { apiSlice, aiApiSlice } from "@/store/slices/apiSlice";

export const performLogout = async (
	dispatch: AppDispatch,
	navigate?: (path: string, options?: { replace?: boolean; state?: { [key: string]: any } }) => void,
	logoutState?: { [key: string]: any }
) => {
	try {
		// Sign out from Supabase (handles Google auth sessions)
		// mark: prevent any in-flight refresh during logout
		(window as any)._loggingOut = true;

		// Silent backend logout using RTK Query
		const token = localStorage.getItem("bellagent_token");
		if (token) {
			try {
				const { authApi } = await import("@/store/api/authApi");
				// Fire and forget; do not await the completion
				dispatch(authApi.endpoints.logout.initiate())
					.unwrap()
					.catch(() => {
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

		// Reset RTK Query caches so no query retries after logout
		try {
			dispatch(apiSlice.util.resetApiState());
			dispatch(aiApiSlice.util.resetApiState());
		} catch {}

		// Clear redux auth slice
		dispatch(logout());

		// ✅ Hard-reset all RTK Query caches so the next user sees fresh data
		dispatch(apiSlice.util.resetApiState());
		dispatch(aiApiSlice.util.resetApiState());

		// Redirect to login page if navigate function is provided
		if (navigate) {
			navigate("/auth/login", { replace: true, state: logoutState || {} });
		}
	} catch (error) {
		console.error("Error during logout:", error);
		// Still dispatch logout even if cookie clearing fails
		try {
			dispatch(apiSlice.util.resetApiState());
			dispatch(aiApiSlice.util.resetApiState());
		} catch {}
		dispatch(logout());
		// dispatch(apiSlice.util.resetApiState());
		// dispatch(aiApiSlice.util.resetApiState());

		// Still redirect even if there's an error
		if (navigate) {
			navigate("/auth/login", { replace: true });
		}
	}
};
