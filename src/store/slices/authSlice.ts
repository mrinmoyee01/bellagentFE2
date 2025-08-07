import { createSlice, type PayloadAction, createAction } from "@reduxjs/toolkit";

import type { iUser } from "@/types/authTypes";

interface iAuthState {
    user: iUser | null;
    isAuthenticated: boolean;
    token: string | null; // Add this line
}

const initialState: iAuthState = {
    user: null,
    isAuthenticated: false,
    token: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setUser: (state, action: PayloadAction<{ user: iUser | null; token: string | null }>) => {
            const { user, token } = action.payload;
            state.user = user;
            state.token = token;
            state.isAuthenticated = !!user && !!token; // Check both
        },
        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.token = null;
        },
        clearPersistedAuth: () => {
            return {
                user: null,
                isAuthenticated: false,
                token: null,
            };
        },
    },
});

// Create async logout action that clears both state and persistence
export const logoutAndClearAuth = createAction('auth/logoutAndClearAuth');

export const { setUser, logout, clearPersistedAuth } = authSlice.actions;
export default authSlice.reducer;
