// import { aiApiSlice } from "@/store/slices/apiSlice";
import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

export interface ExtractCompaniesRequest {
    link?: string;
    // prompt?: string; // backend route ignores this; keep in type if used by callers, but we won't send it
    type: string;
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
    task_id: string;
    // company_list: LeadData[][];
}

export interface CompaniesLeadRequest {
    message_data: string;
    prompt?: string;
    selected_field: string[];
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

export const masterDataApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getGoogleSheetData: builder.mutation<ExtractCompaniesResponse, ExtractCompaniesRequest>({
            query: ({ link, type }) => ({
                url: "/ai-api/extract-companies",
                method: "POST",
                body: { link, type },
                skipToast: true,
            }),
            transformResponse: (res: ApiResponse<ExtractCompaniesResponse>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
        }),

        checkAnalyzeCompaniesLeadStatus: builder.query<any, string>({
            query: (id) => ({
                url: `/ai-api/extract-companies/status?task_id=${id}`,
                method: "GET",
                skipToast: true,
            }),
            transformResponse: (res: ApiResponse<any>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "AiApisViaBackend" as const, id: `extract-status-${id}` }],
        }),

        updatePrompt: builder.mutation<UpdatePromptResponse, UpdatePromptRequest>({
            query: (body) => ({
                url: "/ai-api/update-prompt",
                method: "POST",
                body,
                skipToast: true,
            }),
            transformResponse: (res: ApiResponse<UpdatePromptResponse>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
        }),
    }),
});

export const { useGetGoogleSheetDataMutation, useCheckAnalyzeCompaniesLeadStatusQuery, useUpdatePromptMutation } = masterDataApi;
