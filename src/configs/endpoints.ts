export const API_AUTH_PATHS = {
    LOGIN: { path: "/auth/login", method: "POST" },
    SIGNUP: { path: "/auth/signup", method: "POST" },

    FORGOT_PASSWORD: { path: "/auth/forgot-password", method: "POST" },
    RESET_PASSWORD: { path: "/auth/reset-password", method: "POST" },
    
    ANS_STEP_QUESTIONS: { path: "/user/profile", method: "POST" },
    GET_ME: { path: "/user/profile/me", method: "GET" },

} as const;


export const API_MASTER_DATA_PATHS = {
    JOB_CATEGORIES: {
        GET_ALL: { path: "/master-data/job-categories", method: "GET" },
        CREATE: { path: "/master-data/job-categories", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/master-data/job-categories/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/job-categories/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/master-data/job-categories/${id}`, method: "DELETE" }),
    },
    JOB_ROLES: {
        GET_ALL: { path: "/master-data/job-roles", method: "GET" },
        CREATE: { path: "/master-data/job-roles", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/master-data/job-roles/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/job-roles/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/master-data/job-roles/${id}`, method: "DELETE" }),
    },
    AI_TASKS: {
        GET_ALL: { path: "/master-data/ai-tasks", method: "GET" },
        CREATE: { path: "/master-data/ai-tasks", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/master-data/ai-tasks/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/ai-tasks/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/master-data/ai-tasks/${id}`, method: "DELETE" }),
    },

    INDUSTRIES: {
        GET_ALL: { path: "/master-data/industries", method: "GET" },
        CREATE: { path: "/master-data/industries", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/master-data/industries/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/industries/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/master-data/industries/${id}`, method: "DELETE" }),
    },
} as const;