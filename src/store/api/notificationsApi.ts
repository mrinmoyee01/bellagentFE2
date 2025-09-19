import { apiSlice } from "@/store/slices/apiSlice";
import { API_NOTIFICATION_PATHS } from "@/configs/endpoints";
import type { ApiResponse } from "@/types";

export type NotificationItem = {
	id: string;
	title: string;
	description: string;
	link?: string | null;
	createdAt: string;
	read?: boolean;
};

type Paginated<T> = {
	items: T[];
	page: number;
	limit: number;
	total: number;
};

export const notificationsApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getUnreadCount: builder.query<number, void>({
			query: () => ({
				url: API_NOTIFICATION_PATHS.UNREAD_COUNT.path,
				method: API_NOTIFICATION_PATHS.UNREAD_COUNT.method,
				skipToast: true,
			}),
			transformResponse: (res: ApiResponse<{ count: number }>) => {
				if (!res.success) throw new Error(res.message);
				return res.data.count;
			},
			providesTags: ["Notifications"],
		}),

		getAllNotifications: builder.query<Paginated<NotificationItem>, { page?: number; limit?: number }>({
			query: ({ page = 1, limit = 20 } = {}) => ({
				url: `${API_NOTIFICATION_PATHS.LIST_ALL.path}?page=${page}&limit=${limit}`,
				method: API_NOTIFICATION_PATHS.LIST_ALL.method,
				skipToast: true,
			}),
			transformResponse: (res: ApiResponse<Paginated<NotificationItem>>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			serializeQueryArgs: ({ endpointName }) => endpointName,
			merge: (currentCache, newItems) => {
				const seen = new Set(currentCache.items.map((i) => i.id));
				currentCache.items = currentCache.items.concat(newItems.items.filter((i) => !seen.has(i.id)));
				currentCache.page = newItems.page;
				currentCache.limit = newItems.limit;
				currentCache.total = newItems.total;
			},
			forceRefetch({ currentArg, previousArg }) {
				return currentArg?.page !== previousArg?.page || currentArg?.limit !== previousArg?.limit;
			},
			providesTags: (result) => ["Notifications"],
		}),

		markAllAsRead: builder.mutation<{ success: boolean }, void>({
			query: () => ({
				url: API_NOTIFICATION_PATHS.MARK_ALL.path,
				method: API_NOTIFICATION_PATHS.MARK_ALL.method,
				body: {},
				skipToast: true,
			}),
			invalidatesTags: ["Notifications"],
		}),

		markOneAsRead: builder.mutation<{ success: boolean }, { deliveryId: string }>({
			query: ({ deliveryId }) => ({
				url: API_NOTIFICATION_PATHS.MARK_ONE.path,
				method: API_NOTIFICATION_PATHS.MARK_ONE.method,
				body: { deliveryId },
				skipToast: true,
			}),
			async onQueryStarted({ deliveryId }, { dispatch, queryFulfilled }) {
				const patch = dispatch(
					notificationsApi.util.updateQueryData("getAllNotifications", { page: 1, limit: 20 }, (draft) => {
						draft.items = draft.items.map((n) => (n.id === deliveryId ? { ...n, read: true } : n));
					})
				);
				try {
					await queryFulfilled;
				} catch {
					patch.undo();
				}
			},
			invalidatesTags: ["Notifications"],
		}),
	}),
	overrideExisting: true,
});

export const {
	useGetUnreadCountQuery,
	useLazyGetAllNotificationsQuery,
	useMarkAllAsReadMutation,
	useMarkOneAsReadMutation,
} = notificationsApi;
