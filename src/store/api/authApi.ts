import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iLoginRequest,
    iLoginResponse,
    iRegisterRequest,
    iForgotPasswordRequest,
    iResetPasswordRequest,
    iUser,
    iUserProfile,
} from "@/types/authTypes";
import type { ApiResponse } from "@/types";
import { API_AUTH_PATHS } from "@/configs/endpoints";

export const authApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation<
            iLoginResponse,
            iLoginRequest
        >({
            query: (credentials) => ({
                url: API_AUTH_PATHS.LOGIN.path,
                method: API_AUTH_PATHS.LOGIN.method,
                body: credentials,
            }),
            transformResponse: (response: ApiResponse<{
                accessToken: string;
                refreshToken: string;
                user: iUser;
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

        register: builder.mutation<
            iLoginResponse,    // assume register returns same payload as login
            iRegisterRequest
        >({
            query: (body) => ({
                url: API_AUTH_PATHS.SIGNUP.path,
                method: API_AUTH_PATHS.SIGNUP.method,
                body,
            }),
            transformResponse: (response: ApiResponse<{
                token: string;
                refreshToken: string;
                user: iUser;
            }>) => {
                if (!response.success) throw new Error(response.message);
                return {
                    accessToken: response.data.token,
                    refreshToken: response.data.refreshToken,
                    user: response.data.user,
                };
            },
            invalidatesTags: ["Auth"],
        }),

        forgotPassword: builder.mutation<
            void,
            iForgotPasswordRequest
        >({
            query: (body) => ({
                url: API_AUTH_PATHS.FORGOT_PASSWORD.path,
                method: API_AUTH_PATHS.FORGOT_PASSWORD.method,
                body,
            }),
            transformResponse: (response: ApiResponse<null>) => {
                if (!response.success) throw new Error(response.message);
            },
        }),

        resetPassword: builder.mutation<
            void,
            iResetPasswordRequest
        >({
            query: (body) => ({
                url: API_AUTH_PATHS.RESET_PASSWORD.path,
                method: API_AUTH_PATHS.RESET_PASSWORD.method,
                body,
            }),
            transformResponse: (response: ApiResponse<null>) => {
                if (!response.success) throw new Error(response.message);
            },
        }),

        updateStepQuestions: builder.query<iUserProfile, void>({
            query: () => ({
                url: API_AUTH_PATHS.ANS_STEP_QUESTIONS.path,
                method: API_AUTH_PATHS.ANS_STEP_QUESTIONS.method,
            }),
            providesTags: ['UserProfile'],
            transformResponse: (response: ApiResponse<iUserProfile>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
        }),

        getMe: builder.query<iUser, void>({
            query: () => ({
                url: API_AUTH_PATHS.GET_ME.path,
                method: API_AUTH_PATHS.GET_ME.method,
            }),
            providesTags: ['User'],
            transformResponse: (response: ApiResponse<iUser>) => {
                if (!response.success) throw new Error(response.message);
                // return the raw user object
                return response.data;
            },
        }),
    })
});

export const {
    useLoginMutation,
    useRegisterMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
    
    useGetMeQuery,
    useUpdateStepQuestionsQuery,
} = authApi;
