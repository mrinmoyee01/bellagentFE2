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

export type NotificationChannel = "socket" | "email" | "slack";

export type NotificationPreferences = {
	subscriptions: {
		socket: { enabled: boolean };
		email: { enabled: boolean };
		slack: { enabled: boolean };
	};
	slack: {
		configured: boolean;
		enabled: boolean;
		channelId: string | null;
		hasWebhook: boolean;
		hasBotToken: boolean;
		webhookUrl?: string | null;
		botToken?: string | null;
	};
};
// backend response shape: success + message + data: { subscriptions, slack }  (ref service.getMyChannelPreferences)
// :contentReference[oaicite:3]{index=3}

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
			providesTags: ["Notifications"],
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

		// ============ Settings: Get My Prefs ============
		getPreferences: builder.query<NotificationPreferences, void>({
			query: () => ({
				url: API_NOTIFICATION_PATHS.SUBSCRIBE_GET.path,
				method: API_NOTIFICATION_PATHS.SUBSCRIBE_GET.method,
				skipToast: true,
			}),
			transformResponse: (res: ApiResponse<NotificationPreferences>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: ["Notifications"],
		}),

		// ============ Settings: Toggle Channel ============
		updateSubscription: builder.mutation<{ success: boolean }, { channel: NotificationChannel; enabled: boolean }>({
			query: (body) => ({
				url: API_NOTIFICATION_PATHS.SUBSCRIBE_UPDATE.path,
				method: API_NOTIFICATION_PATHS.SUBSCRIBE_UPDATE.method,
				body,
			}),
			async onQueryStarted({ channel, enabled }, { dispatch, queryFulfilled }) {
				// optimistic update for getPreferences
				const patch = dispatch(
					notificationsApi.util.updateQueryData("getPreferences", undefined, (draft) => {
						if (draft?.subscriptions?.[channel]) {
							(draft.subscriptions as any)[channel].enabled = enabled;
						}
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

		// ============ Settings: Upsert Slack Config ============
		upsertSlackConfig: builder.mutation<
			{ success: boolean },
			{ enabled: true; webhookUrl: string } | { enabled: true; botToken: string; channelId: string }
		>({
			query: (body) => ({
				url: API_NOTIFICATION_PATHS.SLACK_CONFIG.path,
				method: API_NOTIFICATION_PATHS.SLACK_CONFIG.method,
				body,
			}),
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
	useGetPreferencesQuery,
	useUpdateSubscriptionMutation,
	useUpsertSlackConfigMutation,
} = notificationsApi;
