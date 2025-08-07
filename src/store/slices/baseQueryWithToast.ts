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
      const token = (getState() as any)?.auth?.token;
      console.log('prepareHeaders Debug:', {
        token: token ? `${token.substring(0, 20)}...` : null,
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
      console.log('API Error Debug:', {
        status: err.status,
        data: err.data,
        error: err,
        url: typeof realArgs === 'string' ? realArgs : (realArgs as any)?.url
      });
      
      const message =
        err.data && typeof err.data === "object" && "message" in err.data
          ? (err.data as any).message
          : "error" in err
            ? err.error
            : "An unexpected error occurred";

      if (logUserOutOn401 && err.status === 401) {
        console.log('Logging out due to 401 error');
        await cookieStorage.removeItem('auth');
        api.dispatch(clearPersistedAuth());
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
