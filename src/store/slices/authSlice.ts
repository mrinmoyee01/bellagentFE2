import { createSlice, type PayloadAction, createAction } from "@reduxjs/toolkit";
import type { CurrentSubscriptionResponse } from "@/store/api/subscriptionApi";
import type { iUser } from "@/types/authTypes";

interface iAuthState {
	user: iUser | null;
	isAuthenticated: boolean;
	token: string | null;
	subscription: CurrentSubscriptionResponse["subscription"] | null;
}

const initialState: iAuthState = {
	user: null,
	isAuthenticated: false,
	token: null,
	subscription: null,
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
			}>
		) => {
			const { user, token, subscription } = action.payload;
			console.log({ user, token, subscription });
			// Only update what is provided (merge-friendly)
			if (typeof user !== "undefined") state.user = user;
			if (typeof token !== "undefined") state.token = token ?? state.token;
			if (typeof subscription !== "undefined") state.subscription = subscription;
			state.isAuthenticated = !!state.user && !!state.token; // Check both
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
			};
		},
	},
});

// Create async logout action that clears both state and persistence
export const logoutAndClearAuth = createAction("auth/logoutAndClearAuth");

export const { setUser, logout, clearPersistedAuth } = authSlice.actions;
export default authSlice.reducer;
