import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

// ── Types ────────────────────────────────────────────────────────────────────────
export interface InboundMessage {
    id: string;
    senderAddress: string;
    // userName: string | null;
    // status: "success" | "fallback";
    isCalendyLinkShared: boolean;
    isConversationEnd: boolean;
    isCrmSyncSkip: boolean;
    createdAt: string;
    updatedAt: string;
    // add other fields if needed
}

export interface InboundListParams {
    page?: number;
    limit?: number;
    agentId?: string;
    status?: "success" | "fallback";
    isCalendyLinkShared: boolean;
    isConversationEnd: boolean;
    isCrmSyncSkip: boolean;
}

export interface InboundListResponse {
    total: number;
    page: number;
    limit: number;
    data: InboundMessage[];
}

// export interface ConversationItem {
//     id: string;
//     sendBy: "user" | "system";
//     message: string;
//     status: string;
//     isCalendyLinkShared: boolean;
//     isConversationEnd: boolean;
//     isCrmSyncSkip: boolean;
//     createdAt: string;
// }

// export interface PaginatedConversations {
//     total: number;
//     page: number;
//     limit: number;
//     data: ConversationItem[];
// }

export interface ConversationItem {
  id: string;
  sendBy: "user" | "system";
  message: string;
  status?: string;
  isCalendyLinkShared?: boolean;
  isConversationEnd?: boolean;
  isCrmSyncSkip?: boolean;
  createdAt: string;
  inboundMessage?: {
    id: string;
    agent?: {
      id: string;
      name?: string;
      profilePic?: string;
    };
  };
}

export interface ConversationPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedConversations {
  data: ConversationItem[];
  pagination: ConversationPagination;
}

// ── Endpoint ────────────────────────────────────────────────────────────────────
export const inboundApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        listInboundConversations: builder.query<InboundListResponse, InboundListParams>({
            query: ({ page = 1, limit = 10, agentId, status, isCalendyLinkShared, isConversationEnd, isCrmSyncSkip }) => ({
                url: `/template-engine/inbound-messages`,
                method: "GET",
                params: { page, limit, agentId, status, isCalendyLinkShared, isConversationEnd, isCrmSyncSkip },
            }),
            transformResponse: (res: ApiResponse<InboundListResponse>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (result, _error, args) =>
                result ? [{ type: "InboundMessages" as const, id: `LIST-${args.agentId || "all"}-${args.page}` }] : [],
        }),

        // listInboundConversationHistory: builder.query<
        //     PaginatedConversations,
        //     {
        //         inboundMessageId: string;
        //         page?: number;
        //         limit?: number;
        //         search?: string;
        //     }
        // >({
        //     query: ({ inboundMessageId, page = 1, limit = 10, search }) => {
        //         const params = new URLSearchParams();
        //         params.set("inboundMessageId", inboundMessageId);
        //         params.set("sortBy", "createdAt");
        //         params.set("page", String(page));
        //         params.set("limit", String(limit));
        //         if (search) params.set("search", search);

        //         return {
        //             url: `/template-engine/inbound-message-conversations?${params.toString()}`,
        //             method: "GET",
        //             skipToast: true,
        //         };
        //     },
        //     transformResponse: (res: ApiResponse<PaginatedConversations>) => {
        //         if (!res.success) throw new Error(res.message);
        //         return res.data;
        //     },
        //     providesTags: (_result, _error, { inboundMessageId }) => [
        //         { type: "Conversations" as const, id: inboundMessageId },
        //     ],
        // }),

        listInboundConversationHistory: builder.query<
            PaginatedConversations,
            { inboundMessageId: string; page?: number; limit?: number; search?: string }
            >({
            query: ({ inboundMessageId, page = 1, limit = 10, search }) => {
                const params = new URLSearchParams();
                params.set("inboundMessageId", inboundMessageId);
                params.set("sortBy", "createdAt");
                params.set("page", String(page));
                params.set("limit", String(limit));
                if (search) params.set("search", search);

                return {
                url: `/template-engine/inbound-message-conversations?${params.toString()}`,
                method: "GET",
                skipToast: true,
                };
            },
            transformResponse: (res: ApiResponse<PaginatedConversations>) => {
                if (!res.success) throw new Error(res.message);
                return res.data; // now includes pagination object
            },
            providesTags: (_result, _error, { inboundMessageId }) => [
                { type: "Conversations" as const, id: inboundMessageId },
            ],
            }),
                }),
            });

export const { useListInboundConversationsQuery, useListInboundConversationHistoryQuery } = inboundApi;
