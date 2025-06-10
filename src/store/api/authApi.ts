import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iLoginRequest,
    iLoginResponse,
    iLoginErrorResponse, iSignupResponse, iSignupRequest, iSignupErrorResponse,
} from "@/store/api/types/authTypes";
import { API_AUTH_PATHS } from "@/configs/endpoints";

export const authApi = apiSlice.injectEndpoints?.({
    endpoints: (builder) => ({
        login: builder.mutation<iLoginResponse, iLoginRequest>({
            query: (data) => ({
                url: API_AUTH_PATHS.LOGIN.path,
                method: API_AUTH_PATHS.LOGIN.method,
                body: data,
            }),
            invalidatesTags: ["Auth"],
            transformResponse: (response: iLoginResponse) => {
                return response;
            },
            transformErrorResponse: (response: {
                status: number;
                data: iLoginErrorResponse;
            }) => {
                const errorMeta = response.data?.meta?.error;
                if (response.status === 401) {
                    return {
                        message: errorMeta?.detail || "Invalid credentials",
                        status: errorMeta?.status,
                    };
                } else if (response.status === 400 || response.status === 409) {
                    return {
                        message: "Validation failed",
                        fields: errorMeta?.fields,
                        detail: errorMeta?.detail,
                        status: errorMeta?.status,
                    };
                } else {
                    return {
                        message: "Something went wrong. Please try again later.",
                        status: errorMeta?.status || "SERVER_ERROR",
                    };
                }
            },
        }),
        signup: builder.mutation<iSignupResponse, iSignupRequest>({
            query: (data) => ({
                url: API_AUTH_PATHS.SIGNUP.path,
                method: API_AUTH_PATHS.SIGNUP.method,
                body: data,
            }),
            invalidatesTags: ["Auth"],
            transformResponse: (response: iSignupResponse) => response,
            transformErrorResponse: (response: {
                status: number;
                data: iSignupErrorResponse;
            }) => {
                const errorMeta = response.data?.meta?.error;
                return {
                    message: errorMeta?.detail || "Signup failed",
                    fields: errorMeta?.fields,
                    status: errorMeta?.status,
                };
            },
        }),
    }),
});

export const { useLoginMutation, useSignupMutation } = authApi;
