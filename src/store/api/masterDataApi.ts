import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iJobCategory,
    iCreateJobCategoryRequest,
    iUpdateJobCategoryRequest,
    iJobRole,
    iCreateJobRoleRequest,
    iUpdateJobRoleRequest,
    iAiTask,
    iUpdateAiTaskRequest,
    iCreateAiTaskRequest,
    iIndustry,
    iUpdateIndustryRequest,
    iCreateIndustryRequest,

} from "@/types/masterDataTypes";
import type { ApiResponse } from "@/types";
import { API_MASTER_DATA_PATHS, FILE_UPLOAD_PATH } from "@/configs/endpoints";


// interface IEntitlementsData {
//     planCode: string;
//     status: string;
//     flags: Record<string, any>;
//     limits: Record<string, any>;
// }

interface TrialResponse {
    started: boolean;
    url: string;
}


export const masterDataApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({

        getJobCategories: builder.query<iJobCategory[], void>({
            query: () => ({
                url: API_MASTER_DATA_PATHS.JOB_CATEGORIES.GET_ALL.path,
                method: API_MASTER_DATA_PATHS.JOB_CATEGORIES.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iJobCategory[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["JobCategory"],
        }),

        getJobCategory: builder.query<iJobCategory, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.JOB_CATEGORIES.GET_ONE(id).path,
                method: API_MASTER_DATA_PATHS.JOB_CATEGORIES.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iJobCategory>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_result, _error, id) => [{ type: "JobCategory" as const, id }],
        }),

        createJobCategory: builder.mutation<iJobCategory, iCreateJobCategoryRequest>({
            query: (body) => ({
                url: API_MASTER_DATA_PATHS.JOB_CATEGORIES.CREATE.path,
                method: API_MASTER_DATA_PATHS.JOB_CATEGORIES.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iJobCategory>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["JobCategory"],
        }),

        updateJobCategory: builder.mutation<
            iJobCategory,
            { id: string; changes: iUpdateJobCategoryRequest }
        >({
            query: ({ id, changes }) => ({
                url: API_MASTER_DATA_PATHS.JOB_CATEGORIES.UPDATE(id).path,
                method: API_MASTER_DATA_PATHS.JOB_CATEGORIES.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iJobCategory>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_result, _error, { id }) => [{ type: "JobCategory" as const, id }],
        }),

        deleteJobCategory: builder.mutation<void, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.JOB_CATEGORIES.DELETE(id).path,
                method: API_MASTER_DATA_PATHS.JOB_CATEGORIES.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_result, _error, id) => [{ type: "JobCategory" as const, id }],
        }),

        getJobRoles: builder.query<iJobRole[], void>({
            query: () => ({
                url: API_MASTER_DATA_PATHS.JOB_ROLES.GET_ALL.path,
                method: API_MASTER_DATA_PATHS.JOB_ROLES.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iJobRole[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["JobRole"],
        }),

        getJobRole: builder.query<iJobRole, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.JOB_ROLES.GET_ONE(id).path,
                method: API_MASTER_DATA_PATHS.JOB_ROLES.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iJobRole>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_result, _error, id) => [{ type: "JobRole" as const, id }],
        }),

        createJobRole: builder.mutation<iJobRole, iCreateJobRoleRequest>({
            query: (body) => ({
                url: API_MASTER_DATA_PATHS.JOB_ROLES.CREATE.path,
                method: API_MASTER_DATA_PATHS.JOB_ROLES.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iJobRole>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["JobRole"],
        }),

        updateJobRole: builder.mutation<
            iJobRole,
            { id: string; changes: iUpdateJobRoleRequest }
        >({
            query: ({ id, changes }) => ({
                url: API_MASTER_DATA_PATHS.JOB_ROLES.UPDATE(id).path,
                method: API_MASTER_DATA_PATHS.JOB_ROLES.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iJobRole>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_result, _error, { id }) => [{ type: "JobRole" as const, id }],
        }),

        deleteJobRole: builder.mutation<void, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.JOB_ROLES.DELETE(id).path,
                method: API_MASTER_DATA_PATHS.JOB_ROLES.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_result, _error, id) => [{ type: "JobRole" as const, id }],
        }),

        getAiTasks: builder.query<iAiTask[], void>({
            query: () => ({
                url: API_MASTER_DATA_PATHS.AI_TASKS.GET_ALL.path,
                method: API_MASTER_DATA_PATHS.AI_TASKS.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iAiTask[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["AiTask"],
        }),

        getAiTask: builder.query<iAiTask, string>({
            query: id => ({
                url: API_MASTER_DATA_PATHS.AI_TASKS.GET_ONE(id).path,
                method: API_MASTER_DATA_PATHS.AI_TASKS.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iAiTask>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "AiTask" as const, id }],
        }),

        createAiTask: builder.mutation<iAiTask, iCreateAiTaskRequest>({
            query: body => ({
                url: API_MASTER_DATA_PATHS.AI_TASKS.CREATE.path,
                method: API_MASTER_DATA_PATHS.AI_TASKS.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iAiTask>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["AiTask"],
        }),

        updateAiTask: builder.mutation<iAiTask, { id: string; changes: iUpdateAiTaskRequest }>({
            query: ({ id, changes }) => ({
                url: API_MASTER_DATA_PATHS.AI_TASKS.UPDATE(id).path,
                method: API_MASTER_DATA_PATHS.AI_TASKS.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iAiTask>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "AiTask" as const, id }],
        }),

        deleteAiTask: builder.mutation<void, string>({
            query: id => ({
                url: API_MASTER_DATA_PATHS.AI_TASKS.DELETE(id).path,
                method: API_MASTER_DATA_PATHS.AI_TASKS.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [{ type: "AiTask" as const, id }],
        }),

        getIndustries: builder.query<iIndustry[], void>({
            query: () => ({
                url: API_MASTER_DATA_PATHS.INDUSTRIES.GET_ALL.path,
                method: API_MASTER_DATA_PATHS.INDUSTRIES.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iIndustry[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["Industry"],
        }),

        getIndustry: builder.query<iIndustry, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRIES.GET_ONE(id).path,
                method: API_MASTER_DATA_PATHS.INDUSTRIES.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iIndustry>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "Industry" as const, id }],
        }),

        createIndustry: builder.mutation<iIndustry, iCreateIndustryRequest>({
            query: (body) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRIES.CREATE.path,
                method: API_MASTER_DATA_PATHS.INDUSTRIES.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iIndustry>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["Industry"],
        }),

        updateIndustry: builder.mutation<iIndustry, { id: string; changes: iUpdateIndustryRequest }>({
            query: ({ id, changes }) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRIES.UPDATE(id).path,
                method: API_MASTER_DATA_PATHS.INDUSTRIES.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iIndustry>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "Industry" as const, id }],
        }),

        deleteIndustry: builder.mutation<void, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRIES.DELETE(id).path,
                method: API_MASTER_DATA_PATHS.INDUSTRIES.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [{ type: "Industry" as const, id }],
        }),

        getPresignedS3Url: builder.mutation<
            ApiResponse<{ presignedUrl: string; filePath: string; publicUrl: string }>,
            { filename_frontend: string; extension?: string }
        >({
            query: ({ filename_frontend, extension }) => ({
                url: FILE_UPLOAD_PATH.GET_UPLOAD_URL.path,
                method: FILE_UPLOAD_PATH.GET_UPLOAD_URL.method,
                body: { filename_frontend, extension },
                skipToast: true,
            }),
        }),

        // Subscription chk and trial API

        // getEntitlements: builder.query<IEntitlementsData, void>({
        //     query: () => ({
        //         url: "/subscription/entitlements",
        //         method: "GET",
        //     }),
        //     transformResponse: (res: ApiResponse<IEntitlementsData>) => {
        //         if (!res.success) throw new Error(res.message);
        //         return res.data;
        //     },
        // }),

        startTrial: builder.mutation<TrialResponse, { successUrl: string; cancelUrl: string }>({
            query: (payload) => ({
                url: "/subscription/checkout/trial",
                method: "POST",
                body: payload,
            }),
            transformResponse: (res: ApiResponse<TrialResponse>) => {
                if (!res.success) throw new Error(res.message);
                return res.data; // এখন res.data এর মধ্যে started + checkoutUrl থাকবে
            },
        }),


    }),
});

export const {
    useGetJobCategoriesQuery,
    useGetJobCategoryQuery,
    useCreateJobCategoryMutation,
    useUpdateJobCategoryMutation,
    useDeleteJobCategoryMutation,

    useGetJobRolesQuery,
    useGetJobRoleQuery,
    useCreateJobRoleMutation,
    useUpdateJobRoleMutation,
    useDeleteJobRoleMutation,

    useGetAiTasksQuery,
    useGetAiTaskQuery,
    useCreateAiTaskMutation,
    useUpdateAiTaskMutation,
    useDeleteAiTaskMutation,

    useGetIndustriesQuery,
    useGetIndustryQuery,
    useCreateIndustryMutation,
    useUpdateIndustryMutation,
    useDeleteIndustryMutation,

    useGetPresignedS3UrlMutation,

    // useGetEntitlementsQuery,
    useStartTrialMutation
} = masterDataApi;
