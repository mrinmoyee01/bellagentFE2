import { aiApiSlice } from "@/store/slices/apiSlice";

export interface ExtractCompaniesRequest {
    link?: string;
    prompt?: string;
    type: string;
}

export interface ExtractKnowledgeBaseRequest {
    link?: string;
    prompt?: string;
}

export interface Company {
    company_name: string;
    link: string;
}

export interface LeadData {
    key: string;
    value: string;
    label: string;
}

export interface ExtractCompaniesResponse {
    task_id: string
    // company_list: LeadData[][];
}

export interface ExtractKnowledgeBaseResponse {
    task_id: string
}

export interface CompaniesLeadRequest {
    message_data: string;
    prompt?: string;
    selected_field: string[]
}

export interface CompaniesLeadResponse {
    status: "success" | "error";
    enriched_companies: any[];
}

export interface UpdatePromptRequest {
    oldPrompt: string;
    userInstruction: string;
}
export interface UpdatePromptResponse {
    newPrompt: string;
}

export const masterDataApi = aiApiSlice.injectEndpoints({
    endpoints: (builder) => ({

        getGoogleSheetData: builder.mutation<
            ExtractCompaniesResponse,
            ExtractCompaniesRequest
        >({
            query: ({ link, prompt, type }) => {

                const formData = new FormData();
                if (link) formData.append("link", link);
                if (prompt) formData.append("prompt", prompt);
                if (type) formData.append("type", type);

                return {
                    url: "/extract-companies",
                    method: "POST",
                    body: formData,
                    // skipToast: true,
                }
            },
        }),

            // 🔹 New alias for this page
    uploadKnowledgeBaseData: builder.mutation<ExtractKnowledgeBaseResponse, ExtractKnowledgeBaseRequest>({
      query: ({ link, prompt }) => {
        const formData = new FormData();
        if (link) formData.append("link", link);
        if (prompt) formData.append("prompt", prompt);

        return {
          url: "/extract-knowledge-base",
          method: "POST",
          body: formData,
        };
      },
    }),

        analyzeCompaniesLead: builder.mutation<
            CompaniesLeadResponse,
            CompaniesLeadRequest
        >({
            query: (body) => ({ url: "/multiple-companies-lead", method: "POST", body, }),
        }),


        checkAnalyzeCompaniesLeadStatus: builder.query<any, string>({
            query: (id) => ({ url: `/extract-companies/status/${id}`, method: "GET", }),
        }),

        updatePrompt: builder.mutation<UpdatePromptResponse, UpdatePromptRequest>({
            query: (body) => ({ url: '/update-prompt', method: 'POST', body, }),
        }),

    }),
});

export const {
    useGetGoogleSheetDataMutation,
    useUploadKnowledgeBaseDataMutation,
    useAnalyzeCompaniesLeadMutation,
    useCheckAnalyzeCompaniesLeadStatusQuery,
    useUpdatePromptMutation,
} = masterDataApi;
