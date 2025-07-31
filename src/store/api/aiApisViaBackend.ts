import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

interface evaluateLeadInput {
    prompt: string
}

interface evaluateLeadOutPut {
    prompt: string
}

export const aiApisViaBackend = apiSlice.injectEndpoints({
    endpoints: (builder) => ({

        // Create a new industry default
        evaluateLead: builder.mutation<
            evaluateLeadOutPut,
            evaluateLeadInput
        >({
            query: (body) => ({
                url: `/ai-api/lead-evaluation`,
                method: 'POST',
                body,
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

// Export the auto-generated hook for the "evaluateLead" mutation
export const {
    useEvaluateLeadMutation,
} = aiApisViaBackend;
