import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  FetchArgs,
  BaseQueryApi,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { toast } from "react-toastify";

// import { type RootState } from "@/store/store";   // commented to ignore circular dependency
import { clearPersistedAuth } from "./authSlice";

import { cookieStorage } from "@/store/cookieStorage.ts";

export type FetchArgsWithSkipToast = FetchArgs & { skipToast?: boolean };

interface FactoryOptions {
  baseUrl: string;
  logUserOutOn401?: boolean;
}

export function createBaseQueryWithToast({ baseUrl, logUserOutOn401 = true }: FactoryOptions) {
  const rawBase = fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      // First try to get token from Redux state
      let token = (getState() as any)?.auth?.token;
      
      // If not in Redux, try to get from localStorage (for hard refresh scenarios)
      if (!token) {
        token = localStorage.getItem('bellagent_token');
      }
      
      console.log('prepareHeaders Debug:', {
        tokenFromRedux: !!(getState() as any)?.auth?.token,
        tokenFromLocalStorage: !!localStorage.getItem('bellagent_token'),
        finalToken: token ? `${token.substring(0, 20)}...` : null,
        hasToken: !!token
      });
      
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  });

  return async (
    args: string | FetchArgsWithSkipToast,
    api: BaseQueryApi,
    extraOptions: object
  ) => {
    let skipToast = false;
    let realArgs = args;
    if (typeof args === 'object' && 'skipToast' in args) {
      const { skipToast: _skipToast, ...rest } = args;
      skipToast = _skipToast ?? false;
      realArgs = rest;
    }

    const result = await rawBase(realArgs as any, api, extraOptions);

    // Error handling
    if ('error' in result) {
      const err = result.error as FetchBaseQueryError & { data?: any };
      const url = typeof realArgs === 'string' ? realArgs : (realArgs as any)?.url;
      
      console.log('=== API Error Debug ===');
      console.log('URL:', url);
      console.log('Status:', err.status);
      console.log('Error data:', err.data);
      console.log('Full error:', err);
      console.log('Is /me endpoint?', url && (url.includes('/auth/me') || url.endsWith('/me')));
      console.log('logUserOutOn401:', logUserOutOn401);
      
      const message =
        err.data && typeof err.data === "object" && "message" in err.data
          ? (err.data as any).message
          : "error" in err
            ? err.error
            : "An unexpected error occurred";

      // Handle /me API - ANY error on /me = logout
      if (url && (url.includes('/auth/me') || url.endsWith('/me'))) {
        console.log('Logging out due to ANY error on /me endpoint. URL:', url);
        console.log('Error details:', err);
        
        // Prevent multiple logout calls
        if ((window as any)._loggingOut) {
          console.log('Already logging out, skipping...');
          return result;
        }
        (window as any)._loggingOut = true;
        
        try {
          // Clear all possible auth storage
          await cookieStorage.removeItem('auth');
          localStorage.removeItem('bellagent_token');
          localStorage.removeItem('bellagent_user');
          localStorage.removeItem('persist:auth');
          localStorage.removeItem('persist:root'); // Sometimes redux-persist uses this
          
          // Clear session storage too
          sessionStorage.clear();
          
          // Dispatch logout
          api.dispatch(clearPersistedAuth());
          
          // Small delay to ensure storage is cleared
          setTimeout(() => {
            window.location.replace('/auth/login');
          }, 100);
          
        } catch (error) {
          console.error('Error during logout:', error);
          // Force redirect anyway
          window.location.replace('/auth/login');
        }
      }
      // Handle other APIs - only 401 errors trigger logout check
      else if (logUserOutOn401 && err.status === 401) {
        console.log('401 error on non-me endpoint, invalidating /me query:', url);
        // Invalidate the /me query to force a fresh call
        api.dispatch({ type: 'api/invalidateTags', payload: ['User'] });
      }
      if (err.status === 403) {
        console.log('403 Forbidden Error:', err.data);
      }
      if (message) toast.error(message);
    }
    // Success toast only for mutations
    else if (api.type === 'mutation' && !skipToast) {
      const data = result.data as any;
      const successMessage =
        data && typeof data === "object" && "message" in data
          ? data.message
          : "";
      if (successMessage && !skipToast) toast.success(successMessage);
    }

    return result;
  };
}
