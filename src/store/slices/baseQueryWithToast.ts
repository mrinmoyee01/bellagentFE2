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

    // Check hasProfile validation for subscription operations
    const url = typeof realArgs === 'string' ? realArgs : (realArgs as any)?.url;
    const method = typeof realArgs === 'string' ? 'GET' : (realArgs as any)?.method;
    
    // Check for addon purchase during trial
    if (url === '/subscription/subscriber/addons/purchase' && method === 'POST') {
      const state = api.getState() as any;
      const user = state?.auth?.user;
      const subscription = state?.api?.queries?.["getCurrentSubscription(undefined)"]?.data;
      
      if (subscription?.subscription?.status === 'trialing' && user?.hasProfile === false) {
        return {
          error: {
            status: 403,
            data: {
              message: 'Please complete your profile before purchasing add-ons during the trial period.',
              success: false
            }
          }
        };
      }
    }

    // Check for trial plan creation (when subscription is null)
    if (url === '/subscription/checkout/resolve' && method === 'POST') {
      const state = api.getState() as any;
      const user = state?.auth?.user;
      
      if (user?.hasProfile === false) {
        return {
          error: {
            status: 403,
            data: {
              message: 'Please complete your profile before starting a trial plan.',
              success: false
            }
          }
        };
      }
    }

    // Check for plan change during trial
    if (url === '/subscription/subscriber/plan/change' && method === 'POST') {
      const state = api.getState() as any;
      const user = state?.auth?.user;
      const subscription = state?.api?.queries?.["getCurrentSubscription(undefined)"]?.data;
      
      if (subscription?.subscription?.status === 'trialing' && user?.hasProfile === false) {
        return {
          error: {
            status: 403,
            data: {
              message: 'Please complete your profile before changing plans during the trial period.',
              success: false
            }
          }
        };
      }
    }

    const result = await rawBase(realArgs as any, api, extraOptions);

    // Error handling
    if ('error' in result) {
      const err = result.error as FetchBaseQueryError & { data?: any };
      const url = typeof realArgs === 'string' ? realArgs : (realArgs as any)?.url;
      const message =
        err.data && typeof err.data === "object" && "message" in err.data
          ? (err.data as any).message
          : "error" in err
            ? err.error
            : "An unexpected error occurred";

      // Handle /me API - ANY error on /me = logout
      if (url && (url.includes('/auth/me') || url.endsWith('/me'))) {
        
        // Prevent multiple logout calls
        if ((window as any)._loggingOut) {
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
          
        } catch {
          window.location.replace('/auth/login');
        }
      }
      // Handle other APIs - only 401 errors trigger logout check
      else if (logUserOutOn401 && err.status === 401) {
        api.dispatch({ type: 'api/invalidateTags', payload: ['User'] });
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
 