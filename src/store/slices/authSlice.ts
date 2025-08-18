import { createSlice, type PayloadAction, createAction } from "@reduxjs/toolkit";

import type { iUser } from "@/types/authTypes";

interface iAuthState {
    user: iUser | null;
    isAuthenticated: boolean;
    token: string | null;
    refreshToken: string | null;
}

const initialState: iAuthState = {
    user: null,
    isAuthenticated: false,
    token: null,
    refreshToken: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setUser: (state, action: PayloadAction<{ user: iUser | null; token: string | null; refreshToken?: string | null }>) => {
            const { user, token, refreshToken } = action.payload;
            state.user = user;
            state.token = token;
            if (refreshToken !== undefined) {
                state.refreshToken = refreshToken;
            }
            state.isAuthenticated = !!user && !!token;
        },
        updateTokens: (state, action: PayloadAction<{ token: string; refreshToken: string }>) => {
            const { token, refreshToken } = action.payload;
            state.token = token;
            state.refreshToken = refreshToken;
        },
        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.token = null;
            state.refreshToken = null;
        },
        clearPersistedAuth: () => {
            return {
                user: null,
                isAuthenticated: false,
                token: null,
                refreshToken: null,
            };
        },
    },
});

// Create async logout action that clears both state and persistence
export const logoutAndClearAuth = createAction('auth/logoutAndClearAuth');

export const { setUser, updateTokens, logout, clearPersistedAuth } = authSlice.actions;
export default authSlice.reducer;
