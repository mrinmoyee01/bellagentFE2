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
	message?: string;
}

export interface UseAgentChatSessionOptions {
	agentId: string;
	agentName?: string;
	baseUrl?: string;
	initialAssistantText?: string;
	userName?: string;
	useV2?: boolean;
	pageUrl?: string;
	persistSessionKey?: string;
	enabled?: boolean;
}

export const DEFAULT_CHAT_INPUT = "hi";

const DEFAULT_USER_NAME = "";

const createInitialMessages = (customText?: string): ChatMessage[] => {
	if (!customText) return [];
	return [
		{
			id: "intro",
			role: "agent",
			content: customText,
		},
	];
};

const generateSessionUserId = () => `user_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function useAgentChatSession({
	agentId,
	agentName,
	baseUrl,
	initialAssistantText,
	userName = DEFAULT_USER_NAME,
	useV2 = false,
	pageUrl = typeof window !== "undefined" ? window.location.href : "",
	persistSessionKey,
	enabled = true,
}: UseAgentChatSessionOptions) {
	const [sessionUserId, setSessionUserId] = useState(() => {
		if (persistSessionKey && typeof window !== "undefined") {
			const saved = localStorage.getItem(persistSessionKey);
			if (saved) return saved;
		}
		const newId = generateSessionUserId();
		if (persistSessionKey && typeof window !== "undefined") {
			localStorage.setItem(persistSessionKey, newId);
		}
		return newId;
	});
	const [inboundMessageId, setInboundMessageId] = useState<string | undefined>(undefined);
	const [messages, setMessages] = useState<ChatMessage[]>(() =>
		createInitialMessages(useV2 ? "" : initialAssistantText)
	);
	const [isSending, setIsSending] = useState(false);

	const normalizedBaseUrl = useMemo(() => (baseUrl || envConfig.API_BASE_URL).replace(/\/+$/, ""), [baseUrl]);

	const resetSession = useCallback(
		(forceNew = false) => {
			let newSession = generateSessionUserId();
			if (!forceNew && persistSessionKey && typeof window !== "undefined") {
				const saved = localStorage.getItem(persistSessionKey);
				if (saved) {
					newSession = saved;
				} else {
					localStorage.setItem(persistSessionKey, newSession);
				}
			} else if (forceNew && persistSessionKey && typeof window !== "undefined") {
				localStorage.setItem(persistSessionKey, newSession);
			}

			setSessionUserId(newSession);
			setInboundMessageId(undefined);
			setMessages(createInitialMessages(useV2 ? "" : initialAssistantText));
			return newSession;
		},
		[initialAssistantText, useV2, persistSessionKey]
	);

	useEffect(() => {
		let cancelled = false;
		const initChat = async () => {
			const sid = resetSession();
			if (!useV2 || !agentId || !enabled) return;

			// V2 Initial message fetching
			try {
				const body = {
					customer: { id: agentId, name: agentName || "AI Agent" },
					sender_app: { id: new URL(pageUrl).origin, key: "chatbot", name: "Chatbot" },
					sender_data: { session_id: sid, phone: null, message: "" },
				};
				const resp = await fetch(`${normalizedBaseUrl}/integration-app/v2/data-feed-chatbot`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						"Idempotency-Key": generateIdempotencyKey(),
						"X-Correlation-Id": generateIdempotencyKey(),
						"X-Case-Tag": `chatbot:data-feed-chatbot:${body.sender_app.key}`,
					},
					body: JSON.stringify(body),
				});
				const json = await resp.json();
				if (!resp.ok || !json?.success) return;

				const responseText = json.data?.message;
				if (responseText && !cancelled) {
					setMessages([{ id: `agent-${Date.now()}`, role: "agent", content: responseText }]);
				}
			} catch (e) {
				console.warn("api initial message load error", e);
			}
		};
		void initChat();

		return () => {
			cancelled = true;
		};
	}, [agentId, resetSession, useV2, agentName, pageUrl, normalizedBaseUrl]);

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
				let url = `${normalizedBaseUrl}/hooks/inbound/${agentId}`;
				let headers: Record<string, string> = {
					"Content-Type": "application/json",
					"Idempotency-Key": generateIdempotencyKey(),
				};
				let requestBody: any = {
					message: trimmed,
					user_id: sessionUserId,
					user_name: userName,
				};
				if (inboundMessageId) {
					requestBody.inboundMessageId = inboundMessageId;
				}

				if (useV2) {
					url = `${normalizedBaseUrl}/integration-app/v2/data-feed-chatbot`;
					requestBody = {
						customer: { id: agentId, name: agentName || "AI Agent" },
						sender_app: { id: new URL(pageUrl).origin, key: "chatbot", name: "Chatbot" },
						sender_data: { session_id: sessionUserId, phone: null, message: trimmed },
					};
					headers["X-Correlation-Id"] = generateIdempotencyKey();
					headers["X-Case-Tag"] = `chatbot:data-feed-chatbot:${requestBody.sender_app.key}`;
				}

				const resp = await fetch(url, {
					method: "POST",
					headers,
					body: JSON.stringify(requestBody),
				});
				const json = (await resp.json()) as ApiResponse<AgentResponsePayload>;
				if (!resp.ok || !json?.success) {
					throw new Error(json?.message || `Request failed (${resp.status})`);
				}

				const data = json.data;
				// Handle both new and old response structures
				const responseText = useV2 ? data?.message : data.aiResponse?.response || data.response;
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
		[agentId, normalizedBaseUrl, sessionUserId, userName, inboundMessageId, useV2, agentName, pageUrl]
	);

	return { messages, isSending, sessionUserId, sendMessage, resetSession };
}
