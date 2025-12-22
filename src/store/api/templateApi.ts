import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
import type { iTemplate, iCreateTemplateRequest, iUpdateTemplateRequest } from "@/types/templateTypes";
import { API_TEMPLATE_PATHS } from "@/configs/endpoints";

export interface iTemplateAgentUsage {
	id: string;
	name: string;
	description?: string;
	totalAgents: number;
	lastUsedAt: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface iTemplateMetricsItem {
	id: string;
	name: string;
	description?: string;
	metrics: Record<string, number>;
}

export interface QueryAgentUsage {
	order?: "ASC" | "DESC";
	onlyUsed?: boolean;
	page?: number;
	limit?: number;
	search?: string;
}

// ================= Agent Activity Types =================

export type AgentActivityMode = "pre_deploy" | "in_flight";
export type AgentActivityPeriod = "day" | "week" | "month";
export type AgentStatus = "Active" | "Inactive";

export interface iAgentActivityCTA {
	title: string;
	description: string;
	actionKey: string; // e.g. "go_to_create_agent"
}

// -------- Pre Deploy --------
export interface iAgentActivityPreDeployData {
	mode: "pre_deploy";
	cta: iAgentActivityCTA;
	overview: null;
}
// -------- Activity row --------
export interface iAgentActivityAgentRow {
	agentId: string;
	agentName: string;
	template: {
		templateId: string;
		templateName: string;
	};
	lastRunAt: string | null;
	status: AgentStatus;
}

export interface iAgentActivityRunsPoint {
	label: string; // "12/15"
	value: number;
}

export interface iAgentActivityRunsSeries {
	granularity: "day" | "week";
	points: iAgentActivityRunsPoint[];
}

// -------- In Flight (future ready) --------
export interface iAgentActivityInFlightData {
	mode: "in_flight";
	period: AgentActivityPeriod;
	range: {
		from: string; // ISO date
		to: string; // ISO date
	};
	agentTable: iAgentActivityAgentRow[];
	templateCards: unknown[];
	runsSeries: iAgentActivityRunsSeries;
}

// -------- Union --------
export type iAgentActivityData = iAgentActivityPreDeployData | iAgentActivityInFlightData;

// -------- API Wrapper --------
export interface iGetAgentActivityResponse {
	success: boolean;
	message: string;
	data: iAgentActivityData;
}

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
		updateTemplate: builder.mutation<iTemplate, { id: string; changes: iUpdateTemplateRequest }>({
			query: ({ id, changes }) => ({
				url: API_TEMPLATE_PATHS.UPDATE(id).path,
				method: API_TEMPLATE_PATHS.UPDATE(id).method,
				body: changes,
			}),
			transformResponse: (res: ApiResponse<iTemplate>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: (_result, _error, { id }) => [{ type: "Template" as const, id }],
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
			invalidatesTags: (_result, _error, id) => [{ type: "Template" as const, id }],
		}),

		getTemplateAgentUsage: builder.query<iTemplateAgentUsage[], QueryAgentUsage | void>({
			query: (params) => {
				const q = new URLSearchParams();
				if (params?.order) q.set("order", params.order);
				if (typeof params?.onlyUsed === "boolean") q.set("onlyUsed", String(params.onlyUsed));
				if (params?.page) q.set("page", String(params.page));
				if (params?.limit) q.set("limit", String(params.limit));
				if (params?.search) q.set("search", params.search);

				return {
					url: API_TEMPLATE_PATHS.AGENT_USAGE.path + (q.toString() ? `?${q.toString()}` : ""),
					method: API_TEMPLATE_PATHS.AGENT_USAGE.method,
				};
			},
			// backend response shape: { success, message, data: [...], meta: {...} }
			// we only need the array for this table
			transformResponse: (res: any) => {
				if (!res?.success) throw new Error(res?.message || "Failed to load agent-usage");
				return res.data as iTemplateAgentUsage[];
			},
			providesTags: ["Template"],
		}),

		getTemplateMetrics: builder.query<iTemplateMetricsItem[], void>({
			query: () => ({
				url: API_TEMPLATE_PATHS.METRICS.path,
				method: API_TEMPLATE_PATHS.METRICS.method,
			}),
			transformResponse: (res: ApiResponse<iTemplateMetricsItem[]>) => {
				if (!res.success) throw new Error(res.message);
				return res.data ?? [];
			},
			providesTags: ["Template"],
		}),

		getAgentActivity: builder.query<iAgentActivityData, { period?: "day" | "week" | "month" } | void>({
			query: (params) => {
				const q = new URLSearchParams();
				if (params?.period) q.set("period", params.period);

				return {
					url: API_TEMPLATE_PATHS.ACTIVITY.path + (q.toString() ? `?${q}` : ""),
					method: API_TEMPLATE_PATHS.ACTIVITY.method,
				};
			},
			transformResponse: (res: iGetAgentActivityResponse) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: ["Template"],
		}),
	}),
});

export const {
	useGetTemplatesQuery,
	useGetTemplateQuery,
	useCreateTemplateMutation,
	useUpdateTemplateMutation,
	useDeleteTemplateMutation,
	useGetTemplateAgentUsageQuery,
	useGetTemplateMetricsQuery,
	useGetAgentActivityQuery,
} = templateApi;
