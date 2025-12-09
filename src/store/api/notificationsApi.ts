import { apiSlice } from "@/store/slices/apiSlice";
import { API_NOTIFICATION_PATHS } from "@/configs/endpoints";
import type { ApiResponse } from "@/types";

type Paginated<T> = {
	items: T[];
	page: number;
	limit: number;
	total: number;
};

// types
export type NotificationDelivery = {
	id: string;
	channel: "socket" | "email" | "slack";
	status: "queued" | "sent" | "failed";
	readAt: string | null;
	sentAt?: string | null;
	errorMessage?: string | null;
};

export type NotificationItem = {
	id: string;
	title: string;
	description: string;
	link?: string | null;
	createdAt: string;
	deliveries: NotificationDelivery[];
	read: boolean;
};

type NotificationListDto = {
	id: string;
	title: string;
	description: string;
	link: string | null;
	createdAt: string;
	deliveries: Array<{
		id: string;
		channel: "socket" | "email" | "slack";
		status: "queued" | "sent" | "failed";
		readAt: string | null;
		sentAt?: string | null;
		errorMessage?: string | null;
	}>;
};

type NotificationListResponse = ApiResponse<NotificationListDto[]> & {
	pagination: { page: number; limit: number; total: number };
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
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<{ unreadCount: number }>) => {
				if (!res.success) throw new Error(res.message);
				return res.data.unreadCount;
			},
			providesTags: ["Notifications"],
		}),

		getAllNotifications: builder.query<Paginated<NotificationItem>, { page?: number; limit?: number }>({
			query: ({ page = 1, limit = 20 } = {}) => ({
				url: `${API_NOTIFICATION_PATHS.LIST_ALL.path}?page=${page}&limit=${limit}`,
				method: API_NOTIFICATION_PATHS.LIST_ALL.method,
				skipSuccessToast: true,
			}),
			transformResponse: (res: NotificationListResponse) => {
				if (!res.success) throw new Error(res.message);
				const items = (res.data ?? []).map<NotificationItem>((item) => ({
					id: item.id,
					title: item.title,
					description: item.description,
					link: item.link,
					createdAt: item.createdAt,
					deliveries: (item.deliveries ?? []).map((delivery) => ({
						id: delivery.id,
						channel: delivery.channel,
						status: delivery.status,
						readAt: delivery.readAt,
						sentAt: delivery.sentAt,
						errorMessage: delivery.errorMessage,
					})),
					read: (item.deliveries ?? []).every((delivery) => Boolean(delivery.readAt)),
				}));
				const pagination = res.pagination ?? { page: 1, limit: items.length, total: items.length };
				return {
					items,
					page: pagination.page,
					limit: pagination.limit,
					total: pagination.total,
				};
			},
			serializeQueryArgs: ({ endpointName }) => endpointName,
			merge: (currentCache, newItems) => {
				if (newItems.page <= 1) {
					const latestIds = new Set(newItems.items.map((item) => item.id));
					currentCache.items = newItems.items.concat(
						currentCache.items.filter((item) => !latestIds.has(item.id))
					);
				} else {
					const existingIds = new Set(currentCache.items.map((item) => item.id));
					const appended = newItems.items.filter((item) => !existingIds.has(item.id));
					currentCache.items = currentCache.items.concat(appended);
				}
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
				skipSuccessToast: true,
			}),
			invalidatesTags: ["Notifications"],
		}),

		markOneAsRead: builder.mutation<{ success: boolean }, { notificationId: string }>({
			query: ({ notificationId }) => ({
				url: API_NOTIFICATION_PATHS.MARK_ONE.path,
				method: API_NOTIFICATION_PATHS.MARK_ONE.method,
				body: { notificationId, read: true },
				skipSuccessToast: true,
			}),
			async onQueryStarted({ notificationId }, { dispatch, queryFulfilled }) {
				const patch = dispatch(
					notificationsApi.util.updateQueryData("getAllNotifications", { page: 1, limit: 20 }, (draft) => {
						const markedAt = new Date().toISOString();
						draft.items = draft.items.map((n) =>
							n.id === notificationId
								? {
										...n,
										read: true,
										deliveries: n.deliveries.map((delivery) =>
											delivery.readAt ? delivery : { ...delivery, readAt: markedAt }
										),
									}
								: n
						);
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
				skipSuccessToast: true,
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
