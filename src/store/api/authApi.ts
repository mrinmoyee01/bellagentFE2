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
	// iProfileUser,
} from "@/types/authTypes";
import type { ApiResponse } from "@/types";
import { API_AUTH_PATHS } from "@/configs/endpoints";
import { setUser } from "@/store/slices/authSlice";

export const authApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		login: builder.mutation<iLoginResponse, iLoginRequest>({
			query: (credentials) => ({
				url: API_AUTH_PATHS.LOGIN.path,
				method: API_AUTH_PATHS.LOGIN.method,
				body: credentials,
				skipErrToast: true,
			}),
			transformResponse: (
				response: ApiResponse<{
					accessToken: string;
					refreshToken: string;
					user: iUser;
				}>
			) => {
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
					dispatch(authApi.util.invalidateTags(["User"]));
				} catch {
					// Login failed, no need to fetch user data
				}
			},
		}),

		register: builder.mutation<
			{ success: boolean; message: string }, // register returns success message only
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

		oauthSync: builder.mutation<iLoginResponse, { overrideSession?: boolean } | void>({
			query: (body) => ({
				url: "/auth/oauth-sync",
				method: "POST",
				body: body ? body : undefined,
				skipErrToast: true,
			}),
			transformResponse: (
				response: ApiResponse<{
					accessToken: string;
					refreshToken: string;
					user: iUser;
				}>
			) => {
				if (!response.success) throw new Error(response.message);
				return {
					accessToken: response.data.accessToken,
					refreshToken: response.data.refreshToken,
					user: response.data.user,
				};
			},
			invalidatesTags: ["Auth", "User"],
			onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
				try {
					await queryFulfilled;
					dispatch(authApi.util.invalidateTags(["User"]));
				} catch {
					// noop
				}
			},
		}),

		forgotPassword: builder.mutation<void, iForgotPasswordRequest>({
			query: (body) => ({
				url: API_AUTH_PATHS.FORGOT_PASSWORD.path,
				method: API_AUTH_PATHS.FORGOT_PASSWORD.method,
				body,
			}),
			transformResponse: (response: ApiResponse<null>) => {
				if (!response.success) throw new Error(response.message);
			},
		}),

		resetPassword: builder.mutation<void, { token: string; refreshToken: string; password: string }>({
			query: ({ token, refreshToken, password }) => ({
				url: API_AUTH_PATHS.RESET_PASSWORD.path,
				method: API_AUTH_PATHS.RESET_PASSWORD.method,
				headers: {
					Authorization: `Bearer ${token}`,
				},
				body: { token, refreshToken, password },
			}),
			transformResponse: (response: ApiResponse<null>) => {
				if (!response.success) throw new Error(response.message);
			},
		}),

		// updatePassword: builder.mutation<void, iUpdatePasswordRequest>({
		// 	query: (body) => ({
		// 		url: API_AUTH_PATHS.UPDATE_PASSWORD.path,
		// 		method: API_AUTH_PATHS.UPDATE_PASSWORD.method,
		// 		body,
		// 	}),
		// 	transformResponse: (response: ApiResponse<null>) => {
		// 		if (!response.success) throw new Error(response.message);
		// 	},
		// }),

		updatePassword: builder.mutation<
			ApiResponse<{ accessToken: string; refreshToken: string }>,
			iUpdatePasswordRequest
		>({
			query: (body) => ({
				url: API_AUTH_PATHS.UPDATE_PASSWORD.path,
				method: API_AUTH_PATHS.UPDATE_PASSWORD.method,
				body,
				skipSuccessToast: true,
			}),

			async onQueryStarted(_, { queryFulfilled, dispatch, getState }) {
				try {
					const { data } = await queryFulfilled;
					const { accessToken, refreshToken } = data.data;

					localStorage.setItem("bellagent_token", accessToken);
					localStorage.setItem("bellagent_refresh_token", refreshToken);

					const state: any = getState();
					const existingUser = state?.auth?.user ?? null;

					dispatch(
						setUser({
							user: existingUser,
							token: accessToken,
						})
					);
				} catch {
					// baseQuery handles errors
				}
			},
		}),

		updateStepQuestions: builder.mutation<any, any>({
			query: (body) => ({
				url: API_AUTH_PATHS.ANS_STEP_QUESTIONS.path,
				method: API_AUTH_PATHS.ANS_STEP_QUESTIONS.method,
				body,
			}),
			invalidatesTags: ["UserProfile", "User"],
			transformResponse: (response: ApiResponse<any>) => {
				if (!response.success) throw new Error(response.message);
				return response.data;
			},
		}),

		getMe: builder.query<ApiResponse<iUser>, void>({
			query: () => ({
				url: API_AUTH_PATHS.GET_ME.path,
				method: API_AUTH_PATHS.GET_ME.method,
				skipErrToast: true,
			}),
			providesTags: ["User"],
			// Keep the result cached for 5 minutes
			keepUnusedDataFor: 300, // 5 minutes in seconds
			// transformResponse: (response: ApiResponse<iUser>) => response,
			transformResponse: (res: ApiResponse<iUser>) => {
				if (!res?.success || !res?.data) return res;
				const user = res.data;
				const p = user.profile;
				// STRICT completeness: all 4 required fields must exist
				const isProfileComplete =
					Boolean(p?.aiTaskId) &&
					Boolean(p?.industryId) &&
					Boolean(p?.jobCategoryId) &&
					Boolean(p?.jobRoleId);

				const normalized: iUser = {
					...user,
					// Force hasProfile to follow STRICT completeness (ignore backend's hasProfile)
					isQuestionnairesCompleted: isProfileComplete,
					// Expose explicit derived flag for downstream guards
					profileCompleted: isProfileComplete,
					// also expose a dedicated flag if other parts want it
					// @ts-expect-error runtime extension
					isProfileComplete,
				};

				return {
					...res,
					data: normalized,
				};
			},
			// After fetching /auth/me, update Redux auth.user (keep existing token/subscription)
			onQueryStarted: async (_arg, { dispatch, queryFulfilled, getState }) => {
				try {
					const { data } = await queryFulfilled;
					const state: any = getState();
					// Prefer redux token; if missing (e.g., after hard refresh) fall back to localStorage.
					const currentToken =
						state?.auth?.token ??
						(typeof window !== "undefined" ? localStorage.getItem("bellagent_token") : null);
					const currentSubscription = state?.auth?.subscription ?? null;
					if (data?.data) {
						const { setUser } = await import("@/store/slices/authSlice");

						const payload: any = { user: data.data, subscription: currentSubscription };
						if (currentToken) payload.token = currentToken;
						dispatch(setUser(payload));
						// keep localStorage in sync with latest user
						try {
							localStorage.setItem("bellagent_user", JSON.stringify(data.data));
						} catch {}
					}
				} catch {
					// noop
				}
			},
		}),

		/* getProfileMe: builder.query<ApiResponse<iProfileUser>, void>({
			query: () => ({
				url: API_AUTH_PATHS.GET_PROFILE_ME.path,
				method: API_AUTH_PATHS.GET_PROFILE_ME.method,
			}),
			providesTags: ["User"],
			// Keep the result cached for 5 minutes
			keepUnusedDataFor: 300, // 5 minutes in seconds
			// No transform necessary — return raw response
			transformResponse: (response: ApiResponse<iProfileUser>) => response,
		}), */

		updateProfile: builder.mutation<iUpdateProfileResponse, iUpdateProfileRequest>({
			query: (body) => ({
				url: API_AUTH_PATHS.UPDATE_ME.path,
				method: API_AUTH_PATHS.UPDATE_ME.method,
				body,
			}),
			transformResponse: (
				response: ApiResponse<{
					user: iUser;
				}>
			) => {
				if (!response.success) throw new Error(response.message);
				return {
					user: response.data.user,
					message: response.message,
				};
			},
			invalidatesTags: ["User"],
			// Update user in auth state after successful profile update
			onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
				try {
					const { data } = await queryFulfilled;
					// Update the user in Redux state
					const currentState = (dispatch as any).getState?.();
					const currentToken =
						currentState?.auth?.token ??
						(typeof window !== "undefined" ? localStorage.getItem("bellagent_token") : null);
					// const currentRefreshToken = currentState?.auth?.refreshToken;

					if (currentToken) {
						// Import setUser action
						const { setUser } = await import("@/store/slices/authSlice");
						dispatch(
							setUser({
								user: data.user,
								token: currentToken,
								// refreshToken: currentRefreshToken
							})
						);

						// Update localStorage
						localStorage.setItem("bellagent_user", JSON.stringify(data.user));
					}
				} catch (error) {
					// Profile update failed, no need to update state
					console.error("Profile update failed:", error);
				}
			},
		}),

		// Delete Account
		deleteAccount: builder.mutation<
			{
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
				skipSuccessToast: body?.dryRun === true,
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

		resendConfirmation: builder.mutation<{ success: boolean; message: string }, { email: string }>({
			query: (body) => ({
				url: API_AUTH_PATHS.RESEND_EMAIL.path,
				method: API_AUTH_PATHS.RESEND_EMAIL.method,
				body,
			}),
			transformResponse: (response: ApiResponse<null>) => {
				if (!response.success) throw new Error(response.message);
				return {
					success: response.success,
					message: response.message,
				};
			},
		}),

		logout: builder.mutation<{ success: boolean; message: string }, void>({
			query: () => ({
				url: "/auth/logout",
				method: "POST",
				skipErrToast: true,
				skipSuccessToast: true,
			}),
		}),
	}),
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

	// useGetProfileMeQuery,
	useDeleteAccountMutation,
	useResendConfirmationMutation,
	useOauthSyncMutation,
	useLogoutMutation,
} = authApi;
