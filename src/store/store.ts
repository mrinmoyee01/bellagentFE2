import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";

import authReducer from "@/store/slices/authSlice";
import { apiSlice, aiApiSlice } from "@/store/slices/apiSlice.ts";
import { cookieStorage } from "@/store/cookieStorage.ts";
import { envConfig } from "@/configs/env.ts";
import notificationsReducer from "@/store/slices/notificationsSlice";

// Configure Redux Persist with custom cookie storage
const authPersistConfig = {
	key: "auth",
	storage: cookieStorage,
	debug: envConfig.DEBUG,
	version: 1,
};

const rootReducer = combineReducers({
	auth: persistReducer(authPersistConfig, authReducer),
	notifications: notificationsReducer,
	[apiSlice.reducerPath]: apiSlice.reducer,
	[aiApiSlice.reducerPath]: aiApiSlice.reducer,
});

// Create Redux store
export const store = configureStore({
	reducer: rootReducer,
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: false,
		})
			.concat(apiSlice.middleware)
			.concat(aiApiSlice.middleware),
});

// Persist instance for Redux Persist
export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
