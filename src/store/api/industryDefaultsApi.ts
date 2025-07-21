import { API_INDUSTRY_DEFAULTS_PATHS } from "@/configs/endpoints";
import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
// TODO: import real types from your masterDataTypes file
import type {
    iIndustryDefault,
    iCreateIndustryDefaultsRequest,
    iUpdateIndustryDefaultsRequest,
} from "@/types/masterDataTypes";

export const industryDefaultsApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Fetch all industry defaults
        getIndustryDefaults: builder.query<iIndustryDefault[], void>({
            query: () => ({
                url: API_INDUSTRY_DEFAULTS_PATHS.GET_ALL.path,
                method: API_INDUSTRY_DEFAULTS_PATHS.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iIndustryDefault[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["IndustryDefaults"],
        }),

        // Fetch single default by ID
        getIndustryDefault: builder.query<iIndustryDefault, string>({
            query: (id) => ({
                url: API_INDUSTRY_DEFAULTS_PATHS.GET_ONE(id).path,
                method: API_INDUSTRY_DEFAULTS_PATHS.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iIndustryDefault>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_result, _error, id) => [
                { type: "IndustryDefaults" as const, id },
            ],
        }),

        // Fetch defaults by industryId
        getIndustryDefaultsByIndustry: builder.query<
            iIndustryDefault,
            string
        >({
            query: (industryId) => ({
                url: API_INDUSTRY_DEFAULTS_PATHS.BY_INDUSTRY(industryId).path,
                method: API_INDUSTRY_DEFAULTS_PATHS.BY_INDUSTRY(industryId).method,
            }),
            transformResponse: (res: ApiResponse<iIndustryDefault>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_result, _error, industryId) => [
                { type: "IndustryDefaults" as const, id: industryId },
            ],
        }),

        // Create a new industry default
        createIndustryDefault: builder.mutation<
            iIndustryDefault,
            iCreateIndustryDefaultsRequest
        >({
            query: (body) => ({
                url: API_INDUSTRY_DEFAULTS_PATHS.CREATE.path,
                method: API_INDUSTRY_DEFAULTS_PATHS.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iIndustryDefault>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["IndustryDefaults"],
        }),

        // Update an existing default by ID
        updateIndustryDefault: builder.mutation<
            iIndustryDefault,
            { id: string; changes: iUpdateIndustryDefaultsRequest }
        >({
            query: ({ id, changes }) => ({
                url: API_INDUSTRY_DEFAULTS_PATHS.UPDATE(id).path,
                method: API_INDUSTRY_DEFAULTS_PATHS.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iIndustryDefault>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_result, _error, { id }) => [
                { type: "IndustryDefaults" as const, id },
            ],
        }),

        // Delete a default by ID
        deleteIndustryDefault: builder.mutation<void, string>({
            query: (id) => ({
                url: API_INDUSTRY_DEFAULTS_PATHS.DELETE(id).path,
                method: API_INDUSTRY_DEFAULTS_PATHS.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_result, _error, id) => [
                { type: "IndustryDefaults" as const, id },
            ],
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetIndustryDefaultsQuery,
    useGetIndustryDefaultQuery,
    useGetIndustryDefaultsByIndustryQuery,
    useCreateIndustryDefaultMutation,
    useUpdateIndustryDefaultMutation,
    useDeleteIndustryDefaultMutation,
} = industryDefaultsApi;
