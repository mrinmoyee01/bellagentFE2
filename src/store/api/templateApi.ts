import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
import type {
  iTemplate,
  iCreateTemplateRequest,
  iUpdateTemplateRequest,
} from "@/types/templateTypes";
import { API_TEMPLATE_PATHS } from "@/configs/endpoints";

export const templateApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Fetch all templates
    getTemplates: builder.query<iTemplate[], void>({
      query: () => ({
        url: API_TEMPLATE_PATHS.GET_ALL.path,
        method: API_TEMPLATE_PATHS.GET_ALL.method,
      }),
      transformResponse: (res: ApiResponse<iTemplate[]>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      providesTags: ["Template"],
    }),

    // Fetch single template by ID
    getTemplate: builder.query<iTemplate, string>({
      query: (id) => ({
        url: API_TEMPLATE_PATHS.GET_ONE(id).path,
        method: API_TEMPLATE_PATHS.GET_ONE(id).method,
      }),
      transformResponse: (res: ApiResponse<iTemplate>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      providesTags: (_result, _error, id) => [{ type: "Template" as const, id }],
    }),

    // Create a new template
    createTemplate: builder.mutation<iTemplate, iCreateTemplateRequest>({
      query: (body) => ({
        url: API_TEMPLATE_PATHS.CREATE.path,
        method: API_TEMPLATE_PATHS.CREATE.method,
        body,
      }),
      transformResponse: (res: ApiResponse<iTemplate>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      invalidatesTags: ["Template"],
    }),

    // Update an existing template
    updateTemplate: builder.mutation<
      iTemplate,
      { id: string; changes: iUpdateTemplateRequest }
    >({
      query: ({ id, changes }) => ({
        url: API_TEMPLATE_PATHS.UPDATE(id).path,
        method: API_TEMPLATE_PATHS.UPDATE(id).method,
        body: changes,
      }),
      transformResponse: (res: ApiResponse<iTemplate>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Template" as const, id },
      ],
    }),

    // Delete a template
    deleteTemplate: builder.mutation<void, string>({
      query: (id) => ({
        url: API_TEMPLATE_PATHS.DELETE(id).path,
        method: API_TEMPLATE_PATHS.DELETE(id).method,
      }),
      transformResponse: (res: ApiResponse<null>) => {
        if (!res.success) throw new Error(res.message);
      },
      invalidatesTags: (_result, _error, id) => [
        { type: "Template" as const, id },
      ],
    }),
  }),
});

export const {
  useGetTemplatesQuery,
  useGetTemplateQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useDeleteTemplateMutation,
} = templateApi;
