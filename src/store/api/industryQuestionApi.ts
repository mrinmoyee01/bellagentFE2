import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
import { API_MASTER_DATA_PATHS } from "@/configs/endpoints";
import type { iIndustryQuestion, iCreateIndustryQuestionRequest, iUpdateIndustryQuestionRequest } from "@/types/industryQuestionTypes";

export const industryQuestionApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getIndustryQuestions: builder.query<iIndustryQuestion[], void>({
            query: () => ({
                url: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.GET_ALL.path,
                method: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iIndustryQuestion[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.map((q) => ({ type: "IndustryQuestion" as const, id: q.id })),
                        { type: "IndustryQuestion", id: "LIST" },
                    ]
                    : [{ type: "IndustryQuestion", id: "LIST" }],
        }),

        getIndustryQuestion: builder.query<iIndustryQuestion, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.GET_ONE(id).path,
                method: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iIndustryQuestion>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "IndustryQuestion" as const, id }],
        }),

        getIndustryQuestionsByIndustryId: builder.query<iIndustryQuestion[], string>({
            query: (industryId) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.BY_INDUSTRY(industryId).path,
                method: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.BY_INDUSTRY(industryId).method,
            }),
            transformResponse: (res: ApiResponse<iIndustryQuestion[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, industryId) => [{ type: "IndustryQuestion" as const, id: `BY_INDUSTRY_${industryId}` }],
        }),

        createIndustryQuestion: builder.mutation<iIndustryQuestion, iCreateIndustryQuestionRequest>({
            query: (body) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.CREATE.path,
                method: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iIndustryQuestion>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: [{ type: "IndustryQuestion", id: "LIST" }],
        }),

        updateIndustryQuestion: builder.mutation<iIndustryQuestion, { id: string; changes: iUpdateIndustryQuestionRequest }>({
            query: ({ id, changes }) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.UPDATE(id).path,
                method: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iIndustryQuestion>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [
                { type: "IndustryQuestion" as const, id },
                { type: "IndustryQuestion", id: "LIST" },
            ],
        }),

        deleteIndustryQuestion: builder.mutation<void, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.DELETE(id).path,
                method: API_MASTER_DATA_PATHS.INDUSTRY_QUESTIONS.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [
                { type: "IndustryQuestion" as const, id },
                { type: "IndustryQuestion", id: "LIST" },
            ],
        }),
    }),
});

export const {
    useGetIndustryQuestionsQuery,
    useGetIndustryQuestionQuery,
    useGetIndustryQuestionsByIndustryIdQuery,
    useCreateIndustryQuestionMutation,
    useUpdateIndustryQuestionMutation,
    useDeleteIndustryQuestionMutation,
} = industryQuestionApi;
