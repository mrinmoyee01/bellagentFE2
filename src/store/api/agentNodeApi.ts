import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
import { API_AGENT_NODE_PATHS } from "@/configs/endpoints";
import type {
	iAgentNode,
	iCreateAgentNodeRequest,
	iEnrichedCompany,
	iFlowNodeRunData,
	iFlowNodeRunResponse,
	iUpdateAgentNodeRequest,
} from "@/types/agentNodeTypes";

export const agentNodeApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		// 1️⃣ Fetch all agent nodes
		getAgentNodes: builder.query<iAgentNode[], void>({
			query: () => ({
				url: API_AGENT_NODE_PATHS.GET_ALL.path,
				method: API_AGENT_NODE_PATHS.GET_ALL.method,
			}),
			transformResponse: (res: ApiResponse<iAgentNode[]>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: ["AgentNode"],
		}),

		// 2️⃣ Fetch a single agent node by ID
		getAgentNode: builder.query<iAgentNode, string>({
			query: (id) => ({
				url: API_AGENT_NODE_PATHS.GET_ONE(id).path,
				method: API_AGENT_NODE_PATHS.GET_ONE(id).method,
			}),
			transformResponse: (res: ApiResponse<iAgentNode>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: (_res, _err, id) => [{ type: "AgentNode" as const, id }],
		}),

		// 3️⃣ Create agent node
		createAgentNode: builder.mutation<iAgentNode, iCreateAgentNodeRequest & { skipErrToast?: boolean }>({
			query: ({ skipErrToast, ...body }) => ({
				url: API_AGENT_NODE_PATHS.CREATE.path,
				method: API_AGENT_NODE_PATHS.CREATE.method,
				body,
				skipSuccessToast: true,
				skipErrToast,
			}),
			transformResponse: (res: ApiResponse<iAgentNode>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["AgentNode"],
		}),

		// 4️⃣ Update agent node
		updateAgentNode: builder.mutation<
			iAgentNode,
			{ id: string; changes: iUpdateAgentNodeRequest; skipErrToast?: boolean }
		>({
			query: ({ id, changes, skipErrToast }) => ({
				url: API_AGENT_NODE_PATHS.UPDATE(id).path,
				method: API_AGENT_NODE_PATHS.UPDATE(id).method,
				body: changes,
				skipSuccessToast: true,
				skipErrToast,
			}),
			transformResponse: (res: ApiResponse<iAgentNode>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: (_res, _err, { id }) => [{ type: "AgentNode" as const, id }],
		}),

		// 5️⃣ Delete agent node
		deleteAgentNode: builder.mutation<void, string>({
			query: (id) => ({
				url: API_AGENT_NODE_PATHS.DELETE(id).path,
				method: API_AGENT_NODE_PATHS.DELETE(id).method,
			}),
			transformResponse: (res: ApiResponse<null>) => {
				if (!res.success) throw new Error(res.message);
			},
			invalidatesTags: (_res, _err, id) => [{ type: "AgentNode" as const, id }],
		}),

		getEnrichedCompaniesForAgent: builder.query<iEnrichedCompany[], string>({
			query: (agentId) => ({
				url: API_AGENT_NODE_PATHS.GET_ENRICHED_COMPANIES(agentId).path,
				method: API_AGENT_NODE_PATHS.GET_ENRICHED_COMPANIES(agentId).method,
			}),
			transformResponse: (res: ApiResponse<iEnrichedCompany[]>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: (_res, _err, agentId) => [{ type: "AgentNode" as const, id: agentId }],
		}),

		deleteKnowledgeBaseFile: builder.mutation<Record<string, unknown>, { publicUrl: string; nodeId: string }>({
			query: ({ nodeId, publicUrl }) => ({
				url: `template-engine/agent-nodes/${nodeId}/files`,
				method: "delete",
				body: { publicUrl },
			}),
		}),

		// 6️⃣ Fetch CRM‐sync nodes for a given agent
		getCrmSyncNodesByAgent: builder.query<iAgentNode[], string>({
			query: (agentId) => ({
				url: API_AGENT_NODE_PATHS.GET_CRM_SYNC_NODES_BY_AGENT(agentId).path,
				method: API_AGENT_NODE_PATHS.GET_CRM_SYNC_NODES_BY_AGENT(agentId).method,
			}),
			transformResponse: (res: ApiResponse<iAgentNode[]>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: (_res, _err, agentId) => [{ type: "AgentNode" as const, id: agentId }],
		}),

		// 7️⃣ Fetch enriched companies for a specific CRM‐sync agent‐node
		getEnrichedCompaniesForAgentNode: builder.query<iEnrichedCompany[], string>({
			query: (agentNodeId) => ({
				url: API_AGENT_NODE_PATHS.GET_ENRICHED_COMPANIES(agentNodeId).path,
				method: API_AGENT_NODE_PATHS.GET_ENRICHED_COMPANIES(agentNodeId).method,
			}),
			transformResponse: (res: ApiResponse<iEnrichedCompany[]>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: (_res, _err, agentNodeId) => [{ type: "AgentNode" as const, id: agentNodeId }],
		}),

		checkFlowNodeRunStatus: builder.query<iFlowNodeRunResponse, string>({
			query: (nodeRunId) => ({
				url: API_AGENT_NODE_PATHS.CHECK_NODE_RUN_STATUS(nodeRunId).path,
				method: API_AGENT_NODE_PATHS.CHECK_NODE_RUN_STATUS(nodeRunId).method,
			}),
			// Enable polling
			keepUnusedDataFor: 0, // Don't cache the data
			providesTags: (_res, _err, nodeRunId) => [{ type: "AgentNode" as const, id: nodeRunId }],
		}),

		getAllNodesForAgent: builder.query<iAgentNode[], string>({
			query: (agentId) => ({
				url: API_AGENT_NODE_PATHS.GET_NODES_BY_AGENT(agentId).path,
				method: API_AGENT_NODE_PATHS.GET_NODES_BY_AGENT(agentId).method,
			}),
			transformResponse: (res: ApiResponse<iAgentNode[]>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: (_res, _err, agentId) => [{ type: "AgentNode" as const, id: agentId }],
		}),

		getFlowNodeRun: builder.query<iFlowNodeRunData, string>({
			query: (id) => ({
				url: API_AGENT_NODE_PATHS.CHECK_NODE_RUN_STATUS(id).path,
				method: API_AGENT_NODE_PATHS.CHECK_NODE_RUN_STATUS(id).method,
			}),
			transformResponse: (res: ApiResponse<iFlowNodeRunData>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: (_res, _err, id) => [{ type: "FlowNodeRun" as const, id }],
		}),

		// Accept either a string flowRunId (backward compatible) or an object with filters/pagination
		getFlowNodeRunsByFlowRun: builder.query<
			{
				data: iFlowNodeRunData[];
				pagination?: { total: number; page: number; limit: number; totalPages: number } | null;
			},
			| string
			| {
					flowRunId: string;
					startDate?: string;
					endDate?: string;
					tz?: string;
					sortOrder?: "DESC" | "ASC";
					page?: number;
					limit?: number;
			  }
		>({
			query: (arg) => {
				const flowRunId = typeof arg === "string" ? arg : arg.flowRunId;
				const base = API_AGENT_NODE_PATHS.GET_BY_FLOW_RUN(flowRunId);

				// Build optional query params if object provided
				const sp = new URLSearchParams();
				if (typeof arg !== "string") {
					const { startDate, endDate, tz, sortOrder, page, limit } = arg;
					if (startDate) sp.set("startDate", startDate);
					if (endDate) sp.set("endDate", endDate);
					if (tz) sp.set("tz", tz);
					if (sortOrder) sp.set("sortOrder", sortOrder);
					if (page) sp.set("page", String(page));
					if (limit) sp.set("limit", String(limit));
				}

				const qs = sp.toString();
				return {
					url: qs ? `${base.path}?${qs}` : base.path,
					method: base.method,
				};
			},
			transformResponse: (res: ApiResponse<any>) => {
				if (!res.success) throw new Error(res.message);
				console.log(res.data, "==res.data");
				// Support both shapes: array-only or { data, pagination }
				const data = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
				const pagination = Array.isArray(res.meta) ? null : (res?.meta?.pagination ?? null);
				return { data, pagination } as { data: iFlowNodeRunData[]; pagination: any };
			},
			providesTags: (_res, _err, arg) => [
				{ type: "FlowNodeRun" as const, id: typeof arg === "string" ? arg : arg.flowRunId },
			],
		}),

		downloadProfilePilotResults: builder.mutation<any, string>({
			query: (agentId) => ({
				url: `/template-engine/agent-nodes/agent/${agentId}/view-results`,
				method: "GET",
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<any>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),
	}),
});

export const {
	useGetAgentNodesQuery,
	useGetAgentNodeQuery,
	useCreateAgentNodeMutation,
	useUpdateAgentNodeMutation,
	useDeleteAgentNodeMutation,
	useGetEnrichedCompaniesForAgentQuery,

	useGetCrmSyncNodesByAgentQuery,
	useGetEnrichedCompaniesForAgentNodeQuery,

	useCheckFlowNodeRunStatusQuery,
	useGetAllNodesForAgentQuery,
	useLazyGetAllNodesForAgentQuery,
	useGetFlowNodeRunQuery,
	useGetFlowNodeRunsByFlowRunQuery,
	useDownloadProfilePilotResultsMutation,
	useDeleteKnowledgeBaseFileMutation,
} = agentNodeApi;
