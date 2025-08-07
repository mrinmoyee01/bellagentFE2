import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iUsers,
    iCreateUserRequest,
    iUpdateUserRequest,
} from "@/types/userDataTypes";
import type { ApiResponse } from "@/types";
import { API_USER_DATA_PATHS } from "@/configs/endpoints";

export const userDataApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getUsers: builder.query<iUsers[], void>({
            query: () => ({
                url: API_USER_DATA_PATHS?.USERS.GET_ALL.path,
                method: API_USER_DATA_PATHS?.USERS.GET_ALL.method,
            }),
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
            invalidatesTags: ["User"],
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
            invalidatesTags: (_res, _err, { id }) => [{ type: "User" as const, id }],
            // Optimistic update
            onQueryStarted: async ({ id, changes }, { dispatch, queryFulfilled, getState }) => {
                const patchResults: any[] = [];
                
                // Update getUsers cache
                const usersPatches = dispatch(
                    userDataApi.util.updateQueryData('getUsers', undefined, (draft) => {
                        const user = draft.find(u => u.id === id);
                        if (user) {
                            Object.assign(user, changes, { updatedAt: new Date().toISOString() });
                        }
                    })
                );
                patchResults.push(usersPatches);
                
                // Update individual getUser cache  
                const userPatches = dispatch(
                    userDataApi.util.updateQueryData('getUser', id, (draft) => {
                        Object.assign(draft, changes, { updatedAt: new Date().toISOString() });
                    })
                );
                patchResults.push(userPatches);
                
                // If this is the current user's role being updated, update auth state
                const state: any = getState();
                const currentUser = state.auth.user;
                if (currentUser && currentUser.id === id && changes.role) {
                    const { setUser } = await import('@/store/slices/authSlice');
                    dispatch(setUser({ 
                        user: { ...currentUser, role: changes.role }, 
                        token: state.auth.token 
                    }));
                }
                
                try {
                    await queryFulfilled;
                } catch {
                    patchResults.forEach(patch => patch.undo());
                    // Revert auth state if needed
                    if (currentUser && currentUser.id === id && changes.role) {
                        const { setUser } = await import('@/store/slices/authSlice');
                        dispatch(setUser({ 
                            user: currentUser, 
                            token: state.auth.token 
                        }));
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
            invalidatesTags: (_res, _err, id) => [{ type: "User" as const, id }],
        }),
    }),
});

export const {
    useGetUsersQuery,
    useGetUserQuery,
    useLazyGetUserQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useDeleteUserMutation,
} = userDataApi;
