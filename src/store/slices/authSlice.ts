import { createSlice, type PayloadAction, createAction } from "@reduxjs/toolkit";

import type { CurrentSubscriptionResponse } from "@/store/api/subscriptionApi";
import type { iUser } from "@/types/authTypes";

interface iAuthState {
	user: iUser | null;
	isAuthenticated: boolean;
	token: string | null;
	subscription: CurrentSubscriptionResponse["subscription"] | null;
	isFirstTimeSubscriber: boolean | null;
}

const initialState: iAuthState = {
	user: null,
	isAuthenticated: false,
	token: null,
	subscription: null,
	isFirstTimeSubscriber: null,
};

const authSlice = createSlice({
	name: "auth",
	initialState,
	reducers: {
		setUser: (
			state,
			action: PayloadAction<{
				user?: iUser | null;
				token?: string | null;
				subscription?: CurrentSubscriptionResponse["subscription"] | null;
				isFirstTimeSubscriber?: boolean;
			}>
		) => {
			const { user, token, subscription, isFirstTimeSubscriber } = action.payload;
			// Only update what is provided (merge-friendly)
			if (typeof user !== "undefined" && user) state.user = user;
			if (typeof token !== "undefined") state.token = token;
			if (typeof subscription !== "undefined") state.subscription = subscription;
			if (typeof isFirstTimeSubscriber !== "undefined") {
				state.isFirstTimeSubscriber = isFirstTimeSubscriber;
			}
			state.isAuthenticated = !!state.user && !!state.token;
		},

		logout: (state) => {
			state.user = null;
			state.isAuthenticated = false;
			state.token = null;
			state.subscription = null;
		},
		clearPersistedAuth: () => {
			return {
				user: null,
				isAuthenticated: false,
				token: null,
				subscription: null,
				isFirstTimeSubscriber: false,
			};
		},
		setAgentUsage: (state, action: PayloadAction<number>) => {
			if (state.subscription?.usage) {
				state.subscription.usage.agentsUsed = action.payload;
			}
		},
	},
});

// Create async logout action that clears both state and persistence
export const logoutAndClearAuth = createAction("auth/logoutAndClearAuth");

export const { setUser, logout, clearPersistedAuth, setAgentUsage } = authSlice.actions;
export default authSlice.reducer;
