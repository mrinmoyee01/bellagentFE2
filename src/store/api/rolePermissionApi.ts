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
            invalidatesTags: ["Role"],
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
            invalidatesTags: (_res, _err, { id }) => [{ type: "Role" as const, id }],
        }),

        deleteRole: builder.mutation<void, string>({
            query: (id) => ({
                url: API_ROLE_DATA_PATHS.ROLES.DELETE(id).path,
                method: API_ROLE_DATA_PATHS.ROLES.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [{ type: "Role" as const, id }],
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
            invalidatesTags: ["Permission"],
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
            invalidatesTags: (_res, _err, { id }) => [{ type: "Permission" as const, id }],
        }),

        deletePermission: builder.mutation<void, string>({
            query: (id) => ({
                url: API_ROLE_DATA_PATHS.PERMISSIONS.DELETE(id).path,
                method: API_ROLE_DATA_PATHS.PERMISSIONS.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [{ type: "Permission" as const, id }],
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
