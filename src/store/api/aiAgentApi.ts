import { API_AI_AGENT_PATHS, API_STATS_PATHS } from "@/configs/endpoints";
import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iAiAgent,
    iCreateAiAgentStepOneRequest,
    iUpdatePersonaRequest,
    iUpdateFinalStepRequest,
    iUpdateAiAgentRequest,
    iUpdateTemplateRequest,
    iFlowRun,
} from "@/types/aiAgentTypes";
import type { ApiResponse } from "@/types";

export type FlowRunTotalsPeriod = "hour" | "day" | "week";
export interface AgentFlowRunTotal {
    agentId: string;
    agentName: string;
    total: number;
}
export interface FlowRunTotalsResponse {
    items: AgentFlowRunTotal[];
    period?: FlowRunTotalsPeriod;
}

export const aiAgentApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAiAgents: builder.query<
            { data: iAiAgent[]; pagination: { total: number; page: number; limit: number; totalPages: number } },
            { page?: number; limit?: number; search?: string; sortBy?: string; sortOrder?: "ASC" | "DESC"; templateId?: string } // Modified: add sortBy & sortOrder types
        >({
            query: ({ page = 1, limit = 10, search, sortBy, sortOrder, templateId }) => {
                let url = `${API_AI_AGENT_PATHS.GET_ALL.path}?page=${page}&limit=${limit}`;
                if (search) url += `&search=${encodeURIComponent(search)}`;
                if (sortBy) url += `&sortBy=${encodeURIComponent(sortBy)}`; // Added
                if (sortOrder) url += `&sortOrder=${encodeURIComponent(sortOrder)}`; // Added
                if (templateId) url += `&templateId=${encodeURIComponent(templateId)}`; // Added
                return { url, method: API_AI_AGENT_PATHS.GET_ALL.method };
            },
            transformResponse: (res: ApiResponse<{ data: iAiAgent[]; pagination: any }>) => {
                if (!res.success) throw new Error(res.message);
                return {
                    data: res.data.data,
                    pagination: res.data.pagination,
                };
            },
            providesTags: ["AiAgent"],
        }),

        // 2️⃣ fetch one
        getAiAgent: builder.query<iAiAgent, string>({
            query: (id) => ({
                url: API_AI_AGENT_PATHS.GET_ONE(id).path,
                method: API_AI_AGENT_PATHS.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iAiAgent>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "AiAgent" as const, id }],
        }),

        createAiAgentStepOne: builder.mutation<iAiAgent, iCreateAiAgentStepOneRequest>({
            query: (body) => ({
                url: API_AI_AGENT_PATHS.CREATE_STEP_ONE.path,
                method: API_AI_AGENT_PATHS.CREATE_STEP_ONE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iAiAgent>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["AiAgent"],
        }),

        updateAiAgentPersona: builder.mutation<{ id: string; personaDescription: string }, { id: string; changes: iUpdatePersonaRequest }>({
            query: ({ changes }) => ({
                url: API_AI_AGENT_PATHS.SET_PERSONA.path,
                method: API_AI_AGENT_PATHS.SET_PERSONA.method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<{ id: string; personaDescription: string }>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "AiAgent" as const, id }],
        }),

        updateAiAgentTemplate: builder.mutation<{ id: string; templateId: string }, { id: string; changes: iUpdateTemplateRequest }>({
            query: ({ changes }) => ({
                url: API_AI_AGENT_PATHS.SET_TEMPLATE.path,
                method: API_AI_AGENT_PATHS.SET_TEMPLATE.method,
                body: changes,
                skipToast: true,
            }),
            transformResponse: (res: ApiResponse<{ id: string; templateId: string }>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "AiAgent" as const, id }],
        }),

        updateAiAgentFinal: builder.mutation<{ id: string; isPublish: boolean }, { id: string; changes: iUpdateFinalStepRequest }>({
            query: ({ id, changes }) => ({
                url: API_AI_AGENT_PATHS.UPDATE_FINAL(id).path,
                method: API_AI_AGENT_PATHS.UPDATE_FINAL(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<{ id: string; isPublish: boolean }>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "AiAgent" as const, id }],
        }),

        updateAiAgent: builder.mutation<iAiAgent, { id: string; changes: iUpdateAiAgentRequest }>({
            query: ({ id, changes }) => ({
                url: API_AI_AGENT_PATHS.UPDATE(id).path,
                method: API_AI_AGENT_PATHS.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iAiAgent>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "AiAgent" as const, id }],
        }),

        deleteAiAgent: builder.mutation<void, string>({
            query: (id) => ({
                url: API_AI_AGENT_PATHS.DELETE(id).path,
                method: API_AI_AGENT_PATHS.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [{ type: "AiAgent" as const, id }],
        }),

        publishAiAgent: builder.mutation<{ id: string; isPublished: boolean }, string>({
            query: (id) => ({
                url: API_AI_AGENT_PATHS.PUBLISH(id).path,
                method: API_AI_AGENT_PATHS.PUBLISH(id).method,
            }),
            transformResponse: (res: ApiResponse<{ id: string; isPublished: boolean }>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, id) => [{ type: "AiAgent" as const, id }],
        }),

        getLogAiAgent: builder.query<iFlowRun[], string>({
            query: (id) => ({
                url: API_AI_AGENT_PATHS.GET_LOG(id).path,
                method: API_AI_AGENT_PATHS.GET_LOG(id).method,
            }),
            transformResponse: (res: ApiResponse<iFlowRun[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "AiAgent" as const, id }],
        }),

        getAgentPublishCounts: builder.query<{ active: number; inactive: number; total: number }, void>({
            query: () => ({
                url: API_STATS_PATHS.AGENT_PUBLISH_COUNT.path,
                method: API_STATS_PATHS.AGENT_PUBLISH_COUNT.method,
            }),
            transformResponse: (res: ApiResponse<{ active: number; inactive: number; total: number }>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
        }),

        getWeeklyFlowRunCompare: builder.query<
            { thisWeek: number; lastWeek: number; delta: number; direction: "greater" | "lesser" | "equal" },
            void
        >({
            query: () => ({
                url: API_STATS_PATHS.FLOWRUN_WEEKLY_COMPARE.path,
                method: API_STATS_PATHS.FLOWRUN_WEEKLY_COMPARE.method,
            }),
            transformResponse: (
                res: ApiResponse<{ thisWeek: number; lastWeek: number; delta: number; direction: "greater" | "lesser" | "equal" }>
            ) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
        }),

        /** Flow-run totals (per agent) for a selected period */
        getAgentFlowRunTotals: builder.query<FlowRunTotalsResponse, { period: FlowRunTotalsPeriod }>({
            query: ({ period }) => ({
                url: `${API_STATS_PATHS.FLOW_RUN_TOTALS.path}?period=${period}`,
                method: API_STATS_PATHS.FLOW_RUN_TOTALS.method,
                skipToast: true,
            }),
            transformResponse: (res: ApiResponse<FlowRunTotalsResponse>) => {
                if (!res.success) throw new Error(res.message);
                // make sure we always return an items array
                const data = res.data ?? ({} as any);
                return { items: Array.isArray(data.items) ? data.items : [], period: data.period };
            },
            providesTags: (_res, _err, args) => [{ type: "AiAgent" as const, id: `totals-${args.period}` }],
        }),
    }),
});

export const {
    useGetAiAgentsQuery,
    useGetAiAgentQuery,
    useLazyGetAiAgentQuery,
    useCreateAiAgentStepOneMutation,
    useUpdateAiAgentPersonaMutation,
    useUpdateAiAgentTemplateMutation,
    useUpdateAiAgentFinalMutation,
    useUpdateAiAgentMutation,
    useDeleteAiAgentMutation,
    usePublishAiAgentMutation,
    useGetLogAiAgentQuery,
    useGetAgentPublishCountsQuery,
    useGetWeeklyFlowRunCompareQuery,
    useGetAgentFlowRunTotalsQuery,
} = aiAgentApi;
