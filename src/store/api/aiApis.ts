// import { aiApiSlice } from "@/store/slices/apiSlice";
import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
/*  */
export interface ExtractCompaniesRequest {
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

export interface LeadData {
	key: string;
	value: string;
	label: string;
}

// export interface ProfileExtractStatusResponse {
// 	status: string;
// 	progress: number;
// 	processed_batches: number;
// 	total_batches: number;
// 	aiResponse: any;
// 	profiles: LeadData[][]; // batches of extracted items
// }

export interface ProfileExtractStatusResponse {
	taskId: string;
	nodeRunId: string;
	flowRunId: string;

	status: "in_progress" | "completed" | "failed";
	progress: number;
	aiResponse: any;

	newOffset: number;
	hasMore: boolean;

	chunk: {
		data: LeadData[][];
		count: number;
	};

	totalMergedCount: number;
}

export const masterDataApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getGoogleSheetData: builder.mutation<ExtractCompaniesResponse, ExtractCompaniesRequest>({
			query: ({ link, prompt }) => ({
				url: "/ai-api/extract-companies",
				method: "POST",
				body: { link, prompt },
				skipSuccessToast: true,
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
				skipSuccessToast: true,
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
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<UpdatePromptResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		checkProfileExtractStatus: builder.mutation<
			ProfileExtractStatusResponse,
			{ taskId: string; nodeRunId: string; offset?: number }
		>({
			query: ({ taskId, nodeRunId, offset = 0 }) => ({
				url: `/ai-api/profile-pilot/extract-profiles/status/${taskId}`,
				method: "GET",
				params: {
					nodeRunId,
					offset,
				},
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<ProfileExtractStatusResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		checkScoreStatus: builder.mutation<
			ProfileExtractStatusResponse,
			{ jobId: string; agentId: string; nodeRunId: string }
		>({
			query: ({ jobId, agentId, nodeRunId }) => ({
				url: `/ai-api/profile-pilot/score-status/${jobId}?agent_id=${agentId}&node_run_id=${nodeRunId}`,
				method: "GET",
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<ProfileExtractStatusResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),
	}),
});

export const {
	useGetGoogleSheetDataMutation,
	useCheckAnalyzeCompaniesLeadStatusQuery,
	useUpdatePromptMutation,
	useCheckProfileExtractStatusMutation,
	useCheckScoreStatusMutation,
} = masterDataApi;
