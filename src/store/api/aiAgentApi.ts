import { API_AI_AGENT_PATHS, API_STATS_PATHS } from "@/configs/endpoints";
import { apiSlice } from "@/store/slices/apiSlice";
import type {
	iAiAgent,
	iCreateAiAgentStepOneRequest,
	iUpdatePersonaRequest,
	iUpdateAiAgentRequest,
	iUpdateTemplateRequest,
	iFlowRun,
	iFlowRunsResponse,
} from "@/types/aiAgentTypes";
import type { ApiResponse } from "@/types";

export interface iCreateAgentQuestionnaireRequest {
	agentId: string;
	experienceLocation: string;
	userInteractionDescription: string;
	platformStack: string;
}

export type FlowRunPeriod = "hour" | "day" | "week";

export type AgentTotals = {
	id: string;
	name: string;
	isPublished?: boolean;
	total: number;
	breakdown?: Array<{ label: string; count: number }>; // optional segmented totals (if backend provides)
	statusCounts?: { [status: string]: number }; // optional (success/failed/processing etc.)
};
export interface FlowRunTotalsResponse {
	period: FlowRunPeriod;
	agents: AgentTotals[];
}

export const aiAgentApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getAiAgents: builder.query<
			{
				data: iAiAgent[];
				pagination: { total: number; page: number; limit: number; totalPages: number };
			},
			{
				page?: number;
				limit?: number;
				search?: string;
				sortBy?: string;
				sortOrder?: "ASC" | "DESC";
				templateId?: string;
				startDate?: string;
				endDate?: string;
			}
		>({
			query: ({ page = 1, limit = 10, search, sortBy, sortOrder, templateId, startDate, endDate }) => {
				let url = `${API_AI_AGENT_PATHS.GET_ALL.path}?page=${page}&limit=${limit}`;
				if (search) url += `&search=${encodeURIComponent(search)}`;
				if (sortBy) url += `&sortBy=${encodeURIComponent(sortBy)}`;
				if (sortOrder) url += `&sortOrder=${encodeURIComponent(sortOrder)}`;
				if (templateId) url += `&templateId=${encodeURIComponent(templateId)}`;
				if (startDate) url += `&startDate=${encodeURIComponent(startDate)}`;
				if (endDate) url += `&endDate=${encodeURIComponent(endDate)}`;
				return { url, method: API_AI_AGENT_PATHS.GET_ALL.method };
			},
			transformResponse: (res: ApiResponse<{ data: iAiAgent[]; pagination: any }>) => {
				if (!res.success) throw new Error(res.message);
				return {
					data: res.data.data,
					pagination: res.data.pagination,
				};
			},
			providesTags: (result) =>
				result?.data
					? [
							...result.data.map((agent) => ({ type: "AiAgent" as const, id: agent.id })),
							{ type: "AiAgent" as const, id: "LIST" }, // 👈 list-level tag
						]
					: [{ type: "AiAgent" as const, id: "LIST" }],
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
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<iAiAgent>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["AiAgent"],
		}),

		updateAiAgentPersona: builder.mutation<
			{ id: string; personaDescription: string },
			{ id: string; changes: iUpdatePersonaRequest }
		>({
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

		updateAiAgentTemplate: builder.mutation<
			{ id: string; templateId: string },
			{ id: string; changes: iUpdateTemplateRequest }
		>({
			query: ({ changes }) => ({
				url: API_AI_AGENT_PATHS.SET_TEMPLATE.path,
				method: API_AI_AGENT_PATHS.SET_TEMPLATE.method,
				body: changes,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<{ id: string; templateId: string }>) => {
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
			// invalidatesTags: (_res, _err, { id }) => [{ type: "AiAgent" as const, id }],
			invalidatesTags: (_res, _err, { id }) => [
				{ type: "AiAgent" as const, id },
				"AiAgent", // 👈 This line ensures list invalidation too
			],
		}),

		deleteAiAgent: builder.mutation<void, string>({
			query: (id) => ({
				url: API_AI_AGENT_PATHS.DELETE(id).path,
				method: API_AI_AGENT_PATHS.DELETE(id).method,
			}),
			transformResponse: (res: ApiResponse<null>) => {
				if (!res.success) throw new Error(res.message);
			},
			invalidatesTags: (_res, _err, id) => [{ type: "AiAgent" as const, id }, "AiAgent"],
		}),

		publishAiAgent: builder.mutation<{ id: string; isPublished: boolean }, string>({
			query: (id) => ({
				url: API_AI_AGENT_PATHS.PUBLISH(id).path,
				method: API_AI_AGENT_PATHS.PUBLISH(id).method,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<{ id: string; isPublished: boolean }>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: (_res, _err, id) => [{ type: "AiAgent" as const, id }],
		}),

		createAgentQuestionnaire: builder.mutation<void, iCreateAgentQuestionnaireRequest>({
			query: (body) => ({
				url: API_AI_AGENT_PATHS.AGENT_QUESTIONNAIRE.path,
				method: API_AI_AGENT_PATHS.AGENT_QUESTIONNAIRE.method,
				body,
			}),
			transformResponse: (res: ApiResponse<null>) => {
				if (!res.success) throw new Error(res.message);
			},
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

		getAgentRuns: builder.query<
			{
				data: iFlowRunsResponse;
				pagination?: { total: number; page: number; limit: number; totalPages: number } | null;
			},
			{
				id: string;
				startDate?: string;
				endDate?: string;
				tz?: string;
				sortOrder?: "DESC" | "ASC";
				page?: number;
				limit?: number;
			}
		>({
			query: ({ id, startDate, endDate, sortOrder, tz, page, limit }) => {
				const base = API_AI_AGENT_PATHS.GET_LOG(id);
				const sp = new URLSearchParams();
				if (startDate) sp.set("startDate", startDate);
				if (endDate) sp.set("endDate", endDate);
				if (sortOrder) sp.set("sortOrder", sortOrder);
				if (tz) sp.set("tz", tz);
				if (typeof page === "number") sp.set("page", String(page));
				if (typeof limit === "number") sp.set("limit", String(limit));
				const qs = sp.toString();
				return {
					url: qs ? `${base.path}?${qs}` : base.path,
					method: base.method,
				};
			},
			transformResponse: (res: ApiResponse<any>) => {
				if (!res.success) throw new Error(res.message);
				// Support both shapes: array-only or { data, pagination }
				const data = Array.isArray(res.data) ? res.data : (res.data ?? []);
				const pagination = Array.isArray(res.meta) ? null : (res?.meta?.pagination ?? null);
				return { data, pagination } as { data: iFlowRunsResponse; pagination: any };
			},
			providesTags: (_res, _err, args) => [{ type: "AiAgent" as const, id: args.id }],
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
			{
				thisWeek: number;
				lastWeek: number;
				delta: number;
				direction: "greater" | "lesser" | "equal";
			},
			void
		>({
			query: () => ({
				url: API_STATS_PATHS.FLOWRUN_WEEKLY_COMPARE.path,
				method: API_STATS_PATHS.FLOWRUN_WEEKLY_COMPARE.method,
			}),
			transformResponse: (
				res: ApiResponse<{
					thisWeek: number;
					lastWeek: number;
					delta: number;
					direction: "greater" | "lesser" | "equal";
				}>
			) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		getAgentFlowRunTotals: builder.query<FlowRunTotalsResponse, { period?: FlowRunPeriod }>({
			query: ({ period = "week" } = {}) => {
				const url = new URL("/template-engine/agents/stats/flow-runs/totals", window.location.origin);
				url.searchParams.set("period", period);
				return { url: url.pathname + url.search, method: "GET" };
			},
			transformResponse: (res: any) => {
				// keep it flexible and just pass through known fields
				// expected minimal: { success: true, data: { period, agents: [...] } }
				const data = res?.data ?? res;
				return {
					period: (data?.period ?? "week") as FlowRunPeriod,
					agents: Array.isArray(data?.agents) ? data.agents : [],
				} as FlowRunTotalsResponse;
			},
			providesTags: ["AiAgent"],
		}),

		softDeleteAgents: builder.mutation<{ success: boolean; message: string }, { ids: string[] }>({
			query: (body) => ({
				url: API_AI_AGENT_PATHS.SOFT_DELETE_BULK.path,
				method: API_AI_AGENT_PATHS.SOFT_DELETE_BULK.method,
				body,
			}),
			transformResponse: (res: ApiResponse<{ success: boolean; message: string } | null>) => {
				if (!res.success) throw new Error(res.message);
				return { success: true, message: res.message };
			},
			invalidatesTags: ["AiAgent"],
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
	useUpdateAiAgentMutation,
	useDeleteAiAgentMutation,
	usePublishAiAgentMutation,
	useGetLogAiAgentQuery,
	useGetAgentRunsQuery,
	useLazyGetAgentRunsQuery,
	useGetAgentPublishCountsQuery,
	useGetWeeklyFlowRunCompareQuery,
	useGetAgentFlowRunTotalsQuery,
	useSoftDeleteAgentsMutation,
	useCreateAgentQuestionnaireMutation,
} = aiAgentApi;
