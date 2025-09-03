import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iLoginRequest,
    iLoginResponse,
    iRegisterRequest,
    iForgotPasswordRequest,
    iUpdatePasswordRequest,
    iUpdateProfileRequest,
    iUpdateProfileResponse,
    iUser,
    iProfileUser,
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
            invalidatesTags: ["Auth", "User"],
            // Automatically refresh user data after login
            onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
                try {
                    await queryFulfilled;
                    // Force refetch of /me after successful login
                    dispatch(authApi.util.invalidateTags(['User']));
                } catch {
                    // Login failed, no need to fetch user data
                }
            },
        }),

        register: builder.mutation<
            { success: boolean; message: string },    // register returns success message only
            iRegisterRequest
        >({
            query: (body) => ({
                url: API_AUTH_PATHS.SIGNUP.path,
                method: API_AUTH_PATHS.SIGNUP.method,
                body,
            }),
            transformResponse: (response: ApiResponse<null>) => {
                if (!response.success) throw new Error(response.message);
                return {
                    success: response.success,
                    message: response.message,
                };
            },
            invalidatesTags: ["Auth", "User"],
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

        resetPassword: builder.mutation<void, { token: string; password: string }>({
            query: ({ token, password }) => ({
                url: API_AUTH_PATHS.RESET_PASSWORD.path,
                method: API_AUTH_PATHS.RESET_PASSWORD.method,
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: { password },
            }),
            transformResponse: (response: ApiResponse<null>) => {
                if (!response.success) throw new Error(response.message);
            },
        }),

        updatePassword: builder.mutation<void, iUpdatePasswordRequest>({
            query: (body) => ({
                url: API_AUTH_PATHS.UPDATE_PASSWORD.path,
                method: API_AUTH_PATHS.UPDATE_PASSWORD.method,
                body,
            }),
            transformResponse: (response: ApiResponse<null>) => {
                if (!response.success) throw new Error(response.message);
            },
        }),

        updateStepQuestions: builder.mutation<any, any>({
            query: (body) => ({
                url: API_AUTH_PATHS.ANS_STEP_QUESTIONS.path,
                method: API_AUTH_PATHS.ANS_STEP_QUESTIONS.method,
                body,
            }),
            invalidatesTags: ['UserProfile', 'User'],
            transformResponse: (response: ApiResponse<any>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
        }),

        getMe: builder.query<ApiResponse<iUser>, void>({
            query: () => ({
                url: API_AUTH_PATHS.GET_ME.path,
                method: API_AUTH_PATHS.GET_ME.method,
            }),
            providesTags: ['User'],
            // Keep the result cached for 5 minutes
            keepUnusedDataFor: 300, // 5 minutes in seconds
            // No transform necessary — return raw response
            transformResponse: (response: ApiResponse<iUser>) => response,
        }),

        getProfileMe: builder.query<ApiResponse<iProfileUser>, void>({
            query: () => ({
                url: API_AUTH_PATHS.GET_PROFILE_ME.path,
                method: API_AUTH_PATHS.GET_PROFILE_ME.method,
            }),
            providesTags: ['User'],
            // Keep the result cached for 5 minutes
            keepUnusedDataFor: 300, // 5 minutes in seconds
            // No transform necessary — return raw response
            transformResponse: (response: ApiResponse<iProfileUser>) => response,
        }),

        updateProfile: builder.mutation<
            iUpdateProfileResponse,
            iUpdateProfileRequest
        >({
            query: (body) => ({
                url: API_AUTH_PATHS.UPDATE_ME.path,
                method: API_AUTH_PATHS.UPDATE_ME.method,
                body,
            }),
            transformResponse: (response: ApiResponse<{
                user: iUser;
            }>) => {
                if (!response.success) throw new Error(response.message);
                return {
                    user: response.data.user,
                    message: response.message,
                };
            },
            invalidatesTags: ['User'],
            // Update user in auth state after successful profile update
            onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
                try {
                    const { data } = await queryFulfilled;
                    // Update the user in Redux state
                    const currentState = (dispatch as any).getState?.();
                    const currentToken = currentState?.auth?.token;
                    // const currentRefreshToken = currentState?.auth?.refreshToken;
                    
                    if (currentToken) {
                        // Import setUser action
                        const { setUser } = await import("@/store/slices/authSlice");
                        dispatch(setUser({ 
                            user: data.user, 
                            token: currentToken,
                            // refreshToken: currentRefreshToken 
                        }));
                        
                        // Update localStorage
                        localStorage.setItem('bellagent_user', JSON.stringify(data.user));
                    }
                } catch (error) {
                    // Profile update failed, no need to update state
                    console.error('Profile update failed:', error);
                }
            },
        }),

        // Delete Account
         deleteAccount: builder.mutation<
            { success: boolean; 
              message: string,
              data?: {
              wouldDelete?: {
                    userProfile: boolean;
                    agentsCount: number;
                    usersAppRow: boolean;
                    authUser: boolean;
                };
                };
             }, // expected response type
            {
                confirmPhrase: string;
                reason: string;
                password: string;
                dryRun?: boolean;
            }
            >({
            query: (body) => ({
                url: "auth/delete-account", // ✅ URL
                method: "POST",
                body,
            }),
            transformResponse: (response: {
            success: boolean;
            message: string;
            data?: {
            wouldDelete?: {
                userProfile: boolean;
                agentsCount: number;
                usersAppRow: boolean;
                authUser: boolean;
            };
            };
            }) => {
                if (!response.success) throw new Error(response.message);
                return response; // 🔥 now it includes success, message, and data
            },
        }),

    })
});

export const {
    useLoginMutation,
    useRegisterMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
    useUpdatePasswordMutation,

    useGetMeQuery,
    useUpdateStepQuestionsMutation,
    useUpdateProfileMutation,

    useGetProfileMeQuery,
    useDeleteAccountMutation
} = authApi;
