const API = (import.meta.env.VITE_API_BASE as string) || 'http://localhost:4000/api';

export type Role = 'user' | 'assistant';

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

export async function bootstrap(botSlug: string, threadKey: string, pageUrl: string): Promise<BootstrapResponse> {
    const r = await fetch(
        `${API}/threads/${encodeURIComponent(botSlug)}/thread?threadKey=${encodeURIComponent(threadKey)}&pageUrl=${encodeURIComponent(pageUrl)}`
    );
    if (!r.ok) throw new Error('Failed to bootstrap');
    return r.json();
}

export async function nextQuestion(botSlug: string, answersCount: number): Promise<{ nextQuestion?: string }> {
    const r = await fetch(`${API}/threads/${encodeURIComponent(botSlug)}/thread`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answersCount }),
    });
    if (!r.ok) throw new Error('Failed to get next question');
    return r.json();
}

export async function saveTranscript(
    botSlug: string,
    payload: { threadKey: string; pageUrl: string; transcript: Message[] }
) {
    const r = await fetch(`${API}/threads/${encodeURIComponent(botSlug)}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!r.ok) throw new Error('Failed to save transcript');
    return r.json();
}
