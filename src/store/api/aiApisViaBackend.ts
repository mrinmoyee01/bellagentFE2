import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

interface evaluateLeadInput {
    prompt: string;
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
                method: 'POST',
                body,
                skipToast: true,
            }),
            transformResponse: (res: ApiResponse<evaluateLeadOutPut>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["AiApisViaBackend"],
        }),

        // Update an existing default by ID
        // updateIndustryDefault: builder.mutation<
        //     iIndustryDefault,
        //     { id: string; changes: iUpdateIndustryDefaultsRequest }
        // >({
        //     query: ({ id, changes }) => ({
        //         url: API_INDUSTRY_DEFAULTS_PATHS.UPDATE(id).path,
        //         method: API_INDUSTRY_DEFAULTS_PATHS.UPDATE(id).method,
        //         body: changes,
        //     }),
        //     transformResponse: (res: ApiResponse<iIndustryDefault>) => {
        //         if (!res.success) throw new Error(res.message);
        //         return res.data;
        //     },
        //     invalidatesTags: (_result, _error, { id }) => [
        //         { type: "IndustryDefaults" as const, id },
        //     ],
        // }),
    }),
    overrideExisting: false,
});

// Auto-generated hook for the evaluateLead mutation
export const {
    useEvaluateLeadMutation,
} = aiApisViaBackend;
