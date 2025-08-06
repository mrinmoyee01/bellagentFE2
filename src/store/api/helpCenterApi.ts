import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iHelp,
    iCreateHelpRequest,
    // iUpdateHelpRequest,
} from "@/types/helpCenterTypes";
import type { ApiResponse } from "@/types";
import { API_HELP_CENTER_PATHS } from "@/configs/endpoints";

export const helpCenterApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getHelps: builder.query<iHelp[], void>({
            query: () => ({
                url: API_HELP_CENTER_PATHS.GET_ALL.path,
                method: API_HELP_CENTER_PATHS.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<{ data: iHelp[]; pagination: any }>) => {
                if (!res.success) throw new Error(res.message);
                return res.data.data;
            },
            providesTags: ["Help"],
        }),

        getHelpById: builder.query<iHelp, string>({
            query: (id) => ({
                url: API_HELP_CENTER_PATHS.GET_ONE(id).path,
                method: API_HELP_CENTER_PATHS.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iHelp>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "Help" as const, id }],
        }),

        createHelp: builder.mutation<iHelp, iCreateHelpRequest>({
            query: (body) => ({
                url: API_HELP_CENTER_PATHS.CREATE.path,
                method: API_HELP_CENTER_PATHS.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iHelp>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["Help"],
        }),

        sendMessage: builder.mutation<any, { ticketId: string; message: string }>({
        query: (body) => ({
            url: API_HELP_CENTER_PATHS.SEND_MESSAGE.path,
            method: API_HELP_CENTER_PATHS.SEND_MESSAGE.method,
            body,
        }),
        transformResponse: (res: ApiResponse<any>) => {
            if (!res.success) throw new Error(res.message);
            return res.data;
        },
        invalidatesTags: (_res, _err, { ticketId }) => [{ type: "Help" as const, id: ticketId }],
        }),

        // updateHelp: builder.mutation<iHelp, { id: string; changes: iUpdateHelpRequest }>({
        //     query: ({ id, changes }) => ({
        //         url: API_HELP_CENTER_PATHS.HELP.UPDATE(id).path,
        //         method: API_HELP_CENTER_PATHS.HELP.UPDATE(id).method,
        //         body: changes,
        //     }),
        //     transformResponse: (res: ApiResponse<iHelp>) => {
        //         if (!res.success) throw new Error(res.message);
        //         return res.data;
        //     },
        //     invalidatesTags: (_res, _err, { id }) => [{ type: "Help" as const, id }],
        // }),

        // deleteHelp: builder.mutation<void, string>({
        //     query: (id) => ({
        //         url: API_HELP_CENTER_PATHS.HELP.DELETE(id).path,
        //         method: API_HELP_CENTER_PATHS.HELP.DELETE(id).method,
        //     }),
        //     transformResponse: (res: ApiResponse<null>) => {
        //         if (!res.success) throw new Error(res.message);
        //     },
        //     invalidatesTags: (_res, _err, id) => [{ type: "Help" as const, id }],
        // }),
    }),
});

export const {
    useGetHelpsQuery,
    useGetHelpByIdQuery,
    // useLazyGetHelpByIdQuery,
    useCreateHelpMutation,
    useSendMessageMutation,
    // useUpdateHelpMutation,
    // useDeleteHelpMutation,
} = helpCenterApi;
