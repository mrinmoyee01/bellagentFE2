import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

interface evaluateLeadInput {
    prompt: string;
}

interface evaluateLeadInput {
    prompt: string;
}

export interface DocumentStatusData {
    status: string;
    processedPages: number;
    totalPages: number;
    lastUpdated: string;
}

interface ExtractedValues {
    fullname: string;
    email: string;
    phone: string;
    company: string;
    jobtitle: string;
    budget: string;
    region: string;
    companySize: string;
    lead_score: number;
}

export interface LeadData {
    qualification_status: string;
    confidence_score: number;
    summary: string[];
    extracted_values: ExtractedValues;
}

export interface evaluateLeadOutPut {
    status: string;
    lead_data: LeadData;
}

export const aiApisViaBackend = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Evaluate lead via AI backend
        evaluateLead: builder.mutation<evaluateLeadOutPut, evaluateLeadInput>({
            query: (body) => ({
                url: `/ai-api/lead-evaluation`,
                method: "POST",
                body,
                skipToast: true,
            }),
            transformResponse: (res: ApiResponse<evaluateLeadOutPut>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["AiApisViaBackend"],
        }),

        checkDocumentStatus: builder.query<DocumentStatusData, string>({
            query: (agentId) => ({
                url: `/ai-api/check-document-status?agent_id=${agentId}`,
                method: "GET",
                skipToast: true,
            }),
            transformResponse: (res: ApiResponse<DocumentStatusData>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_result, _error, agentId) => [{ type: "AiApisViaBackend" as const, id: `docStatus-${agentId}` }],
        }),
    }),
});

// Auto-generated hook for the evaluateLead mutation
export const {
    useEvaluateLeadMutation,
    useCheckDocumentStatusQuery, // <-- auto-generated hook
    useLazyCheckDocumentStatusQuery,
} = aiApisViaBackend;
