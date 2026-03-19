import { API_AI_API_PATHS } from "@/configs/endpoints";
import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

interface evaluateLeadInput {
	prompt: string;
}

export interface ConversationFlowTurn {
	system_msg?: string; // assistant message of that turn
	user_msg?: string; // user message of that turn
}
export interface ConversationFlowRequest {
	converstation: ConversationFlowTurn[];
	agent_id: string;
	flow_nodes_catalog: string;
}
export interface ConversationFlowResponse {
	msg: string;
	msg_2?: string;
	sub_industries?: string[];
	sub_industries_conversation_index?: number | null;
	continue_chat?: 0 | 1;
	chat_end?: 0 | 1;
	final_result?: any;
	updated_converstation?: ConversationFlowTurn[];
	updated_conversation?: ConversationFlowTurn[];
	messages?: ConversationFlowTurn[];
	flowRunId?: string;
}

export interface DocumentStatusData {
	status: string;
	progress?: number;
	total_documents?: number;
	completed?: number;
	failed?: number;
	lastUpdated?: string;
	error?: string;
	message?: string;
}

export interface LeadData {
	key: string;
	value: string | number | string[];
	label: string;
	field_type: string;
}

export interface evaluateLeadOutPut {
	status: string;
	lead_data: LeadData[];
}

export interface ProcessAgentDocumentsRequest {
	agentId: string;
	documents: string[];
}

export interface ProcessAgentDocumentsResponse {
	status: string;
	message?: string;
	documents_count?: number;
	agent_id?: string;
}

export type KnowledgeFlowMessage = {
	system_msg?: string;
	user_msg?: string;
};

export type KnowledgeFlowRequest = {
	agent_id: string;
	flow_nodes_catalog: string;
	industry: string;
	sub_industry: string;
	messages: KnowledgeFlowMessage[];
	fallback_questions?: { id: number; label: string; question: string }[];
};

export type IcpData = {
	customer_profiles: string[];
	buyer_intent_signals: string[];
	key_buyer_roles: string[];
	key_influencers: string[];
	core_problems: string[];
	must_have_criteria: string[];
	red_flags: string[];
};

export type GenerateCustomerIcpRequest = {
	agent_id: string;
	flow_nodes_catalog: string;
	industry: string;
	sub_industry: string;
	action_type: "generate" | "save";
	final_icp_data?: IcpData;
};

export type profilePilotGenerateCustomerIcpRequest = {
	agentId: string;
	nodeCatalogKey: string;
	nodeOrder: number;
	isActive: boolean;
	config: {
		flowRunId: string;
		industry?: string;
		sub_industry: string;
		action_type: "generate" | "save";
		final_icp_data?: IcpData;
	};
};

export type GenerateCustomerIcpResponse = {
	saved?: {
		industry: string;
		sub_industry: string;
		action_type: "generate" | "save";
		final_icp_data?: IcpData;
	};
	ai_output?: {
		msg?: string;
		icp_data?: IcpData;
		continue_chat?: 0 | 1;
	};
};

export type GenerateProfilePilotCustomerIcpResponse = {
	saved?: {
		industry: string;
		sub_industry: string;
		action_type: "generate" | "save";
		final_icp_data?: IcpData;
	};
	aiResponse?: {
		msg?: string;
		icp_data?: IcpData;
		continue_chat?: 0 | 1;
	};
};

export type QualificationsFlowRequest = {
	agent_id: string;
	flow_nodes_catalog: string;
	industry: string;
	sub_industry: string;
	factors: any[];
	strong_qualified_lead: any[];
	poor_fit_lead: any[];
	index: number;
	user_response: number;
	icp_data?: IcpData;
};

export type ScroesFlowRequest = {
	agentId: string;
	nodeCatalogKey: string;
	nodeOrder: number;
	isActive: boolean;
	config: {
		flowRunId: string;
		industry: string;
		sub_industry: string;
		factors: any[];
		strong_qualified_lead: any[];
		poor_fit_lead: any[];
		index: number;
		user_response: number;
	};
};

export interface ProfilePilotIndustryFlowRequest {
	agentId: string;
	// nodeCatalogId: string;
	nodeCatalogKey: string;
	nodeOrder: number;
	isActive: boolean;
	config: {
		flowRunId: string;
		messages: ConversationFlowTurn[];
	};
}

export type UpsertWebsiteRequest = {
	agent_id: string;
	url: string;
};

export type ScrapeStatusResponse = {
	agent_id: string;
	processes: {
		[url: string]: {
			percentage: number;
			phase: string;
			message: string;
		};
	};
};

export const aiApisViaBackend = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		// Evaluate lead via AI backend
		evaluateLead: builder.mutation<evaluateLeadOutPut, evaluateLeadInput>({
			query: (body) => ({
				url: `/ai-api/lead-evaluation`,
				method: "POST",
				body,
				skipSuccessToast: true,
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
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<DocumentStatusData>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: (_result, _error, agentId) => [
				{ type: "AiApisViaBackend" as const, id: `docStatus-${agentId}` },
			],
		}),

		processAgentDocuments: builder.mutation<
			ApiResponse<ProcessAgentDocumentsResponse>,
			ProcessAgentDocumentsRequest
		>({
			query: (body) => ({
				url: "/ai-api/process-agent-documents",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<ProcessAgentDocumentsResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res;
			},
		}),

		generateCustomerIcp: builder.mutation<GenerateCustomerIcpResponse, GenerateCustomerIcpRequest>({
			query: (body) => ({
				url: "/ai-api/generate-customer-icp",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<GenerateCustomerIcpResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		conversationFlow: builder.mutation<ApiResponse<ConversationFlowResponse>, ConversationFlowRequest>({
			query: (body) => ({
				url: API_AI_API_PATHS.CONVERSATION_FLOW.path,
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		understandFlow: builder.mutation<ApiResponse<ConversationFlowResponse>, ConversationFlowRequest>({
			query: (body) => ({
				url: `/ai-api/understand-flow`,
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		qualifiersFlow: builder.mutation<ApiResponse<ConversationFlowResponse>, ConversationFlowRequest>({
			query: (body) => ({
				url: `/ai-api/qualifiers-flow`,
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		industryFlow: builder.mutation<ApiResponse<ConversationFlowResponse>, ConversationFlowRequest>({
			query: (body) => ({
				url: `/ai-api/industry-flow`,
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		industryFlowReset: builder.mutation<any, { agent_id: string; flow_nodes_catalog: string }>({
			query: (body) => ({
				url: "/ai-api/industry-flow-reset",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		questionsFlow: builder.mutation<ApiResponse<ConversationFlowResponse>, ConversationFlowRequest>({
			query: (body) => ({
				url: API_AI_API_PATHS.QUESTIONS_FLOW.path,
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		outputFlow: builder.mutation<any, ConversationFlowRequest>({
			query: (body) => ({
				url: "/ai-api/output-flow",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		finalizeFlow: builder.mutation<any, ConversationFlowRequest>({
			query: (body) => ({
				url: "/ai-api/finalize-flow",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		qualificationsFlow: builder.mutation<any, QualificationsFlowRequest>({
			query: (body) => ({
				url: "/ai-api/qualifications-flow",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<any>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		/* ---------- Knowledge Flow (HEAD version) ---------- */
		knowledgeFlow: builder.mutation<any, KnowledgeFlowRequest>({
			query: (body) => ({
				url: "/ai-api/knowledge-flow",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		// for profile pilot

		industryPilotFlow: builder.mutation<ApiResponse<ConversationFlowResponse>, ProfilePilotIndustryFlowRequest>({
			query: (body) => ({
				url: "/ai-api/profile-pilot/industry-flow-profile",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		industryPilotFlowReset: builder.mutation<
			any,
			Pick<ProfilePilotIndustryFlowRequest, "agentId" | "nodeCatalogKey" | "nodeOrder" | "isActive">
		>({
			query: (body) => ({
				url: "/ai-api/profile-pilot/industry-flow-profile/reset",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		profilePilotGenerateCustomerIcp: builder.mutation<
			GenerateProfilePilotCustomerIcpResponse,
			profilePilotGenerateCustomerIcpRequest
		>({
			query: (body) => ({
				url: "ai-api/profile-pilot/generate-customer-icp-profile",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<GenerateProfilePilotCustomerIcpResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		profilePilotQualificationsFlow: builder.mutation<any, ScroesFlowRequest>({
			query: (body) => ({
				url: "/ai-api/profile-pilot/qualifications-flow-profile",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<any>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		/* ---------- V2 Endpoints (Qualification Studio V2) ---------- */
		industryFlowV2: builder.mutation<ApiResponse<ConversationFlowResponse>, ConversationFlowRequest>({
			query: (body) => ({
				url: `/ai-api/industry-flow-v2`,
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		generateCustomerIcpV2: builder.mutation<GenerateCustomerIcpResponse, GenerateCustomerIcpRequest>({
			query: (body) => ({
				url: "/ai-api/generate-customer-icp-v2",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<GenerateCustomerIcpResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		qualificationsFlowV2: builder.mutation<any, QualificationsFlowRequest>({
			query: (body) => ({
				url: "/ai-api/qualifications-flow-v2",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<any>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		knowledgeFlowV2: builder.mutation<any, KnowledgeFlowRequest>({
			query: (body) => ({
				url: "/ai-api/knowledge-flow-v2",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		knowledgeFlowV2Reset: builder.mutation<any, { agent_id: string; flow_nodes_catalog: string }>({
			query: (body) => ({
				url: "/ai-api/knowledge-flow-v2/reset",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),

		/* ---------- Website Scraping ---------- */
		upsertWebsite: builder.mutation<ApiResponse<any>, UpsertWebsiteRequest>({
			query: (body) => ({
				url: "/ai-api/website/upsert",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
		}),
		getScrapeStatus: builder.query<ApiResponse<ScrapeStatusResponse>, { agent_id: string }>({
			query: (params) => ({
				url: `/ai-api/website/scrape-status`,
				method: "GET",
				params,
				skipSuccessToast: true,
			}),
		}),
	}),
});

// Auto-generated hook for the evaluateLead mutation
export const {
	useEvaluateLeadMutation,
	useCheckDocumentStatusQuery,
	useLazyCheckDocumentStatusQuery,
	useProcessAgentDocumentsMutation,
	useConversationFlowMutation,
	useUnderstandFlowMutation,
	useQualifiersFlowMutation,
	useIndustryFlowMutation,
	useIndustryFlowResetMutation,
	useIndustryFlowV2Mutation, // V2
	useIndustryPilotFlowMutation,
	useIndustryPilotFlowResetMutation,
	useQuestionsFlowMutation,
	useOutputFlowMutation,
	useFinalizeFlowMutation,
	useGenerateCustomerIcpMutation,
	useGenerateCustomerIcpV2Mutation, // V2
	useProfilePilotGenerateCustomerIcpMutation,
	useQualificationsFlowMutation,
	useQualificationsFlowV2Mutation, // V2
	useKnowledgeFlowMutation,
	useKnowledgeFlowV2Mutation, // V2
	useKnowledgeFlowV2ResetMutation,
	useProfilePilotQualificationsFlowMutation,
	useUpsertWebsiteMutation,
	useLazyGetScrapeStatusQuery,
} = aiApisViaBackend;
