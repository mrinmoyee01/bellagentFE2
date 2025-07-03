import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
import { API_MASTER_DATA_PATHS } from "@/configs/endpoints";
import type {
  iTemplateQuestion,
  iCreateTemplateQuestionRequest,
  iUpdateTemplateQuestionRequest,
} from "@/types/templateQuestionTypes";

export const templateQuestionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    /** 1️⃣ Fetch all template‐questions */
    getTemplateQuestions: builder.query<iTemplateQuestion[], void>({
      query: () => ({
        url: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.GET_ALL.path,
        method: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.GET_ALL.method,
      }),
      transformResponse: (res: ApiResponse<iTemplateQuestion[]>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map((q) => ({
                type: "TemplateQuestion" as const,
                id: q.id,
              })),
              { type: "TemplateQuestion", id: "LIST" },
            ]
          : [{ type: "TemplateQuestion", id: "LIST" }],
    }),

    /** 2️⃣ Fetch one by ID */
    getTemplateQuestion: builder.query<iTemplateQuestion, string>({
      query: (id) => ({
        url: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.GET_ONE(id).path,
        method: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.GET_ONE(id).method,
      }),
      transformResponse: (res: ApiResponse<iTemplateQuestion>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      providesTags: (_res, _err, id) => [
        { type: "TemplateQuestion" as const, id },
      ],
    }),

    /** 3️⃣ Create */
    createTemplateQuestion: builder.mutation<
      iTemplateQuestion,
      iCreateTemplateQuestionRequest
    >({
      query: (body) => ({
        url: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.CREATE.path,
        method: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.CREATE.method,
        body,
        skipToast: true
      }),
      transformResponse: (res: ApiResponse<iTemplateQuestion>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      invalidatesTags: [{ type: "TemplateQuestion", id: "LIST" }],
    }),

    /** 4️⃣ Update */
    updateTemplateQuestion: builder.mutation<
      iTemplateQuestion,
      { id: string; changes: iUpdateTemplateQuestionRequest }
    >({
      query: ({ id, changes }) => ({
        url: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.UPDATE(id).path,
        method: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.UPDATE(id).method,
        body: changes,
      }),
      transformResponse: (res: ApiResponse<iTemplateQuestion>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      invalidatesTags: (_res, _err, { id }) => [
        { type: "TemplateQuestion" as const, id },
        { type: "TemplateQuestion", id: "LIST" },
      ],
    }),

    /** 5️⃣ Delete */
    deleteTemplateQuestion: builder.mutation<void, string>({
      query: (id) => ({
        url: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.DELETE(id).path,
        method: API_MASTER_DATA_PATHS.TEMPLATE_QUESTIONS.DELETE(id).method,
      }),
      transformResponse: (res: ApiResponse<null>) => {
        if (!res.success) throw new Error(res.message);
      },
      invalidatesTags: (_res, _err, id) => [
        { type: "TemplateQuestion" as const, id },
        { type: "TemplateQuestion", id: "LIST" },
      ],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetTemplateQuestionsQuery,
  useGetTemplateQuestionQuery,
  useCreateTemplateQuestionMutation,
  useUpdateTemplateQuestionMutation,
  useDeleteTemplateQuestionMutation,
} = templateQuestionApi;
