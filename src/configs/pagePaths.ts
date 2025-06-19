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
        add: "/dashboard/subscriber/ai-agents/add",

        addPersona: (id: number | string) => `/dashboard/subscriber/ai-agents/add/persona/${id}`,
        addTemplate: (id: number | string) => `/dashboard/subscriber/ai-agents/add/template/${id}`,
        addWorkflow: (id: number | string) => `/dashboard/subscriber/ai-agents/add/workflow/${id}`,
        addCanvas: (id: string | number) => `/dashboard/subscriber/ai-agents/add/canvas/${id}`,
        addDeployment: (id: string | number) => `/dashboard/subscriber/ai-agents/add/deploy/${id}`,
    },
    notFound: "/404"
};
Object.freeze(pagePaths)