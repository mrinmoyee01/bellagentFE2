// API layer for the chatbot iframe app.
// NOTE: No direct use of import.meta.env here—pull config from env.ts.
import { apiUrl, apiUrlWithQuery } from "./env";

export type Role = "user" | "assistant";

export interface Message {
	role: Role;
	text: string;
	ts: number /* test */;
}

export interface BootstrapResponse {
	bot: BotMeta;
	questions: string[];
}

export interface BotMeta {
	name: string;
	description?: string;
	brandColor?: string;
}

export interface NextQuestionResponse {
	nextQuestion: string | null;
}

export interface SaveTranscriptRequest {
	threadKey: string;
	pageUrl: string;
	transcript: Message[];
}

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
			chatBotConfig?: any; // keep flexible; UI may evolve
			[k: string]: unknown;
		};
	};
}

export type CustomizeChatConfig = CustomizeChatApiResponse["data"]["config"];

// Minimal idempotency helper (scoped to chatbot bundle)
const _idemCache = new Map<string, string>();
function generateCorrelationId(): string {
	try {
		if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	} catch {}
	const rnd = (len = 8) => Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join("");
	return `${rnd(8)}-${rnd(4)}-${rnd(4)}-${rnd(4)}-${rnd(12)}`.toLowerCase();
}

function generateIdempotencyKey(): string {
	try {
		if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	} catch {}
	const rnd = (len = 8) => Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join("");
	return `${rnd(8)}-${rnd(4)}-${rnd(4)}-${rnd(4)}-${rnd(12)}`.toLowerCase();
}
function getOrCreateKey(op: string, dedupeId?: string | null): string {
	const k = `${op}:${dedupeId || "na"}`;
	if (_idemCache.has(k)) return _idemCache.get(k)!;
	const v = generateIdempotencyKey();
	_idemCache.set(k, v);
	// optional TTL eviction could be added here if needed
	return v;
}

export async function bootstrap(botSlug: string, threadKey: string, pageUrlStr: string): Promise<BootstrapResponse> {
	const r = await fetch(apiUrlWithQuery(`/bootstrap`, { bot: botSlug, thread: threadKey, page: pageUrlStr }));
	if (!r.ok) throw new Error(`bootstrap failed (${r.status})`);
	return r.json();
}

export async function nextQuestion(botSlug: string, answersCount: number): Promise<NextQuestionResponse> {
	const r = await fetch(apiUrlWithQuery(`/next-question`, { bot: botSlug, answersCount: String(answersCount) }));
	if (!r.ok) throw new Error(`next-question failed (${r.status})`);
	return r.json();
}

export async function saveTranscript(botSlug: string, req: SaveTranscriptRequest) {
	const r = await fetch(apiUrl(`/save-transcript/${encodeURIComponent(botSlug)}`), {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			// Use a deterministic key per (botSlug + threadKey) so quick retries don't duplicate
			"Idempotency-Key": getOrCreateKey("save-transcript", `${botSlug}:${req.threadKey}`),
			"X-Correlation-Id": generateCorrelationId(),
			"X-Case-Tag": `chatbot:save-transcript:${botSlug}`,
		},
		body: JSON.stringify(req),
	});
	if (!r.ok) throw new Error(`save-transcript failed (${r.status})`);
	return r.json();
}

// -----------------------------
// New: Integration App (data-feed) + Conversation by flow-run
// -----------------------------
export interface DataFeedPayload {
	customer: { id: string; name: string };
	sender_app: { id: string; key: string; name: string };
	sender_data: { session_id: string; phone: string | null; message: string };
}

export interface ApiEnvelope<T> {
	success: boolean;
	message: string;
	data: T;
}

export type DataFeedResponse = ApiEnvelope<{
	agentId?: string;
	agentName?: string;
	inboundMessageId?: string;
	flowRunId?: string;
	// fallback possible shape
	flowRun?: { id: string };
	message?: string;
}>;

export async function postDataFeed(payload: DataFeedPayload): Promise<DataFeedResponse> {
	const r = await fetch(apiUrl(`/integration-app/v2/data-feed-chatbot`), {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			// Deterministic idempotency key per (customer.id + sender_app.key + email + message)
			"Idempotency-Key": getOrCreateKey(
				"data-feed-chatbot", // keeping the same key prefix for idempotency as it is logically the same action, or could be "data-feed-chatbot-v2" if we want distinct. Let's keep the string here as "data-feed-chatbot" but the URL is updated.
				[
					payload?.customer?.id,
					payload?.sender_app?.key,
					payload?.sender_data?.session_id,
					payload?.sender_data?.message?.slice(0, 64),
				]
					.filter(Boolean)
					.join("|")
			),
			"X-Correlation-Id": generateCorrelationId(),
			"X-Case-Tag": `chatbot:data-feed-chatbot:${payload?.sender_app?.key || "unknown"}`,
		},
		body: JSON.stringify(payload),
	});
	if (!r.ok) throw new Error(`data-feed-chatbot failed (${r.status})`);
	return r.json();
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
export async function fetchCustomizeChatV2(agentId: string): Promise<CustomizeChatApiResponse["data"] | null> {
	const url = apiUrlWithQuery(`/template-engine/agent-nodes/public/${encodeURIComponent(agentId)}/customize-chat`);
	const r = await fetch(url, { method: "GET", credentials: "omit" });
	if (!r.ok) {
		console.warn("fetchCustomizeChat failed:", r.status, url);
		return null;
	}
	const json = await r.json();
	if (!json?.success || !json?.data) return null;
	return json.data;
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
