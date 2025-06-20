import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

// 1️⃣ Define TypeScript interfaces for ConnectorChannel
export interface iConnectorChannel {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
}

export interface iCreateConnectorChannelRequest {
    name: string;
}

export interface iUpdateConnectorChannelRequest {
    name?: string;
}

// 2️⃣ Inject endpoints into the existing apiSlice
export const connectorChannelApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Fetch list, optional search string
        getConnectorChannels: builder.query<
            iConnectorChannel[],
            string | void
        >({
            query: (search) => {
                const url = "api/master-data/connector-channels" + (search ? `?search=${encodeURIComponent(search)}` : "");
                return { url, method: "GET" };
            },
            transformResponse: (res: ApiResponse<iConnectorChannel[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.map((chan) => ({ type: "ConnectorChannel" as const, id: chan.id })),
                        { type: "ConnectorChannel", id: "LIST" },
                    ]
                    : [{ type: "ConnectorChannel", id: "LIST" }],
        }),

        // Fetch one by ID
        getConnectorChannel: builder.query<iConnectorChannel, string>({
            query: (id) => ({
                url: `api/master-data/connector-channels/${id}`,
                method: "GET",
            }),
            transformResponse: (res: ApiResponse<iConnectorChannel>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "ConnectorChannel" as const, id }],
        }),

        // Create one
        createConnectorChannel: builder.mutation<
            iConnectorChannel,
            iCreateConnectorChannelRequest
        >({
            query: (body) => ({
                url: "api/master-data/connector-channels",
                method: "POST",
                body,
            }),
            transformResponse: (res: ApiResponse<iConnectorChannel>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: [{ type: "ConnectorChannel", id: "LIST" }],
        }),

        // Update one
        updateConnectorChannel: builder.mutation<
            iConnectorChannel,
            { id: string; changes: iUpdateConnectorChannelRequest }
        >({
            query: ({ id, changes }) => ({
                url: `api/master-data/connector-channels/${id}`,
                method: "PATCH",
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iConnectorChannel>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [
                { type: "ConnectorChannel" as const, id },
                { type: "ConnectorChannel", id: "LIST" },
            ],
        }),

        // Delete one
        deleteConnectorChannel: builder.mutation<void, string>({
            query: (id) => ({
                url: `api/master-data/connector-channels/${id}`,
                method: "DELETE",
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [
                { type: "ConnectorChannel" as const, id },
                { type: "ConnectorChannel", id: "LIST" },
            ],
        }),
    }),
});

// 3️⃣ Export hooks for usage in components
export const {
    useGetConnectorChannelsQuery,
    useGetConnectorChannelQuery,
    useCreateConnectorChannelMutation,
    useUpdateConnectorChannelMutation,
    useDeleteConnectorChannelMutation,
} = connectorChannelApi;
