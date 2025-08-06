import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

// ── Types ────────────────────────────────────────────────────────────────────────
export interface InboundMessage {
  id: string;
  senderAddress: string;
  userName: string | null;
  status: "success" | "fallback";
  transferToHuman: boolean;
  createdAt: string;
  updatedAt: string;
  // add other fields if needed
}

export interface InboundListParams {
  page?: number;
  limit?: number;
  agentId?: string;
  status?: "success" | "fallback";
  transferToHuman?: boolean;
}

export interface InboundListResponse {
  total: number;
  page: number;
  limit: number;
  items: InboundMessage[];
}

// ── Endpoint ────────────────────────────────────────────────────────────────────
export const hooksApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    listInboundMessages: builder.query<InboundListResponse, InboundListParams>({
      query: ({ page = 1, limit = 10, agentId, status, transferToHuman }) => ({
        url: `/hooks/inbound`,
        method: "GET",
        params: { page, limit, agentId, status, transferToHuman },
      }),
      transformResponse: (res: ApiResponse<InboundListResponse>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
      providesTags: (result, _error, args) =>
        result
          ? [
              { type: "InboundMessages" as const, id: `LIST-${args.agentId || "all"}-${args.page}` },
            ]
          : [],
    }),
  }),
  overrideExisting: false,
});

export const {
  useListInboundMessagesQuery,
} = hooksApi;
