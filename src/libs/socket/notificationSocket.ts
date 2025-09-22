import { io, Socket } from "socket.io-client";

export type NotificationPayload = {
	id?: string;
	notificationId?: string;
	deliveryId?: string;
	title: string;
	description: string;
	link?: string | null;
	createdAt?: string;
};

export class NotificationSocket {
	private static _instance: NotificationSocket | null = null;
	private socket: Socket | null = null;
	private baseUrl: string;
	private namespace = "/ws/notifications";
	private currentUserId: string | null = null;

	private static normalizeBaseUrl(raw: string) {
		return raw.replace(/\/+$/, "");
	}

	private constructor(baseUrl: string) {
		this.baseUrl = NotificationSocket.normalizeBaseUrl(baseUrl);
	}

	static getInstance(baseUrl: string) {
		const normalized = NotificationSocket.normalizeBaseUrl(baseUrl);
		if (!this._instance) {
			this._instance = new NotificationSocket(normalized);
		} else {
			this._instance.baseUrl = normalized;
		}
		return this._instance;
	}

	connect(userId: string, onNotification: (n: NotificationPayload) => void) {
		const trimmedUserId = String(userId ?? "").trim();
		if (!trimmedUserId) {
			return;
		}

		const attachNotificationHandler = (target: Socket) => {
			target.off("notification");
			target.on("notification", (payload: NotificationPayload) => {
				if (import.meta.env.VITE_DEBUG === "true") {
					console.log("[Socket] notification", payload);
				}
				onNotification(payload);
			});
		};

		if (this.socket && this.socket.connected && this.currentUserId === trimmedUserId) {
			attachNotificationHandler(this.socket);
			return;
		}

		if (this.socket) {
			this.socket.removeAllListeners();
			this.socket.disconnect();
		}

		const socket = io(`${this.baseUrl}${this.namespace}`, {
			auth: { userId: trimmedUserId },
			withCredentials: true,
			autoConnect: false,
			reconnection: true,
			reconnectionAttempts: Infinity,
			reconnectionDelay: 500,
			reconnectionDelayMax: 5000,
			transports: ["websocket", "polling"],
		});

		socket.on("connect", () => {
			if (import.meta.env.VITE_DEBUG === "true") {
				console.log("[Socket] connected", socket.id);
			}
		});

		socket.on("disconnect", (reason) => {
			if (import.meta.env.VITE_DEBUG === "true") {
				console.log("[Socket] disconnected:", reason);
			}
		});

		attachNotificationHandler(socket);

		this.socket = socket;
		this.currentUserId = trimmedUserId;
		socket.connect();
	}

	disconnect() {
		if (!this.socket) return;
		this.socket.removeAllListeners();
		this.socket.disconnect();
		this.socket = null;
		this.currentUserId = null;
	}
}

// Helper to derive socket origin from API base (strip trailing "/api" if present)
export function deriveSocketOriginFromApiBase(apiBaseUrl: string) {
	const u = apiBaseUrl.replace(/\/+$/, "");
	return u.endsWith("/api") ? u.slice(0, -4) : u;
}
