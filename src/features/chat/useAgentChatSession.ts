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
		end_chat?: boolean;
	};
}

export interface AgentResponsePayload {
	status?: string;
	response?: string;
	escalation_level?: string;
	transfer_to_human?: boolean;
	end_chat?: boolean;
	inboundMessageId?: string;
	aiResponse?: {
		status: string;
		response: string;
		escalation_level?: string;
		transfer_to_human: boolean;
		end_chat: boolean;
	};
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
			`You're chatting with ${agentName || "our AI Agent"}. Send a quick question to preview the real response.`,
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
	const [inboundMessageId, setInboundMessageId] = useState<string | undefined>(undefined);
	const [messages, setMessages] = useState<ChatMessage[]>(() =>
		createInitialMessages(agentName, initialAssistantText)
	);
	const [isSending, setIsSending] = useState(false);

	const normalizedBaseUrl = useMemo(() => (baseUrl || envConfig.API_BASE_URL).replace(/\/+$/, ""), [baseUrl]);

	const resetSession = useCallback(() => {
		setSessionUserId(generateSessionUserId());
		setInboundMessageId(undefined);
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
				const body: any = {
					message: trimmed,
					user_id: sessionUserId,
					user_name: userName,
				};
				if (inboundMessageId) {
					body.inboundMessageId = inboundMessageId;
				}

				const resp = await fetch(`${normalizedBaseUrl}/hooks/inbound/${agentId}`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						"Idempotency-Key": generateIdempotencyKey(),
					},
					body: JSON.stringify(body),
				});
				const json = (await resp.json()) as ApiResponse<AgentResponsePayload>;
				if (!resp.ok || !json?.success) {
					throw new Error(json?.message || `Request failed (${resp.status})`);
				}

				const data = json.data;
				// Handle both new and old response structures
				const responseText = data.aiResponse?.response || data.response;
				const status = data.aiResponse?.status || data.status;
				const escalationLevel = data.aiResponse?.escalation_level || data.escalation_level;
				const transferToHuman = data.aiResponse?.transfer_to_human ?? data.transfer_to_human;
				const endChat = data.aiResponse?.end_chat ?? data.end_chat;

				if (data.inboundMessageId) {
					setInboundMessageId(data.inboundMessageId);
				}

				if (!responseText) {
					throw new Error("Empty response from agent");
				}

				setMessages((prev) => [
					...prev,
					{
						id: `agent-${Date.now()}`,
						role: "agent",
						content: responseText,
						meta: {
							status: status,
							escalation_level: escalationLevel,
							transfer_to_human: transferToHuman,
							end_chat: endChat,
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
		[agentId, normalizedBaseUrl, sessionUserId, userName, inboundMessageId]
	);

	return { messages, isSending, sessionUserId, sendMessage, resetSession };
}
