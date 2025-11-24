import { useCallback, useEffect, useMemo, useState } from "react";

import { envConfig } from "@/configs/env";
import type { ApiResponse } from "@/types";
import { generateIdempotencyKey } from "@/utils/idempotency";

export type ChatRole = "user" | "agent";

export interface ChatMessage {
	id: string;
	role: ChatRole;
	content: string;
	meta?: {
		status?: string;
		escalation_level?: string;
		transfer_to_human?: boolean;
	};
}

export interface AgentResponsePayload {
	status: string;
	response: string;
	escalation_level: string;
	transfer_to_human: boolean;
}

export interface UseAgentChatSessionOptions {
	agentId: string;
	agentName?: string;
	baseUrl?: string;
	initialAssistantText?: string;
	userName?: string;
}

export const DEFAULT_CHAT_INPUT = "hi";

const DEFAULT_USER_NAME = "";

const createInitialMessages = (agentName?: string, customText?: string): ChatMessage[] => [
	{
		id: "intro",
		role: "agent",
		content:
			customText ||
			`You're chatting with ${agentName || "our AI assistant"}. Send a quick question to preview the real response.`,
	},
];

const generateSessionUserId = () => `user_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function useAgentChatSession({
	agentId,
	agentName,
	baseUrl,
	initialAssistantText,
	userName = DEFAULT_USER_NAME,
}: UseAgentChatSessionOptions) {
	const [sessionUserId, setSessionUserId] = useState(generateSessionUserId);
	const [messages, setMessages] = useState<ChatMessage[]>(() =>
		createInitialMessages(agentName, initialAssistantText)
	);
	const [isSending, setIsSending] = useState(false);

	const normalizedBaseUrl = useMemo(() => (baseUrl || envConfig.API_BASE_URL).replace(/\/+$/, ""), [baseUrl]);

	const resetSession = useCallback(() => {
		setSessionUserId(generateSessionUserId());
		setMessages(createInitialMessages(agentName, initialAssistantText));
	}, [agentName, initialAssistantText]);

	useEffect(() => {
		resetSession();
	}, [agentId, resetSession]);

	const sendMessage = useCallback(
		async (rawMessage: string) => {
			const trimmed = rawMessage.trim();
			if (!trimmed) return null;

			const outgoing: ChatMessage = {
				id: `user-${Date.now()}`,
				role: "user",
				content: trimmed,
			};
			setMessages((prev) => [...prev, outgoing]);
			setIsSending(true);

			try {
				const resp = await fetch(`${normalizedBaseUrl}/hooks/inbound/${agentId}`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						"Idempotency-Key": generateIdempotencyKey(),
					},
					body: JSON.stringify({
						message: trimmed,
						user_id: sessionUserId,
						user_name: userName,
					}),
				});
				const json = (await resp.json()) as ApiResponse<AgentResponsePayload>;
				if (!resp.ok || !json?.success) {
					throw new Error(json?.message || `Request failed (${resp.status})`);
				}
				setMessages((prev) => [
					...prev,
					{
						id: `agent-${Date.now()}`,
						role: "agent",
						content: json.data.response,
						meta: {
							status: json.data.status,
							escalation_level: json.data.escalation_level,
							transfer_to_human: json.data.transfer_to_human,
						},
					},
				]);
				return json.data;
			} catch (error) {
				const fallback =
					error instanceof Error
						? error.message
						: typeof error === "string"
							? error
							: "Unable to fetch response.";
				setMessages((prev) => [
					...prev,
					{
						id: `agent-error-${Date.now()}`,
						role: "agent",
						content: fallback,
					},
				]);
				throw error;
			} finally {
				setIsSending(false);
			}
		},
		[agentId, normalizedBaseUrl, sessionUserId, userName]
	);

	return { messages, isSending, sessionUserId, sendMessage, resetSession };
}
