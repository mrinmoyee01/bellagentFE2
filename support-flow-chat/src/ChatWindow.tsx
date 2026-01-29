import { Alert, Box, Button, CircularProgress, Divider, Paper, TextField, Typography } from "@mui/material";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEffect, useMemo, useRef, useState } from "react";
import { LinkRenderer } from "@/components/LinkRenderer";

import { DEFAULT_CHAT_INPUT, type ChatMessage, useAgentChatSession } from "@/features/chat/useAgentChatSession";
import { envConfig } from "@/configs/env";

export interface ChatWindowProps {
	agentId: string;
	agentName?: string;
	botSlug?: string | null;
	pageUrl?: string | null;
}

const Bubble = ({ message }: { message: ChatMessage }) => {
	const isUser = message.role === "user";
	return (
		<Box sx={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start" }}>
			<Box
				sx={{
					maxWidth: "85%",
					px: 1.5,
					py: 1,
					bgcolor: isUser ? "grey.200" : "primary.main",
					color: isUser ? "text.primary" : "primary.contrastText",
					borderRadius: 2,
					border: isUser ? "none" : "1px solid",
					borderColor: "grey.200",
					boxShadow: "none",
					"& p": { m: 0 },
					"& a": { color: "inherit" },
				}}
			>
				<Typography component="div" variant="body2" sx={{ wordBreak: "break-word" }}>
					<ReactMarkdown
						remarkPlugins={[remarkGfm]}
						components={{
							a: LinkRenderer,
						}}
					>
						{message.content}
					</ReactMarkdown>
				</Typography>
			</Box>
		</Box>
	);
};

export default function ChatWindow({ agentId, agentName: initialAgentName }: ChatWindowProps) {
	const [inputValue, setInputValue] = useState(DEFAULT_CHAT_INPUT);
	const [isLoading, setIsLoading] = useState(true);
	const [dynamicAgentName, setDynamicAgentName] = useState<string | null>(null);

	const heading = useMemo(
		() => dynamicAgentName || initialAgentName || "AI Support Agent",
		[dynamicAgentName, initialAgentName]
	);

	const { messages, isSending, sendMessage } = useAgentChatSession({
		agentId,
		agentName: heading,
		initialAssistantText: `You're chatting with ${heading}. Ask anything to get started.`,
	});

	const messagesEndRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		let cancelled = false;

		const fetchName = async () => {
			if (!agentId) {
				if (!cancelled) setIsLoading(false);
				return;
			}
			try {
				const r = await fetch(`${envConfig.API_BASE_URL}public/agents/${agentId}/name`);
				if (r.ok) {
					const json = await r.json();
					if (json.success && json.data?.name) {
						if (!cancelled) setDynamicAgentName(json.data.name);
					}
				}
			} catch (e) {
				console.warn("Failed to fetch agent name", e);
			} finally {
				if (!cancelled) {
					setIsLoading(false);
					window.parent.postMessage({ type: "bellagent-chat-ready" }, "*");
				}
			}
		};

		fetchName();

		return () => {
			cancelled = true;
		};
	}, [agentId]);

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
		if (!isLoading) {
			window.parent.postMessage({ type: "bellagent-chat-ready" }, "*");
		}
	}, [messages, isSending, isLoading]);

	const lastMessage = messages[messages.length - 1];
	const isTransferredToHuman = lastMessage?.meta?.transfer_to_human === true;
	const canSend = inputValue.trim().length > 0 && !isTransferredToHuman;

	if (!agentId) {
		return (
			<Alert severity="error" variant="outlined" sx={{ maxWidth: 420 }}>
				Missing agent configuration. Please verify the embed script includes a valid <code>data-agent-id</code>.
			</Alert>
		);
	}

	const handleSend = async () => {
		if (!canSend) return;
		const message = inputValue;
		setInputValue("");
		try {
			await sendMessage(message);
		} catch {
			// error already surfaced inside the chat list
		}
	};

	if (isLoading) {
		return (
			<Paper
				elevation={6}
				sx={{
					width: "100%",
					maxWidth: 420,
					height: { xs: "90vh", sm: 600 },
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					borderRadius: 4,
					overflow: "hidden",
				}}
			>
				<CircularProgress />
			</Paper>
		);
	}

	return (
		<Paper
			elevation={6}
			sx={{
				width: "100%",
				maxWidth: 420,
				height: { xs: "90vh", sm: 600 },
				display: "flex",
				flexDirection: "column",
				borderRadius: 4,
				overflow: "hidden",
			}}
		>
			<Box
				sx={{
					px: 3,
					py: 2.5,
					bgcolor: "primary.main",
					color: "primary.contrastText",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				<div>
					<Typography variant="h6" fontWeight={600}>
						{heading}
					</Typography>
				</div>
			</Box>

			<Divider />

			<Box
				sx={{
					flexGrow: 1,
					overflowY: "auto",
					px: 3,
					py: 2,
					gap: 1.5,
					display: "flex",
					flexDirection: "column",
					bgcolor: "background.default",
				}}
			>
				{messages.map((msg) => (
					<Bubble key={msg.id} message={msg} />
				))}
				{isSending && (
					<Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.secondary", mt: 1 }}>
						<CircularProgress size={16} thickness={6} />
						<Typography variant="caption">Bellagent is typing…</Typography>
					</Box>
				)}
				<div ref={messagesEndRef} />
			</Box>

			<Divider />

			<Box sx={{ p: 2, display: "flex", gap: 1 }}>
				<TextField
					fullWidth
					size="small"
					value={inputValue}
					onChange={(e) => setInputValue(e.target.value)}
					placeholder={isTransferredToHuman ? "Transferred to human support" : "Type a message…"}
					disabled={isTransferredToHuman}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();
							void handleSend();
						}
					}}
				/>
				<Button
					variant="contained"
					disableElevation
					disabled={!canSend || isSending || isTransferredToHuman}
					onClick={() => void handleSend()}
				>
					{isSending ? "Sending…" : "Send"}
				</Button>
			</Box>

			<Divider />

			<Box
				sx={{
					textAlign: "center",
					py: 1.5,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					gap: 0.5,
				}}
			>
				<Typography variant="caption" color="text.secondary">
					Powered by
				</Typography>
				<img src="/images/bellagent-logo.svg" alt="Bellagent Logo" style={{ height: "14px", width: "auto" }} />
			</Box>
		</Paper>
	);
}
