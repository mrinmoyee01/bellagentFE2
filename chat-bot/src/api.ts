// API layer for the chatbot iframe app.
// NOTE: No direct use of import.meta.env here—pull config from env.ts.
import { apiUrl, apiUrlWithQuery } from "./env";

export type Role = "user" | "assistant";

export interface Message {
  role: Role;
  text: string;
  ts: number;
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

export async function bootstrap(
  botSlug: string,
  threadKey: string,
  pageUrlStr: string
): Promise<BootstrapResponse> {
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
    headers: { "Content-Type": "application/json" },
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
  sender_data: { email: string; phone: string | null; message: string };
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
}>;

export async function postDataFeed(payload: DataFeedPayload): Promise<DataFeedResponse> {
  const r = await fetch(apiUrl(`/integration-app/data-feed`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error(`data-feed failed (${r.status})`);
  return r.json();
}

export type ConversationByFlowRun = ApiEnvelope<{
  id?: string;
  flowRun?: { id: string };
  inboundMessage?: { id: string };
  sendBy?: "user" | "system";
  message?: string;
  createdAt?: string;
} | null>;

export async function getConversationByFlowRun(flowRunId: string): Promise<ConversationByFlowRun> {
  const url = apiUrlWithQuery(`/template-engine/inbound-message-conversations/by-flow-run`, {
    flowRunId,
  });
  const r = await fetch(url);
  if (!r.ok) throw new Error(`by-flow-run failed (${r.status})`);
  return r.json();
}
