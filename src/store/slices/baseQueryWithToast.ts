// src/store/slices/baseQueryWithToast.ts
import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
    FetchArgs,
    BaseQueryApi,
    FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { toast } from "react-toastify";
import { envConfig } from "@/configs/env";
import type { RootState } from "@/store/store";

// 1. The “raw” baseQuery that actually does the HTTP work:
const rawBaseQuery = fetchBaseQuery({
    baseUrl: envConfig.API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
        const token = (getState() as RootState).auth.token;
        if (token) {
            console.log("token => ", { token });
            headers.set("Authorization", `Bearer ${token}`);
        }
        return headers;
    },
});

// 2. Wrapper that shows toasts for every call:
export const baseQueryWithToast = async (
    args: string | FetchArgs,
    api: BaseQueryApi,
    extraOptions: {}
) => {
    // delegate to RTK Query’s built-in fetchBaseQuery
    const result = await rawBaseQuery(args, api, extraOptions);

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

        toast.error(message);
    }
    // — SUCCESS CASE (mutations only) —
    else if (api.type === "mutation") {
        const data = result.data as any;
        const successMessage =
            data && typeof data === "object" && "message" in data
                ? data.message
                : "Operation succeeded";
        toast.success(successMessage);
    }

    return result;
};
