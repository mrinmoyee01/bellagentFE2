export const pagePaths = {
	home: "/",
	auth: {
		root: "/auth",
		login: "/auth/login",
		register: "/auth/register",
		confirmEmail: "/auth/confirm-email",
		resenndEmail: "/auth/resend-email",
		forgotPassword: "/auth/forgot-password",
	},
	dashboard: {
		root: "/dashboard",
		// Backward compatibility - all redirect to unified dashboard
		admin: "/dashboard",
		manager: "/dashboard",
		subscriber: "/dashboard",
		completeProfile: "/complete-profile",
	},
	aiAgent: {
		list: "/dashboard/ai-agents",
		add: "/dashboard/ai-agents/add",
		edit: "/dashboard/ai-agents/edit",

		initialization: (templateId: string) => `/dashboard/ai-agents/add/initialization?templateId=${templateId}`,
		// addPersona: (id: string) => `/dashboard/ai-agents/add/persona/${id}`,

		editAiAgent: (id: string | number, templateId: string) =>
			`/dashboard/ai-agents/edit/initialization/${id}?templateId=${templateId}`,
		// editPersona: (id: string | number) => `/dashboard/ai-agents/edit/persona/${id}?agentId=${id}`,

		addWorkflow1: (id: string, templateId: string) =>
			`/dashboard/ai-agents/add/workflow-1/${id}?templateId=${templateId}`,
		addWorkflow0: (id: string, templateId: string) =>
			`/dashboard/ai-agents/add/workflow-0/${id}?templateId=${templateId}`,
		addWorkflow3: (id: string, templateId: string) =>
			`/dashboard/ai-agents/add/workflow-3/${id}?templateId=${templateId}`,
		addWorkflow5: (id: string, templateId: string) =>
			`/dashboard/ai-agents/add/workflow-5/${id}?templateId=${templateId}`,

		editWorkflow1: (id: string, templateId: string) =>
			`/dashboard/ai-agents/edit/workflow-1/${id}?templateId=${templateId}`,
		editWorkflow0: (id: string, templateId: string) =>
			`/dashboard/ai-agents/edit/workflow-0/${id}?templateId=${templateId}`,
		editWorkflow3: (id: string, templateId: string) =>
			`/dashboard/ai-agents/edit/workflow-3/${id}?templateId=${templateId}`,
		editWorkflow5: (id: string, templateId: string) =>
			`/dashboard/ai-agents/edit/workflow-5/${id}?templateId=${templateId}`,

		addDeployment0: (id: string | number) => `/dashboard/ai-agents/add/deploy-0/${id}`,
		addDeployment1: (id: string | number) => `/dashboard/ai-agents/add/deploy-1/${id}`,
		addDeployment3: (id: string | number) => `/dashboard/ai-agents/add/deploy-3/${id}`,

		showRunsCard3: (agentId: string) => `/dashboard/ai-agents/runs-3/${agentId}`,
		showRunNodesCard3: (rundId: string, agentId: string) =>
			`/dashboard/ai-agents/runs-3/${rundId}/nodes/${agentId}`,
		showNodeLogsTable3: (rundId: string, nodeId: string, agentId: string) =>
			`/dashboard/ai-agents/runs-3/${rundId}/node-logs/${nodeId}/${agentId}`,

		conversations: (agentId: string) => `/dashboard/ai-agents/conversation/${agentId}`,
		conversationDetails: (agentId: string, messageId: string) =>
			`/dashboard/ai-agents/conversation/${agentId}/message/${messageId}`,

		template1_conversations: (agentId: string) => `/dashboard/ai-agents/template1conversation/${agentId}`,
		template1_conversationDetails: (agentId: string, messageId: string) =>
			`/dashboard/ai-agents/template1conversation/${agentId}/message/${messageId}`,
	},
	agentPerformance: "/dashboard/agent-performance",
	notFound: "/404",
};
Object.freeze(pagePaths);
