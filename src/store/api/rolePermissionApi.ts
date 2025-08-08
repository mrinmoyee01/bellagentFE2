import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iRoles,
    iCreateRoleRequest,
    iUpdateRoleRequest,
    iPermissions,
    iCreatePermissionRequest,
    iUpdatePermissionRequest,
} from "@/types/rolePermissionDataTypes";
import type { ApiResponse } from "@/types";
import { API_ROLE_DATA_PATHS } from "@/configs/endpoints";

export const rolePermissionDataApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // ---------------------------------------  ROLES  -----------------------------------------------------
        getRoles: builder.query<iRoles[], void>({
            query: () => ({
                url: API_ROLE_DATA_PATHS?.ROLES.GET_ALL.path,
                method: API_ROLE_DATA_PATHS?.ROLES.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iRoles[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["Role"],
        }),

        getRole: builder.query<iRoles, string>({
            query: (id) => ({
                url: API_ROLE_DATA_PATHS?.ROLES.GET_ONE(id).path,
                method: API_ROLE_DATA_PATHS?.ROLES.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iRoles>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "Role" as const, id }],
        }),

        createRole: builder.mutation<iRoles, iCreateRoleRequest>({
            query: (body) => ({
                url: API_ROLE_DATA_PATHS.ROLES.CREATE.path,
                method: API_ROLE_DATA_PATHS.ROLES.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iRoles>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["Role", "User"],
            // Optimistic update
            onQueryStarted: async (body, { dispatch, queryFulfilled }) => {
                const optimisticRole: iRoles = {
                    id: `temp-${Date.now()}`, 
                    name: body.name,
                    description: body.description || null,
                    permissions: body.permissions || [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
                
                const patchResult = dispatch(
                    rolePermissionDataApi.util.updateQueryData('getRoles', undefined, (draft) => {
                        draft.push(optimisticRole);
                    })
                );
                
                try {
                    const result = await queryFulfilled;
                    dispatch(
                        rolePermissionDataApi.util.updateQueryData('getRoles', undefined, (draft) => {
                            const index = draft.findIndex(r => r.id === optimisticRole.id);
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

        updateRole: builder.mutation<iRoles, { id: string; changes: iUpdateRoleRequest }>({
            query: ({ id, changes }) => ({
                url: API_ROLE_DATA_PATHS.ROLES.UPDATE(id).path,
                method: API_ROLE_DATA_PATHS.ROLES.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iRoles>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Role" as const, id }, 
                "Role", 
                "User" // Invalidate users since role permissions affect user capabilities
            ],
            // Optimistic update
            onQueryStarted: async ({ id, changes }, { dispatch, queryFulfilled }) => {
                const patchResults: any[] = [];
                
                // Update getRoles cache
                const rolesPatches = dispatch(
                    rolePermissionDataApi.util.updateQueryData('getRoles', undefined, (draft) => {
                        const role = draft.find(r => r.id === id);
                        if (role) {
                            Object.assign(role, changes, { updatedAt: new Date().toISOString() });
                        }
                    })
                );
                patchResults.push(rolesPatches);
                
                // Update individual getRole cache
                const rolePatches = dispatch(
                    rolePermissionDataApi.util.updateQueryData('getRole', id, (draft) => {
                        Object.assign(draft, changes, { updatedAt: new Date().toISOString() });
                    })
                );
                patchResults.push(rolePatches);
                
                try {
                    await queryFulfilled;
                } catch {
                    patchResults.forEach(patch => patch.undo());
                }
            },
        }),

        deleteRole: builder.mutation<void, string>({
            query: (id) => ({
                url: API_ROLE_DATA_PATHS.ROLES.DELETE(id).path,
                method: API_ROLE_DATA_PATHS.ROLES.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [
                { type: "Role" as const, id }, 
                "Role", 
                "User"
            ],
        }),

        // ---------------------------------------  PERMISSIONS  -----------------------------------------------------

        getPermissions: builder.query<iPermissions[], void>({
            query: () => ({
                url: API_ROLE_DATA_PATHS?.PERMISSIONS.GET_ALL.path,
                method: API_ROLE_DATA_PATHS?.PERMISSIONS.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iPermissions[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["Permission"],
        }),

        getPermission: builder.query<iPermissions, string>({
            query: (id) => ({
                url: API_ROLE_DATA_PATHS?.PERMISSIONS.GET_ONE(id).path,
                method: API_ROLE_DATA_PATHS?.PERMISSIONS.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iPermissions>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "Permission" as const, id }],
        }),

        createPermission: builder.mutation<iPermissions, iCreatePermissionRequest>({
            query: (body) => ({
                url: API_ROLE_DATA_PATHS.PERMISSIONS.CREATE.path,
                method: API_ROLE_DATA_PATHS.PERMISSIONS.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iPermissions>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["Permission", "Role", "User"],
            // Optimistic update
            onQueryStarted: async (body, { dispatch, queryFulfilled }) => {
                const optimisticPermission: iPermissions = {
                    id: `temp-${Date.now()}`,
                    name: body.name,
                    slug: body.name.toLowerCase().replace(/\s+/g, '-'),
                    description: body.description || null,
                    isActive: body.isActive !== false,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
                
                const patchResult = dispatch(
                    rolePermissionDataApi.util.updateQueryData('getPermissions', undefined, (draft) => {
                        draft.push(optimisticPermission);
                    })
                );
                
                try {
                    const result = await queryFulfilled;
                    dispatch(
                        rolePermissionDataApi.util.updateQueryData('getPermissions', undefined, (draft) => {
                            const index = draft.findIndex(p => p.id === optimisticPermission.id);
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

        updatePermission: builder.mutation<iPermissions, { id: string; changes: iUpdatePermissionRequest }>({
            query: ({ id, changes }) => ({
                url: API_ROLE_DATA_PATHS.PERMISSIONS.UPDATE(id).path,
                method: API_ROLE_DATA_PATHS.PERMISSIONS.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iPermissions>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Permission" as const, id }, 
                "Permission", 
                "Role", 
                "User"
            ],
        }),

        deletePermission: builder.mutation<void, string>({
            query: (id) => ({
                url: API_ROLE_DATA_PATHS.PERMISSIONS.DELETE(id).path,
                method: API_ROLE_DATA_PATHS.PERMISSIONS.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [
                { type: "Permission" as const, id }, 
                "Permission", 
                "Role", 
                "User"
            ],
        }),
    }),
});

export const {
    useGetRolesQuery,
    useGetRoleQuery,
    useLazyGetRoleQuery,
    useCreateRoleMutation,
    useUpdateRoleMutation,
    useDeleteRoleMutation,
    useGetPermissionsQuery,
    useGetPermissionQuery,
    useCreatePermissionMutation,
    useUpdatePermissionMutation,
    useDeletePermissionMutation,
} = rolePermissionDataApi;
