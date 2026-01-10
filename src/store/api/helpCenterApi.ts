import { apiSlice } from "@/store/slices/apiSlice";
import type {
	iHelp,
	iCreateHelpRequest,
	// iUpdateHelpRequest,
} from "@/types/helpCenterTypes";
import type { ApiResponse } from "@/types";
import { API_HELP_CENTER_PATHS } from "@/configs/endpoints";

type GetHelpsParams = {
	page: number;
	limit: number;
};

export const helpCenterApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getHelps: builder.query<{ data: iHelp[]; pagination: any }, GetHelpsParams>({
			query: ({ page, limit }) => ({
				url: API_HELP_CENTER_PATHS.GET_ALL.path,
				method: API_HELP_CENTER_PATHS.GET_ALL.method,
				params: {
					page,
					limit,
				},
			}),
			transformResponse: (res: ApiResponse<{ data: iHelp[]; pagination: any }>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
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
				skipSuccessToast: true,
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

		updateHelpStatus: builder.mutation<any, { ticketId: string; status: string }>({
			query: ({ ticketId, status }) => ({
				url: API_HELP_CENTER_PATHS.UPDATE_STATUS(ticketId).path,
				method: API_HELP_CENTER_PATHS.UPDATE_STATUS(ticketId).method,
				body: { status },
			}),
			transformResponse: (res: ApiResponse<any>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: (_res, _err, { ticketId }) => [
				{ type: "Help" as const, id: ticketId },
				"Help", // <-- also invalidate the list
			],
		}),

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

		markTicketAsRead: builder.mutation<void, string>({
			query: (ticketId) => ({
				url: API_HELP_CENTER_PATHS.MARK_AS_READ(ticketId).path,
				method: API_HELP_CENTER_PATHS.MARK_AS_READ(ticketId).method,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<any>) => {
				if (!res.success) throw new Error(res.message);
				return;
			},
			invalidatesTags: (_res, _err, ticketId) => [
				{ type: "Help" as const, id: ticketId },
				"Help", // list refetch → unread count update হবে
			],
		}),
	}),
});

export const {
	useGetHelpsQuery,
	useGetHelpByIdQuery,
	// useLazyGetHelpByIdQuery,
	useCreateHelpMutation,
	useSendMessageMutation,
	useUpdateHelpStatusMutation,
	// useDeleteHelpMutation,
	useMarkTicketAsReadMutation,
} = helpCenterApi;
