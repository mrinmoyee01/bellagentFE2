export const pagePaths = {
    home: "/",
    auth: {
        root: "/auth",
        login: "/auth/login",
        register: "/auth/register",
        forgotPassword: "/auth/forgot-password",
    },
    dashboard: {
        root: "/dashboard",
        admin: "/dashboard/admin",
        manager: "/dashboard/manager",
        subscriber: "/dashboard/subscriber"
    },
    aiAgent: {
        list: "/dashboard/subscriber/ai-agents",
        create: "/dashboard/subscriber/ai-agents/add",
        update: "/dashboard/subscriber/ai-agents/:id",
    },
    notFound: "/404"
};
Object.freeze(pagePaths)