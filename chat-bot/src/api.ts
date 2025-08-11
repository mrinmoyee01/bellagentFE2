// API layer for the chatbot iframe app.
// NOTE: No direct use of import.meta.env here—pull config from env.ts.

import { apiUrl, apiUrlWithQuery } from "./env";

export type Role = "user" | "assistant";

export interface Message {
    role: Role;
    text: string;
    ts: number;
}

export interface BotMeta {
    name: string;
    brandColor?: string;
}

export interface BootstrapResponse {
    bot: BotMeta;
    questions: string[];
}

export async function bootstrap(
    botSlug: string,
    threadKey: string,
    pageUrlStr: string
): Promise<BootstrapResponse> {
    const url = apiUrlWithQuery(`/threads/${encodeURIComponent(botSlug)}/thread`, {
        threadKey,
        pageUrl: pageUrlStr,
    });

    const r = await fetch(url);
    if (!r.ok) throw new Error(`Failed to bootstrap (${r.status})`);
    return r.json();
}

export async function nextQuestion(
    botSlug: string,
    answersCount: number
): Promise<{ nextQuestion?: string }> {
    const r = await fetch(apiUrl(`/threads/${encodeURIComponent(botSlug)}/thread`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answersCount }),
    });
    if (!r.ok) throw new Error(`Failed to get next question (${r.status})`);
    return r.json();
}

export async function saveTranscript(
    botSlug: string,
    payload: { threadKey: string; pageUrl: string; transcript: Message[] }
) {
    const r = await fetch(apiUrl(`/threads/${encodeURIComponent(botSlug)}/save`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!r.ok) throw new Error(`Failed to save transcript (${r.status})`);
    return r.json();
}
