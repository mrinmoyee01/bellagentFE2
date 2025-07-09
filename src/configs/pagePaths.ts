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

        addPersona: (id: string, integrationCustomerId: string) => `/dashboard/subscriber/ai-agents/add/persona/${id}?integrationCustomerId=${integrationCustomerId}`,
        addTemplate: (id: string, integrationCustomerId: string) => `/dashboard/subscriber/ai-agents/add/template/${id}?integrationCustomerId=${integrationCustomerId}`,
        addWorkflow1: (id: string, integrationCustomerId: string, templateId: string) => `/dashboard/subscriber/ai-agents/add/workflow-1/${id}?templateId=${templateId}&integrationCustomerId=${integrationCustomerId}`,
        addWorkflow2: (id: string, integrationCustomerId: string, templateId: string) => `/dashboard/subscriber/ai-agents/add/workflow-2/${id}?templateId=${templateId}&integrationCustomerId=${integrationCustomerId}`,
        addDeployment: (id: string | number) => `/dashboard/subscriber/ai-agents/add/deploy/${id}`,
        addDeployment2: (id: string | number) => `/dashboard/subscriber/ai-agents/add/deploy-2/${id}`,
        
        showLogs3: (id: string | number) => `/dashboard/subscriber/ai-agents/logs-3/${id}`,
    },
    notFound: "/404"
};
Object.freeze(pagePaths)