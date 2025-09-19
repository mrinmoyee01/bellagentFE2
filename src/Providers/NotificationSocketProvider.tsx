import { type ReactNode, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import { NotificationSocket, deriveSocketOriginFromApiBase } from "@/libs/socket/notificationSocket";
import { addOne } from "@/store/slices/notificationsSlice";
import { type RootState } from "@/store/store";
import { envConfig } from "@/configs/env";

/**
 * Hooks into auth state and manages a single socket connection per session.
 * - On login/page-refresh (user present) => connect
 * - On logout (user gone) => disconnect
 */
export function NotificationSocketProvider({ children }: { children: ReactNode }) {
	const dispatch = useDispatch();
	const userId = useSelector((s: RootState) => s.auth?.user?.id as string | undefined);

	useEffect(() => {
		const origin = deriveSocketOriginFromApiBase(envConfig.API_BASE_URL);
		const socket = NotificationSocket.getInstance(origin);

		if (userId) {
			socket.connect(userId, (n) => {
				dispatch(addOne(n));
				if (n?.title) {
					toast.info(n.title, { toastId: `notif-${n.id || n.createdAt || Math.random()}` });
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
