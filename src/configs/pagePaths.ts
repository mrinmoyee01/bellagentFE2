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
        edit: "/dashboard/subscriber/ai-agents/edit",

        initialization: (templateId: string) => `/dashboard/subscriber/ai-agents/add/initialization?templateId=${templateId}`,
        addPersona: (id: string) => `/dashboard/subscriber/ai-agents/add/persona/${id}`,

        editAiAgent: (id: string | number) => `/dashboard/subscriber/ai-agents/edit/initialization/${id}?`,
        editPersona: (id: string | number) => `/dashboard/subscriber/ai-agents/edit/persona/${id}?agentId=${id}`,

        addWorkflow1: (id: string, templateId: string) => `/dashboard/subscriber/ai-agents/add/workflow-1/${id}?templateId=${templateId}`,
        addWorkflow3: (id: string, templateId: string) => `/dashboard/subscriber/ai-agents/add/workflow-3/${id}?templateId=${templateId}`,
        addWorkflow5: (id: string, templateId: string) => `/dashboard/subscriber/ai-agents/add/workflow-5/${id}?templateId=${templateId}`,
        

        editWorkflow1: (id: string, templateId: string) => `/dashboard/subscriber/ai-agents/edit/workflow-1/${id}?templateId=${templateId}`,
        editWorkflow3: (id: string, templateId: string) => `/dashboard/subscriber/ai-agents/edit/workflow-3/${id}?templateId=${templateId}`,
        editWorkflow5: (id: string, templateId: string) => `/dashboard/subscriber/ai-agents/edit/workflow-5/${id}?templateId=${templateId}`,


        addDeployment: (id: string | number) => `/dashboard/subscriber/ai-agents/add/deploy/${id}`,
        addDeployment3: (id: string | number) => `/dashboard/subscriber/ai-agents/add/deploy-3/${id}`,

        showRunsCard3: (agentId: string) => `/dashboard/subscriber/ai-agents/runs-3/${agentId}`,
        showRunNodesCard3: (rundId: string, agentId: string) => `/dashboard/subscriber/ai-agents/runs-3/${rundId}/nodes/${agentId}`,
        showNodeLogsTable3: (rundId: string, nodeId: string, agentId: string) => `/dashboard/subscriber/ai-agents/runs-3/${rundId}/node-logs/${nodeId}/${agentId}`,
        
        
        conversations: (agentId: string) => `/dashboard/subscriber/ai-agents/conversation/${agentId}`,
        conversationDetails: (agentId: string, messageId: string) =>`/dashboard/subscriber/ai-agents/conversation/${agentId}/message/${messageId}`,

        template1_conversations: (agentId: string) => `/dashboard/subscriber/ai-agents/template1conversation/${agentId}`,
        template1_conversationDetails: (agentId: string, messageId: string) =>`/dashboard/subscriber/ai-agents/template1conversation/${agentId}/message/${messageId}`,



    },
    notFound: "/404"
};
Object.freeze(pagePaths)