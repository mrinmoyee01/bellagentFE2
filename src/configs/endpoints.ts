export const API_AUTH_PATHS = {
    LOGIN: { path: "/auth/login", method: "POST" },
    SIGNUP: { path: "/auth/signup", method: "POST" },

    FORGOT_PASSWORD: { path: "/auth/forgot-password", method: "POST" },
    RESET_PASSWORD: { path: "/auth/reset-password", method: "POST" },

} as const;
