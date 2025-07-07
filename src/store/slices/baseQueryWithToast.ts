import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
    FetchArgs,
    BaseQueryApi,
    FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { toast } from "react-toastify";
import { envConfig } from "@/configs/env";
// import { type RootState } from "@/store/store";   // commented to ignore circular dependency
import { cookieStorage } from "@/store/cookieStorage.ts";
import { logout } from "./authSlice";
// import { pagePaths } from "@/configs/pagePaths";

export type FetchArgsWithSkipToast = FetchArgs & {
    /** if true, suppress toast calls (only success) */
    skipToast?: boolean;
};

const aiBaseQuery = fetchBaseQuery({
    baseUrl: envConfig.AI_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
        const token = (getState() as any)?.auth?.token || '';
        if (token) {
            headers.set("Authorization", `Bearer ${token}`);
        }
        return headers;
    },
});

const apiBaseQuery = fetchBaseQuery({
    baseUrl: envConfig.API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
        const token = (getState() as any)?.auth?.token || '';
        if (token) {
            headers.set("Authorization", `Bearer ${token}`);
        }
        return headers;
    },
});

export const baseQueryWithToast = async (args: string | FetchArgsWithSkipToast, api: BaseQueryApi, extraOptions: object) => {
    // delegate to RTK Query’s built-in fetchBaseQuery
    // const result = await rawBaseQuery(args, api, extraOptions);

    let skipToast = false;
    let realArgs = args;
    if (typeof args === "object" && "skipToast" in args) {
        const { skipToast: _skipToast, ...rest } = args;
        skipToast = _skipToast ?? false;
        realArgs = rest;
    }

    const result = await apiBaseQuery(realArgs, api, extraOptions);

    // — ERROR CASE —  
    // use a type-guard to narrow to the error branch
    if ("error" in result) {
        const err = result.error as FetchBaseQueryError & { data?: any };

        // prefer server‐sent message if available
        const message =
            err.data && typeof err.data === "object" && "message" in err.data
                ? (err.data as any).message
                : "error" in err
                    ? err.error
                    : "An unexpected error occurred";

        if (err.status === 401) {
            // await persistor.purge();
            await cookieStorage.removeItem("auth");
            api.dispatch(logout());
            // window.setTimeout(() => {
            //     // redirect to login page
            //     // window.location.href = pagePaths.auth.login
            // }, 100)
        }
        if (message) toast.error(message);
    }
    // — SUCCESS CASE (mutations only) —
    else if (api.type === "mutation") {
        const data = result.data as any;
        const successMessage =
            data && typeof data === "object" && "message" in data
                ? data.message
                : "";
        if (successMessage && !skipToast) toast.success(successMessage);
    }

    return result;
};


export const aiQueryWithToast = async (args: string | FetchArgsWithSkipToast, api: BaseQueryApi, extraOptions: object) => {
    // delegate to RTK Query’s built-in fetchBaseQuery
    // const result = await rawBaseQuery(args, api, extraOptions);

    let skipToast = false;
    let realArgs = args;
    if (typeof args === "object" && "skipToast" in args) {
        const { skipToast: _skipToast, ...rest } = args;
        skipToast = _skipToast ?? false;
        realArgs = rest;
    }

    const result = await aiBaseQuery(realArgs, api, extraOptions);

    // — ERROR CASE —  
    // use a type-guard to narrow to the error branch
    if ("error" in result) {
        const err = result.error as FetchBaseQueryError & { data?: any };

        // prefer server‐sent message if available
        const message =
            err.data && typeof err.data === "object" && "message" in err.data
                ? (err.data as any).message
                : "error" in err
                    ? err.error
                    : "An unexpected error occurred";

        if (err.status === 401) {
            // await persistor.purge();
            await cookieStorage.removeItem("auth");
            api.dispatch(logout());
            // window.setTimeout(() => {
            //     // redirect to login page
            //     // window.location.href = pagePaths.auth.login
            // }, 100)
        }
        if (message) toast.error(message);
    }
    // — SUCCESS CASE (mutations only) —
    else if (api.type === "mutation") {
        const data = result.data as any;
        const successMessage =
            data && typeof data === "object" && "message" in data
                ? data.message
                : "";
        if (successMessage && !skipToast) toast.success(successMessage);
    }

    return result;
};