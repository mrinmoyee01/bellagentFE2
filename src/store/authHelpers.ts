import { cookieStorage } from "@/store/cookieStorage";
import { clearPersistedAuth } from "@/store/slices/authSlice";
import type { AppDispatch } from "@/store/store";

export const performLogout = async (dispatch: AppDispatch) => {
    try {
        // Clear the persisted auth cookie
        await cookieStorage.removeItem('auth');
        
        // Clear localStorage
        localStorage.removeItem('bellagent_token');
        localStorage.removeItem('bellagent_user');
        
        // Clear the Redux state with the action that returns initial state
        dispatch(clearPersistedAuth());
        console.log('Logout completed successfully');
    } catch (error) {
        console.error('Error during logout:', error);
        // Still dispatch logout even if cookie clearing fails
        dispatch(clearPersistedAuth());
    }
};