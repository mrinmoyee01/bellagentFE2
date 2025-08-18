import { cookieStorage } from "@/store/cookieStorage";
import { clearPersistedAuth } from "@/store/slices/authSlice";
import { signOut } from "@/libs/supabase/auth";
import type { AppDispatch } from "@/store/store";

export const performLogout = async (dispatch: AppDispatch, navigate?: (path: string, options?: { replace?: boolean }) => void) => {
    console.log('Starting logout process...');
    
    try {
        // CRITICAL: First sign out from Supabase to terminate OAuth sessions
        // This is essential for Google OAuth logout to work properly
        console.log('Signing out from Supabase...');
        const { error: supabaseError } = await signOut();
        
        if (supabaseError) {
            console.warn('Supabase signOut error (continuing with cleanup):', supabaseError);
        } else {
            console.log('Supabase signOut successful');
        }
        
        // Clear the persisted auth cookie
        console.log('Clearing auth cookie...');
        await cookieStorage.removeItem('auth');
        
        // Clear all localStorage items related to authentication
        console.log('Clearing localStorage...');
        localStorage.removeItem('bellagent_token');
        localStorage.removeItem('bellagent_refresh_token');
        localStorage.removeItem('bellagent_user');
        localStorage.removeItem('persist:auth');
        localStorage.removeItem('persist:root');
        
        // Clear session storage as well (in case any OAuth tokens are stored there)
        try {
            sessionStorage.clear();
            console.log('Session storage cleared');
        } catch (sessionError) {
            console.warn('Failed to clear session storage:', sessionError);
        }
        
        // Clear the Redux state with the action that returns initial state
        console.log('Clearing Redux state...');
        dispatch(clearPersistedAuth());
        
        console.log('Logout completed successfully');
        
        // Add a small delay to ensure all cleanup is completed before redirect
        setTimeout(() => {
            if (navigate) {
                console.log('Redirecting to login page...');
                navigate('/auth/login', { replace: true });
            }
        }, 100);
        
    } catch (error) {
        console.error('Error during logout process:', error);
        
        // Even if there are errors, still attempt to clear everything
        try {
            await cookieStorage.removeItem('auth').catch(() => {});
            localStorage.removeItem('bellagent_token');
            localStorage.removeItem('bellagent_refresh_token');
            localStorage.removeItem('bellagent_user');
            localStorage.removeItem('persist:auth');
            localStorage.removeItem('persist:root');
            sessionStorage.clear();
        } catch (cleanupError) {
            console.error('Error during cleanup:', cleanupError);
        }
        
        // Still dispatch logout even if there are errors
        dispatch(clearPersistedAuth());
        
        // Still redirect even if there's an error
        if (navigate) {
            navigate('/auth/login', { replace: true });
        }
    }
};