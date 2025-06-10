import { apiSlice } from "@/store/slices/apiSlice.ts";
import type { LoginRequest, LoginResponse, RegisterRequest, ForgotPasswordRequest, ResetPasswordRequest, User } from "@/types/authTypes.ts";
import { API_AUTH_PATHS } from "@/configs/endpoints.ts";
import type { ApiResponse } from "@/types";

export const authApi = apiSlice.injectEndpoints?.({
    endpoints: (builder) => ({
        login: builder.mutation<LoginResponse, LoginRequest>({
            query: (data) => ({
                url: API_AUTH_PATHS.LOGIN.path,
                method: API_AUTH_PATHS.LOGIN.method,
                body: data,
            }),
            invalidatesTags: ["Auth"],
            transformResponse: (response: ApiResponse<LoginResponse>) => {
                // toast.success(response?.message);
                if (!response?.success) {
                    throw new Error(response?.message);
                }
                return response?.data || {}
            },
            transformErrorResponse: (response: any) => {
                if (!response?.data?.success) {
                    //toast.error(response.data.message);
                    throw new Error(response?.data?.message);
                }
            },
        }),

        // 2) REGISTER
        register: builder.mutation<
            LoginResponse,    // assume register returns same payload as login
            RegisterRequest
        >({
            query: (body) => ({
                url: API_AUTH_PATHS.SIGNUP.path,
                method: API_AUTH_PATHS.SIGNUP.method,
                body,
            }),
            transformResponse: (response: ApiResponse<{
                accessToken: string;
                refreshToken: string;
                user: User;
            }>) => {
                if (!response.success) throw new Error(response.message);
                return {
                    accessToken: response.data.accessToken,
                    refreshToken: response.data.refreshToken,
                    user: response.data.user,
                };
            },
            invalidatesTags: ["Auth"],
        }),

        // 3) FORGOT PASSWORD
        forgotPassword: builder.mutation<void, ForgotPasswordRequest>({
            query: (body) => ({
                url: API_AUTH_PATHS.FORGOT_PASSWORD.path,
                method: API_AUTH_PATHS.FORGOT_PASSWORD.method,
                body,
            }),
            transformResponse: (response: ApiResponse<null>) => {
                if (!response.success) throw new Error(response.message);
            },
        }),

        // 4) RESET PASSWORD
        resetPassword: builder.mutation<void, ResetPasswordRequest>({
            query: (body) => ({
                url: API_AUTH_PATHS.RESET_PASSWORD.path,
                method: API_AUTH_PATHS.RESET_PASSWORD.method,
                body,
            }),
            transformResponse: (response: ApiResponse<null>) => {
                if (!response.success) throw new Error(response.message);
            },
        }),
    }),
    overrideExisting: false,
});

// export const { useLoginMutation } = authApi;
export const {
    useLoginMutation,
    useRegisterMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
} = authApi;
