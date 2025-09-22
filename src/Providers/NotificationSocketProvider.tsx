import { type ReactNode, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import { NotificationSocket, deriveSocketOriginFromApiBase } from "@/libs/socket/notificationSocket";
import { notificationsApi } from "@/store/api/notificationsApi";
import { addOne } from "@/store/slices/notificationsSlice";
import { type RootState, type AppDispatch } from "@/store/store";
import { envConfig } from "@/configs/env";

/**
 * Hooks into auth state and manages a single socket connection per session.
 * - On login/page-refresh (user present) => connect
 * - On logout (user gone) => disconnect
 */
export function NotificationSocketProvider({ children }: { children: ReactNode }) {
	const dispatch = useDispatch<AppDispatch>();
	const userId = useSelector((s: RootState) => s.auth?.user?.sub as string | undefined);

	useEffect(() => {
		const origin = deriveSocketOriginFromApiBase(envConfig.API_BASE_URL);
		const socket = NotificationSocket.getInstance(origin);

		if (userId) {
			socket.connect(userId, (payload) => {
				const fallbackId = `socket-${Date.now()}`;
				const createdAt = payload.createdAt ?? new Date().toISOString();
				const normalized = {
					id: payload.notificationId ?? payload.id ?? payload.deliveryId ?? fallbackId,
					title: payload.title,
					description: payload.description,
					link: payload.link ?? null,
					createdAt,
					read: false,
					deliveries: payload.deliveryId
						? [
								{
									id: payload.deliveryId,
									channel: "socket" as const,
									status: "sent" as const,
									readAt: null,
									sentAt: createdAt,
									errorMessage: null,
								},
							]
						: [],
				};
				dispatch(addOne(normalized));
				dispatch(
					notificationsApi.endpoints.getUnreadCount.initiate(undefined, {
						forceRefetch: true,
						subscribe: false,
					})
				);
				if (normalized.title) {
					toast.info(normalized.title, { toastId: `notif-${normalized.id}` });
				}
			});

			return () => {
				// Cleanup when provider unmounts or user changes (logout/switch)
				socket.disconnect();
			};
		} else {
			// if logged out, ensure disconnected
			socket.disconnect();
		}
	}, [dispatch, userId]);

	return <>{children}</>;
}
