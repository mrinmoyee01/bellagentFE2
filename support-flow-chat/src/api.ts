import { envConfig } from "@/configs/env";

export interface AgentDetails {
	id: string;
	userId: string;
	name: string;
	description: string;
	profilePic: string | null;
	colorCode: string | null;
	integrationCustomerId: string;
	persona: string | null;
	isPublished: boolean;
	isDelete: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface NodeData {
	chatBotConfig?: string | unknown;
	completedModal?: string[];
	completedNodeId?: number;
	[key: string]: unknown;
}

export interface BotConfig {
	nodeData?: NodeData;
	chatBotConfig?: string | unknown;
}

export interface CustomizeChatData {
	id: string;
	template: {
		id: string;
		name: string;
		slug: string;
	};
	agent: AgentDetails;
	nodeOrder: number;
	isActive: boolean;
	config: BotConfig;
	createdAt: string;
	updatedAt: string;
}

export interface CustomizeChatApiResponse {
	success: boolean;
	message: string;
	data: CustomizeChatData;
}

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

export async function fetchCustomizeChat(agentId: string): Promise<CustomizeChatData | null> {
	const url = apiUrlWithQuery(`/template-engine/agent-nodes/public/${encodeURIComponent(agentId)}/customize-chat`);
	const r = await fetch(url, { method: "GET", credentials: "omit" });
	if (!r.ok) {
		console.warn("fetchCustomizeChat failed:", r.status, url);
		return null;
	}
	const json = (await r.json()) as CustomizeChatApiResponse;
	if (!json?.success || !json?.data) return null;
	return json.data;
}
