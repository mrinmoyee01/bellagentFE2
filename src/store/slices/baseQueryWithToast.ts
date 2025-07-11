import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
    FetchArgs,
    BaseQueryApi,
    FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { toast } from "react-toastify";
// import { type RootState } from "@/store/store";   // commented to ignore circular dependency
import { cookieStorage } from "@/store/cookieStorage.ts";
import { logout, setUser } from "./authSlice";
import type { RootState } from "../store";

export type FetchArgsWithSkipToast = FetchArgs & { skipToast?: boolean };

interface FactoryOptions {
    baseUrl: string;
    logUserOutOn401?: boolean;
}

// export function createBaseQueryWithToast({ baseUrl, logUserOutOn401 = true }: FactoryOptions) {
//     const rawBase = fetchBaseQuery({
//         baseUrl,
//         prepareHeaders: (headers, { getState }) => {
//             const token = (getState() as any)?.auth?.token;
//             if (token) headers.set('Authorization', `Bearer ${token}`);
//             return headers;
//         },
//     });

//     return async (
//         args: string | FetchArgsWithSkipToast,
//         api: BaseQueryApi,
//         extraOptions: object
//     ) => {
//         let skipToast = false;
//         let realArgs = args;
//         if (typeof args === 'object' && 'skipToast' in args) {
//             const { skipToast: _skipToast, ...rest } = args;
//             skipToast = _skipToast ?? false;
//             realArgs = rest;
//         }

//         const result = await rawBase(realArgs as any, api, extraOptions);

//         // Error handling
//         if ('error' in result) {
//             const err = result.error as FetchBaseQueryError & { data?: any };
//             const message =
//                 err.data && typeof err.data === "object" && "message" in err.data
//                     ? (err.data as any).message
//                     : "error" in err
//                         ? err.error
//                         : "An unexpected error occurred";

//             if (logUserOutOn401 && err.status === 401) {
//                 await cookieStorage.removeItem('auth');
//                 api.dispatch(logout());
//             }
//             if (message) toast.error(message);
//         }
//         // Success toast only for mutations
//         else if (api.type === 'mutation' && !skipToast) {
//             const data = result.data as any;
//             const successMessage =
//                 data && typeof data === "object" && "message" in data
//                     ? data.message
//                     : "";
//             if (successMessage && !skipToast) toast.success(successMessage);
//         }

//         return result;
//     };
// }


export function createBaseQueryWithToast({
  baseUrl,
  logUserOutOn401 = true,
}: FactoryOptions) {
  const baseQuery = fetchBaseQuery({
    baseUrl,
    credentials: "include", // important for refresh token in cookie
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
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
    if (typeof args === "object" && "skipToast" in args) {
      const { skipToast: _skipToast, ...rest } = args;
      skipToast = _skipToast ?? false;
      realArgs = rest;
    }

    let result = await baseQuery(realArgs as any, api, extraOptions);

    // 🔁 Retry logic if 401 (unauthorized)
    if (result.error && result.error.status === 401) {
      const refreshResult = await baseQuery(
        { url: "/auth/api/refresh-token", method: "POST" },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        const newToken = (refreshResult.data as any).accessToken;
        const currentUser = (api.getState() as RootState).auth.user;
        api.dispatch(setUser({ user: currentUser, token: newToken }));

        // Retry original request with new token
        result = await baseQuery(realArgs as any, api, extraOptions);
      } else {
        if (logUserOutOn401) {
          await cookieStorage.removeItem("auth");
          api.dispatch(logout());
        }
        if (!skipToast) toast.error("Session expired. Please log in again.");
        return result;
      }
    }

    // ❌ Error toast
    if ("error" in result && result.error) {
      const err = result.error as FetchBaseQueryError & { data?: any };
      const msg =
        err.data && typeof err.data === "object" && "message" in err.data
          ? err.data.message
          : err.status === "FETCH_ERROR"
          ? "Network error"
          : "Something went wrong";

      if (!skipToast) toast.error(msg);
    }

    // ✅ Success toast (mutation only)
    else if (api.type === "mutation" && !skipToast) {
      const data = result.data as any;
      const successMessage =
        data && typeof data === "object" && "message" in data
          ? data.message
          : "";
      if (successMessage) toast.success(successMessage);
    }

    return result;
  };
}
