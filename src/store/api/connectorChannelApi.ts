import { API_MASTER_DATA_PATHS } from "@/configs/endpoints";
import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iConnectorChannel,
    iCreateConnectorChannelRequest,
    iUpdateConnectorChannelRequest,
} from "@/types/connectorChannelTypes";
import type { ApiResponse } from "@/types";

export const connectorChannelApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getConnectorChannels: builder.query<iConnectorChannel[], string | void>({
            query: (search) => {
                const path = API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.GET_ALL.path;
                const url = search
                    ? `${path}?search=${encodeURIComponent(search)}`
                    : path;
                return { url, method: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.GET_ALL.method };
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

        getConnectorChannel: builder.query<iConnectorChannel, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.GET_ONE(id).path,
                method: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iConnectorChannel>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "ConnectorChannel" as const, id }],
        }),

        createConnectorChannel: builder.mutation<
            iConnectorChannel,
            iCreateConnectorChannelRequest
        >({
            query: (body) => ({
                url: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.CREATE.path,
                method: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iConnectorChannel>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: [{ type: "ConnectorChannel", id: "LIST" }],
        }),

        updateConnectorChannel: builder.mutation<
            iConnectorChannel,
            { id: string; changes: iUpdateConnectorChannelRequest }
        >({
            query: ({ id, changes }) => ({
                url: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.UPDATE(id).path,
                method: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.UPDATE(id).method,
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

        deleteConnectorChannel: builder.mutation<void, string>({
            query: (id) => ({
                url: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.DELETE(id).path,
                method: API_MASTER_DATA_PATHS.CONNECTOR_CHANNELS.DELETE(id).method,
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

export const {
    useGetConnectorChannelsQuery,
    useGetConnectorChannelQuery,
    useCreateConnectorChannelMutation,
    useUpdateConnectorChannelMutation,
    useDeleteConnectorChannelMutation,
} = connectorChannelApi;
