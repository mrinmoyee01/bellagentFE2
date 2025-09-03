import { cookieStorage } from "@/store/cookieStorage";
import { clearPersistedAuth } from "@/store/slices/authSlice";
import { signOut } from "@/libs/supabase/auth";
import type { AppDispatch } from "@/store/store";

export const performLogout = async (dispatch: AppDispatch, navigate?: (path: string, options?: { replace?: boolean }) => void) => {
    try {
        // Sign out from Supabase (handles Google auth sessions)
        await signOut();
        
        // Clear the persisted auth cookie
        await cookieStorage.removeItem('auth');
        
        // Clear all localStorage items related to authentication
        localStorage.removeItem('bellagent_token');
        localStorage.removeItem('bellagent_user');
        localStorage.removeItem('bellagent_refresh_token');
        // Clear the Redux state with the action that returns initial state
        dispatch(clearPersistedAuth());
        
        // Redirect to login page if navigate function is provided
        if (navigate) {
            navigate('/auth/login', { replace: true });
        }
        
        console.log('Logout completed successfully');
    } catch (error) {
        console.error('Error during logout:', error);
        // Still dispatch logout even if cookie clearing fails
        dispatch(clearPersistedAuth());
        
        // Still redirect even if there's an error
        if (navigate) {
            navigate('/auth/login', { replace: true });
        }
    }
};