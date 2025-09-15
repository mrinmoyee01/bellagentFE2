import { cookieStorage } from "@/store/cookieStorage";
import { clearPersistedAuth } from "@/store/slices/authSlice";
import { signOut } from "@/libs/supabase/auth";
import type { AppDispatch } from "@/store/store";
import { apiSlice, aiApiSlice } from "@/store/slices/apiSlice";

export const performLogout = async (
	dispatch: AppDispatch,
	navigate?: (path: string, options?: { replace?: boolean }) => void
) => {
	try {
		// Sign out from Supabase (handles Google auth sessions)
		signOut();

		// Clear the persisted auth cookie
		await cookieStorage.removeItem("auth");

		// Clear all localStorage items related to authentication
		localStorage.removeItem("bellagent_token");
		localStorage.removeItem("bellagent_user");
		localStorage.removeItem("bellagent_refresh_token");
		// Clear the Redux state with the action that returns initial state
		dispatch(clearPersistedAuth());

		// ✅ Hard-reset all RTK Query caches so the next user sees fresh data
		dispatch(apiSlice.util.resetApiState());
		dispatch(aiApiSlice.util.resetApiState());

		// Redirect to login page if navigate function is provided
		if (navigate) {
			navigate("/auth/login", { replace: true });
		}
	} catch (error) {
		console.error("Error during logout:", error);
		// Still dispatch logout even if cookie clearing fails
		dispatch(clearPersistedAuth());
		dispatch(apiSlice.util.resetApiState());
		dispatch(aiApiSlice.util.resetApiState());

		// Still redirect even if there's an error
		if (navigate) {
			navigate("/auth/login", { replace: true });
		}
	}
};
