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

	private constructor(baseUrl: string) {
		this.baseUrl = baseUrl.replace(/\/+$/, "");
	}

	static getInstance(baseUrl: string) {
		if (!this._instance) this._instance = new NotificationSocket(baseUrl);
		return this._instance;
	}

	connect(userId: string, onNotification: (n: NotificationPayload) => void) {
		if (this.socket?.connected) return;
		// Create socket with auth-based room join (backend expects auth.userId)
		this.socket = io(`${this.baseUrl}${this.namespace}`, {
			auth: { userId },
			withCredentials: true,
			autoConnect: false,
			reconnection: true,
			reconnectionAttempts: Infinity,
			reconnectionDelay: 500,
			reconnectionDelayMax: 5000,
			transports: ["websocket", "polling"],
		});

		this.socket.on("connect", () => {
			if (import.meta.env.VITE_DEBUG === "true") {
				console.log("[Socket] connected", this.socket?.id);
			}
		});
		this.socket.on("disconnect", (reason) => {
			if (import.meta.env.VITE_DEBUG === "true") {
				console.log("[Socket] disconnected:", reason);
			}
		});
		// Backend emits "notification"
		this.socket.on("notification", (payload: NotificationPayload) => {
			console.log(payload, "payload");
			onNotification(payload);
		});

		this.socket.connect();
	}

	disconnect() {
		if (!this.socket) return;
		this.socket.removeAllListeners();
		this.socket.disconnect();
		this.socket = null;
	}
}

// Helper to derive socket origin from API base (strip trailing "/api" if present)
export function deriveSocketOriginFromApiBase(apiBaseUrl: string) {
	const u = apiBaseUrl.replace(/\/+$/, "");
	return u.endsWith("/api") ? u.slice(0, -4) : u;
}
