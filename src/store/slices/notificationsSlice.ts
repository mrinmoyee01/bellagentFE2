import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { NotificationDelivery } from "@/store/api/notificationsApi";

export type NotificationItem = {
	id?: string;
	title: string;
	description: string;
	link?: string | null;
	createdAt?: string;
	read?: boolean;
	deliveries?: NotificationDelivery[];
};

type State = {
	items: NotificationItem[];
	unreadCount: number;
};

const initialState: State = {
	items: [],
	unreadCount: 0,
};

const notificationsSlice = createSlice({
	name: "notifications",
	initialState,
	reducers: {
		addOne(state, action: PayloadAction<NotificationItem>) {
			state.items.unshift(action.payload);
			state.unreadCount += 1;
		},
		setUnreadCount(state, action: PayloadAction<number>) {
			state.unreadCount = action.payload;
		},
		markAllRead(state) {
			state.items = state.items.map((n) => ({ ...n, read: true }));
			state.unreadCount = 0;
		},
		clearAll(state) {
			state.items = [];
			state.unreadCount = 0;
		},
	},
});

export const { addOne, setUnreadCount, markAllRead, clearAll } = notificationsSlice.actions;
export default notificationsSlice.reducer;
