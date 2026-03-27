import { apiSlice } from "@/store/slices/apiSlice";
import type {
	iUsers,
	iCreateUserRequest,
	iUpdateUserRequest,
	SubUsersList,
	QuerySubUsers,
	SubUserRow,
	CreateSubUserRequest,
	UpdateSubUserRequest,
} from "@/types/userDataTypes";
import type { ApiResponse } from "@/types";
import { API_USER_DATA_PATHS } from "@/configs/endpoints";

type Paginated<T> = {
	data: T[];
	pagination: { total: number; page: number; limit: number; totalPages: number };
};

export type UserWithSubscription = {
	id: string;
	email: string;
	user_metadata?: { fullName?: string; phone?: string };
	app_roles?: Array<{ id: string; slug: string } | string>; // depends on backend
	profileId?: string | null;
	subscription: null | {
		accountId: string;
		status: string;
		planKey: string | null;
		planName: string | null;
		periodStart: string | null;
		periodEnd: string | null;
		currentPeriodEnd: string | null;
		cancelAtPeriodEnd: boolean | null;
		creditsLimit: number | null;
		creditsUsed: number | null;
	};
};

export const userDataApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getUsers: builder.query<iUsers[], { page?: number; limit?: number; search?: string } | void>({
			query: (params) => {
				const queryParams = new URLSearchParams();
				const queryParamsObj = params || {};
				if (queryParamsObj.page) queryParams.append("page", queryParamsObj.page.toString());
				if (queryParamsObj.limit) queryParams.append("limit", queryParamsObj.limit.toString());
				if (queryParamsObj.search) queryParams.append("search", queryParamsObj.search);

				const queryString = queryParams.toString();
				return {
					url: `${API_USER_DATA_PATHS?.USERS.GET_ALL.path}${queryString ? `?${queryString}` : ""}`,
					method: API_USER_DATA_PATHS?.USERS.GET_ALL.method,
				};
			},
			transformResponse: (res: ApiResponse<iUsers[]>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: ["User"],
		}),

		getUser: builder.query<iUsers, string>({
			query: (id) => ({
				url: API_USER_DATA_PATHS?.USERS.GET_ONE(id).path,
				method: API_USER_DATA_PATHS?.USERS.GET_ONE(id).method,
			}),
			transformResponse: (res: ApiResponse<iUsers>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: (_res, _err, id) => [{ type: "User" as const, id }],
		}),

		completeInvite: builder.mutation<void, { token?: string } | void>({
			query: (arg) => ({
				url: API_USER_DATA_PATHS.USERS.COMPLETE_INVITE.path,
				method: API_USER_DATA_PATHS.USERS.COMPLETE_INVITE.method,
				headers: arg && "token" in arg && arg.token ? { Authorization: `Bearer ${arg.token}` } : undefined,
			}),
			transformResponse: (res: ApiResponse<null>) => {
				if (!res.success) throw new Error(res.message);
			},
			invalidatesTags: ["User", "Auth"],
		}),

		createUser: builder.mutation<iUsers, iCreateUserRequest>({
			query: (body) => ({
				url: API_USER_DATA_PATHS.USERS.CREATE.path,
				method: API_USER_DATA_PATHS.USERS.CREATE.method,
				body,
			}),
			transformResponse: (res: ApiResponse<iUsers>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["User", "Auth"],
			// Optimistic update
			onQueryStarted: async (body, { dispatch, queryFulfilled }) => {
				const optimisticUser: iUsers = {
					id: `temp-${Date.now()}`,
					fullName: body.fullName,
					email: body.email,
					role: body.role ? { id: body.role, name: "", slug: "" } : null,
					phone: body.phone,
					createdAt: new Date().toISOString(),
					updatedAt: new Date().toISOString(),
				};

				const patchResult = dispatch(
					userDataApi.util.updateQueryData("getUsers", undefined, (draft) => {
						draft.push(optimisticUser);
					})
				);

				try {
					const result = await queryFulfilled;
					dispatch(
						userDataApi.util.updateQueryData("getUsers", undefined, (draft) => {
							const index = draft.findIndex((u) => u.id === optimisticUser.id);
							if (index !== -1) {
								draft[index] = result.data;
							}
						})
					);
				} catch {
					patchResult.undo();
				}
			},
		}),

		updateUser: builder.mutation<iUsers, { id: string; changes: iUpdateUserRequest }>({
			query: ({ id, changes }) => ({
				url: API_USER_DATA_PATHS.USERS.UPDATE(id).path,
				method: API_USER_DATA_PATHS.USERS.UPDATE(id).method,
				body: changes,
			}),
			transformResponse: (res: ApiResponse<iUsers>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: (_res, _err, { id }) => [
				{ type: "User" as const, id },
				"User",
				"Auth", // Invalidate auth if current user updated
			],
			// Optimistic update
			onQueryStarted: async ({ id, changes }, { dispatch, queryFulfilled, getState }) => {
				const patchResults: any[] = [];
				const normalizedChanges = {
					...changes,
					role: typeof changes.role === "string" ? { id: changes.role, name: "", slug: "" } : changes.role,
				};

				// Update getUsers cache
				const usersPatches = dispatch(
					userDataApi.util.updateQueryData("getUsers", undefined, (draft) => {
						const user = draft.find((u) => u.id === id);
						if (user) {
							Object.assign(user, normalizedChanges, { updatedAt: new Date().toISOString() });
						}
					})
				);
				patchResults.push(usersPatches);

				// Update individual getUser cache
				const userPatches = dispatch(
					userDataApi.util.updateQueryData("getUser", id, (draft) => {
						Object.assign(draft, normalizedChanges, { updatedAt: new Date().toISOString() });
					})
				);
				patchResults.push(userPatches);

				// If this is the current user's role being updated, update auth state and call /me
				const state: any = getState();
				const currentUser = state.auth.user;
				if (currentUser && currentUser.id === id && changes.role) {
					const updatedUser = { ...currentUser, role: changes.role };
					const { setUser } = await import("@/store/slices/authSlice");
					dispatch(
						setUser({
							user: updatedUser,
							token: state.auth.token,
						})
					);

					// Update localStorage as well
					localStorage.setItem("bellagent_user", JSON.stringify(updatedUser));

					// Force /me API call to get fresh permissions
					const { authApi } = await import("@/store/api/authApi");
					dispatch(authApi.util.invalidateTags(["User"]));
				}

				try {
					await queryFulfilled;
				} catch {
					patchResults.forEach((patch) => patch.undo());
					// Revert auth state if needed
					if (currentUser && currentUser.id === id && changes.role) {
						const { setUser } = await import("@/store/slices/authSlice");
						dispatch(
							setUser({
								user: currentUser,
								token: state.auth.token,
							})
						);
					}
				}
			},
		}),

		deleteUser: builder.mutation<void, string>({
			query: (id) => ({
				url: API_USER_DATA_PATHS.USERS.DELETE(id).path,
				method: API_USER_DATA_PATHS.USERS.DELETE(id).method,
			}),
			transformResponse: (res: ApiResponse<null>) => {
				if (!res.success) throw new Error(res.message);
			},
			invalidatesTags: (_res, _err, id) => [{ type: "User" as const, id }, "User", "Auth"],
		}),

		// ===== Subscriber Sub-Users =====
		getSubUsers: builder.query<SubUsersList, QuerySubUsers | void>({
			query: (filters) => {
				const f = filters || {};
				const params = new URLSearchParams();
				if (f.search) params.append("search", f.search);
				if (typeof f.isActive === "boolean") params.append("isActive", String(f.isActive));
				if (f.page) params.append("page", String(f.page));
				if (f.limit) params.append("limit", String(f.limit));
				if (f.sortBy) params.append("sortBy", f.sortBy);
				if (f.sortOrder) params.append("sortOrder", f.sortOrder);
				return {
					url: `${API_USER_DATA_PATHS.SUB_USERS.GET_ALL.path}${params.toString() ? `?${params.toString()}` : ""}`,
					method: API_USER_DATA_PATHS.SUB_USERS.GET_ALL.method,
				};
			},
			transformResponse: (res: ApiResponse<SubUsersList>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: ["User"],
			keepUnusedDataFor: 180,
		}),

		createSubUser: builder.mutation<SubUserRow, CreateSubUserRequest>({
			query: (body) => ({
				url: API_USER_DATA_PATHS.SUB_USERS.CREATE.path,
				method: API_USER_DATA_PATHS.SUB_USERS.CREATE.method,
				body,
			}),
			transformResponse: (res: ApiResponse<{ subUser: SubUserRow } | SubUserRow>) => {
				if (!res.success) throw new Error(res.message);
				// controller sometimes returns { subUser } shape from service; normalize
				const dataAny = res.data as any;
				return (dataAny?.subUser ?? dataAny) as SubUserRow;
			},
			invalidatesTags: ["User"],
		}),

		updateSubUser: builder.mutation<SubUserRow, { id: string; changes: UpdateSubUserRequest }>({
			query: ({ id, changes }) => ({
				url: API_USER_DATA_PATHS.SUB_USERS.UPDATE(id).path,
				method: API_USER_DATA_PATHS.SUB_USERS.UPDATE(id).method,
				body: changes,
			}),
			transformResponse: (res: ApiResponse<SubUserRow>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["User"],
		}),

		deleteSubUser: builder.mutation<{ deleted: true }, string>({
			query: (id) => ({
				url: API_USER_DATA_PATHS.SUB_USERS.DELETE(id).path,
				method: API_USER_DATA_PATHS.SUB_USERS.DELETE(id).method,
			}),
			transformResponse: (res: ApiResponse<{ deleted: true }>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["User"],
		}),

		// resend invite
		resendInvite: builder.mutation<{ success: boolean; message: string }, { email: string }>({
			query: (body) => ({
				url: API_USER_DATA_PATHS.SUB_USERS.RESEND_INVITE.path,
				method: API_USER_DATA_PATHS.SUB_USERS.RESEND_INVITE.method,
				body,
			}),
			transformResponse: (res: ApiResponse<null>) => {
				if (!res.success) throw new Error(res.message);
				return {
					success: res.success,
					message: res.message,
				};
			},
			invalidatesTags: ["User"],
		}),
		// end resend invite

		getUsersWithSubscriptions: builder.query<
			Paginated<UserWithSubscription>,
			{ page?: number; limit?: number } | void
		>({
			query: (params) => {
				const qp = new URLSearchParams();
				const p = params || {};
				if (p?.page) qp.append("page", String(p.page));
				if (p?.limit) qp.append("pageSize", String(p.limit));
				const qs = qp.toString();
				return {
					url: `${API_USER_DATA_PATHS.USER_SUBSCRIPTIONS.GET_ALL.path}${qs ? `?${qs}` : ""}`,
					method: API_USER_DATA_PATHS.USER_SUBSCRIPTIONS.GET_ALL.method,
				};
			},
			transformResponse: (res: { success: boolean; data: Paginated<UserWithSubscription> }) => {
				if (!res?.success) throw new Error("Failed to load user subscriptions");

				const normalizeNullable = (val: string | number | null | undefined): number | null => {
					if (val === null || val === undefined) return null;
					const num = Number(val);
					// If it's not a valid number, return original or 0? 0 seems safer for display.
					// But if it was a string that failed parsing, maybe it shouldn't have been there.
					return isNaN(num) ? 0 : parseFloat(num.toFixed(2));
				};

				if (res.data?.data) {
					res.data.data.forEach((user) => {
						if (user.subscription) {
							// Cast to any to handle potential incoming strings that TS might not digest before runtime
							const sub = user.subscription as any;
							user.subscription.creditsLimit = normalizeNullable(sub.creditsLimit);
							user.subscription.creditsUsed = normalizeNullable(sub.creditsUsed);
						}
					});
				}

				return res.data;
			},
			providesTags: ["User"],
		}),
	}),
});

export const {
	useGetUsersQuery,
	useLazyGetUsersQuery,
	useGetUserQuery,
	useLazyGetUserQuery,
	useCreateUserMutation,
	useUpdateUserMutation,
	useDeleteUserMutation,
	useCompleteInviteMutation,
	useGetSubUsersQuery,
	useLazyGetSubUsersQuery,
	useCreateSubUserMutation,
	useUpdateSubUserMutation,
	useDeleteSubUserMutation,
	useResendInviteMutation,
	useGetUsersWithSubscriptionsQuery,
} = userDataApi;
