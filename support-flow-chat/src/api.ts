import { envConfig } from "@/configs/env";

export interface CustomizeChatApiResponse {
	success: boolean;
	message: string;
	data: {
		id: string;
		agent: {
			id: string;
			name: string;
			colorCode?: string | null;
			profilePic?: string | null;
			isPublished?: boolean;
		};
		nodeOrder: number;
		isActive: boolean;
		config: {
			nodeData?: Record<string, unknown>;
			chatBotConfig?: any;
			[k: string]: unknown;
		};
	};
}

export type CustomizeChatConfig = CustomizeChatApiResponse["data"]["config"];

function apiUrl(path: string): string {
	const baseUrl = envConfig.API_BASE_URL.replace(/\/+$/, "");
	const p = path.startsWith("/") ? path : `/${path}`;
	return `${baseUrl}${p}`;
}

function apiUrlWithQuery(path: string, params?: Record<string, string | number | boolean | undefined>) {
	const url = new URL(apiUrl(path));
	if (params) {
		for (const [k, v] of Object.entries(params)) {
			if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
		}
	}
	return url.toString();
}

export async function fetchCustomizeChat(agentId: string): Promise<CustomizeChatConfig | null> {
	const url = apiUrlWithQuery(`/template-engine/agent-nodes/public/${encodeURIComponent(agentId)}/customize-chat`);
	const r = await fetch(url, { method: "GET", credentials: "omit" });
	if (!r.ok) {
		console.warn("fetchCustomizeChat failed:", r.status, url);
		return null;
	}
	const json = (await r.json()) as CustomizeChatApiResponse;
	if (!json?.success || !json?.data?.config) return null;
	return json.data.config;
}

export async function getAgentName(agentId: string): Promise<string | null> {
	try {
		const r = await fetch(apiUrl(`/public/agents/${agentId}/name`));
		if (!r.ok) return null;
		const json = await r.json();
		return json.success ? json.data.name : null;
	} catch (e) {
		console.warn("getAgentName failed:", e);
		return null;
	}
}
