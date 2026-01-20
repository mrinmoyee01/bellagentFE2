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
	profile: {
		index: "/dashboard/profile",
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

		workflow: (mode: "add" | "edit", step: 0 | 1 | 2 | 3 | 4 | 5, id: string | number, templateId?: string) =>
			`/dashboard/ai-agents/${mode}/workflow-${step}/${id}${templateId ? `?templateId=${templateId}` : ""}`,

		// Generic deploy helper (covers addDeployment0/1/3)
		deploy: (mode: "add" | "edit", step: 0 | 1 | 2 | 3 | 4 | 5, id: string | number) =>
			`/dashboard/ai-agents/${mode}/deploy-${step}/${id}`,

		showRunsCard3: (agentId: string) => `/dashboard/ai-agents/runs-3/${agentId}`,
		showRunNodesCard3: (rundId: string, agentId: string) =>
			`/dashboard/ai-agents/runs-3/${rundId}/nodes/${agentId}`,
		// showNodeLogsTable3: (rundId: string, nodeId: string, agentId: string) =>
		// 	`/dashboard/ai-agents/runs-3/${rundId}/node-logs/${nodeId}/${agentId}`,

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
