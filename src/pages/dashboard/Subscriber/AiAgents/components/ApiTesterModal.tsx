import { useEffect, useMemo, useState } from "react";
import {
	Box,
	Button,
	Card,
	CardContent,
	Dialog,
	DialogContent,
	DialogTitle,
	TextField,
	FormControl,
	Tab,
	Tabs,
	Typography,
} from "@mui/material";

import { generateIdempotencyKey } from "@/utils/idempotency";
import { useSupportAgentConversationMutation } from "@/store/api/hooksApi";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequestShape {
	method: HttpMethod;
	url: string;
}

interface ApiTesterModalProps {
	open: boolean;
	onClose: () => void;
	agentId: string;
	initialRequest?: ApiRequestShape;
	// persisted save for node
	onSubmit: () => Promise<void> | void;
}

function pretty(obj: any) {
	try {
		return JSON.stringify(obj, null, 2);
	} catch {
		return String(obj ?? "");
	}
}

const DEFAULT_CHAT_MESSAGE = "hi";
const DEFAULT_USER_NAME = "";

const generateSessionUserId = () => `user_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const formatPayload = (userId: string, message = DEFAULT_CHAT_MESSAGE, userName = DEFAULT_USER_NAME) =>
	JSON.stringify(
		{
			message,
			user_id: userId,
			user_name: userName,
		},
		null,
		4
	);

type ChatMessage = {
	id: string;
	role: "user" | "agent";
	content: string;
	meta?: {
		status?: string;
		escalation_level?: string;
		transfer_to_human?: boolean;
	};
};

const createDefaultMessages = (): ChatMessage[] => [
	{
		id: "intro",
		role: "agent",
		content: "Hi! Send a quick message to preview your AI agent's real response before sharing it.",
	},
];

const embedSnippet = `<script src="https://app-dev.bellagent.al/embed.js" data-bot-slug="73831150-4886-475-0162-aed875c4b32b" data-agent-id="73a31150-4806-475c-8f62-aed875c4032b" data-agent-name="shdfodata-widget-rathichat-hotfinder"></script>`;

export default function ApiTesterModal({ open, onClose, agentId, initialRequest, onSubmit }: ApiTesterModalProps) {
	const [method, setMethod] = useState<HttpMethod>("POST");
	const [url, setUrl] = useState("");
	const [sessionUserId, setSessionUserId] = useState(generateSessionUserId());
	const [bodyText, setBodyText] = useState(() => formatPayload(sessionUserId));
	const [activeTab, setActiveTab] = useState<"basic" | "advanced">("basic");
	const [messages, setMessages] = useState<ChatMessage[]>(createDefaultMessages());
	const [chatInput, setChatInput] = useState(DEFAULT_CHAT_MESSAGE);
	const [copyLabel, setCopyLabel] = useState("Copy Code");
	const [sendConversation, { isLoading: isSendingConversation }] = useSupportAgentConversationMutation();

	const [sending, setSending] = useState(false);
	const [respMeta, setRespMeta] = useState<{ status?: number; ok?: boolean; timeMs?: number; sizeBytes?: number }>(
		{}
	);
	const [respBody, setRespBody] = useState<any>(null);

	useEffect(() => {
		if (!open) return;
		const newUserId = generateSessionUserId();
		const req = initialRequest || {
			method: "POST" as const,
			url: "",
			headers: { "Content-Type": "application/json" },
			body: {},
		};
		setMethod(req.method);
		setUrl(req.url || "");
		setRespMeta({});
		setRespBody(null);
		setSessionUserId(newUserId);
		setBodyText(formatPayload(newUserId));
		setMessages(createDefaultMessages());
		setChatInput(DEFAULT_CHAT_MESSAGE);
		setCopyLabel("Copy Code");
	}, [open, initialRequest]);

	const handleSubmit = async () => {
		//api call
		try {
			setSending(true); // ← loader ON
			await onSubmit();
		} finally {
			setSending(false); // ← loader OFF
		}
	};

	const parsedBody = useMemo(() => {
		try {
			return JSON.parse(bodyText || "{}");
		} catch {
			return bodyText;
		}
	}, [bodyText]);

	const humanSize = (n?: number) => {
		if (!n && n !== 0) return "";
		const kb = n / 1024;
		return kb < 1024 ? `${kb.toFixed(2)} KB` : `${(kb / 1024).toFixed(2)} MB`;
	};

	async function handleSend() {
		setSending(true);
		setRespMeta({});
		setRespBody(null);
		const t0 = performance.now();
		try {
			const headers: Record<string, string> = {};
			if (method !== "GET" && method !== "DELETE") {
				headers["Content-Type"] = "application/json";
				headers["Idempotency-Key"] = generateIdempotencyKey();
			}
			const init: RequestInit = {
				method,
				headers,
				body: method === "GET" || method === "DELETE" ? undefined : JSON.stringify(parsedBody),
			};
			const r = await fetch(url, init);
			const timeMs = performance.now() - t0;
			const ct = r.headers.get("content-type") || "";
			const text = await r.text();
			const sizeBytes = new TextEncoder().encode(text).length;
			const body = ct.includes("application/json")
				? (() => {
						try {
							return JSON.parse(text);
						} catch {
							return text;
						}
					})()
				: text;
			setRespMeta({ status: r.status, ok: r.ok, timeMs, sizeBytes });
			setRespBody(body);
		} catch (e: any) {
			const timeMs = performance.now() - t0;
			setRespMeta({ status: undefined, ok: false, timeMs, sizeBytes: undefined });
			setRespBody({ error: e?.message || String(e) });
		} finally {
			setSending(false);
		}
	}

	const handleCopy = async () => {
		try {
			await navigator.clipboard?.writeText(embedSnippet);
			setCopyLabel("Copied!");
			setTimeout(() => setCopyLabel("Copy Code"), 2000);
		} catch {
			setCopyLabel("Copy failed");
			setTimeout(() => setCopyLabel("Copy Code"), 2000);
		}
	};

	const handleChatSend = async () => {
		const trimmed = chatInput.trim();
		if (!trimmed) return;
		const outgoing: ChatMessage = { id: `user-${Date.now()}`, role: "user", content: trimmed };
		setMessages((prev) => [...prev, outgoing]);
		setChatInput("");
		try {
			const response = await sendConversation({
				agentId,
				payload: {
					message: trimmed,
					user_id: sessionUserId,
					user_name: DEFAULT_USER_NAME,
				},
			}).unwrap();
			setMessages((prev) => [
				...prev,
				{
					id: `agent-${Date.now()}`,
					role: "agent",
					content: response.response,
					meta: {
						status: response.status,
						escalation_level: response.escalation_level,
						transfer_to_human: response.transfer_to_human,
					},
				},
			]);
		} catch (error: any) {
			const message = error?.data?.message || error?.message || "Unable to fetch response.";
			setMessages((prev) => [
				...prev,
				{
					id: `agent-error-${Date.now()}`,
					role: "agent",
					content: message,
				},
			]);
		}
	};

	const renderBasicTab = () => (
		<Box display="flex" flexDirection="column" gap={3}>
			<Box textAlign="center">
				<Typography variant="h5" fontWeight={600}>
					Share Your Agent
				</Typography>
				<Typography variant="body2" color="text.secondary">
					Add your agent to your website and/or experience the same chat.
				</Typography>
			</Box>
			<Box
				sx={{
					display: "grid",
					gap: 3,
					gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
				}}
			>
				<Card variant="outlined" sx={{ borderRadius: 3, boxShadow: "none" }}>
					<CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
						<Typography variant="h6">Chat Widget</Typography>
						<Typography variant="body2" color="text.secondary">
							Embed your agent as a chat widget on any landing page.
						</Typography>
						<Box
							component="pre"
							sx={{
								bgcolor: "grey.100",
								color: "text.primary",
								fontSize: 12,
								borderRadius: 2,
								p: 2,
								maxHeight: 180,
								overflow: "auto",
								fontFamily: "monospace",
							}}
						>
							{embedSnippet}
						</Box>
						<Button variant="contained" size="large" onClick={handleCopy}>
							{copyLabel}
						</Button>
					</CardContent>
				</Card>

				<Card
					variant="outlined"
					sx={{ borderRadius: 3, boxShadow: "none", display: "flex", flexDirection: "column" }}
				>
					<CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 2 }}>
						<Typography variant="h6">Live Conversation</Typography>
						<Typography variant="body2" color="text.secondary">
							Preview what the experience looks like for visitors chatting with your agent.
						</Typography>
						<Box
							sx={{
								flexGrow: 1,
								bgcolor: "grey.50",
								borderRadius: 2,
								p: 2,
								display: "flex",
								flexDirection: "column",
								gap: 1.5,
								overflow: "hidden",
							}}
						>
							<Box sx={{ flexGrow: 1, overflowY: "auto", pr: 1 }}>
								{messages.map((msg) => (
									<Box
										key={msg.id}
										sx={{
											display: "flex",
											justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
											mb: 1,
										}}
									>
										<Box
											sx={{
												bgcolor: msg.role === "user" ? "primary.main" : "common.white",
												color: msg.role === "user" ? "primary.contrastText" : "text.primary",
												border: msg.role === "agent" ? "1px solid" : "none",
												borderColor: "grey.200",
												px: 1.5,
												py: 1,
												borderRadius: 2,
												maxWidth: "85%",
												boxShadow:
													msg.role === "agent" ? "0px 1px 2px rgba(0,0,0,0.08)" : "none",
											}}
										>
											<Typography variant="body2">{msg.content}</Typography>
											{msg.role === "agent" && msg.meta && (
												<Typography
													variant="caption"
													color="text.secondary"
													sx={{ display: "block", mt: 0.5 }}
												>
													Transfer to human: {msg.meta.transfer_to_human ? "Yes" : "No"}
												</Typography>
											)}
										</Box>
									</Box>
								))}
							</Box>
							<Box display="flex" gap={1}>
								<TextField
									fullWidth
									placeholder="Type a message..."
									size="small"
									value={chatInput}
									onChange={(e) => setChatInput(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === "Enter" && !e.shiftKey) {
											e.preventDefault();
											void handleChatSend();
										}
									}}
									disabled={isSendingConversation}
								/>
								<Button
									variant="contained"
									onClick={() => void handleChatSend()}
									disabled={!chatInput.trim() || isSendingConversation}
								>
									{isSendingConversation ? "Sending..." : "Send"}
								</Button>
							</Box>
						</Box>
					</CardContent>
				</Card>
			</Box>
		</Box>
	);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>API Tester</DialogTitle>
			<DialogContent className="!pt-1.5">
				<Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
					<Tabs value={activeTab} onChange={(_, val) => setActiveTab(val)}>
						<Tab label="Basic" value="basic" />
						<Tab label="Advanced" value="advanced" />
					</Tabs>
				</Box>
				{activeTab === "basic" ? (
					renderBasicTab()
				) : (
					<div className="space-y-3">
						<div className="flex gap-3 items-center">
							<FormControl size="small" sx={{ minWidth: 140 }}>
								<TextField label="Method" value={method} disabled={true} fullWidth size="small" />
							</FormControl>
							<TextField
								fullWidth
								size="small"
								label="URL"
								value={url}
								disabled={true}
								onChange={(e) => setUrl(e.target.value)}
								placeholder="https://api.example.com/endpoint"
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-12">
							<div>
								{method !== "GET" && method !== "DELETE" && (
									<>
										<Typography variant="subtitle2" sx={{ mt: 0, mb: 1 }}>
											Body
										</Typography>
										<TextField
											multiline
											minRows={8}
											fullWidth
											value={bodyText}
											onChange={(e) => setBodyText(e.target.value)}
										/>
									</>
								)}
							</div>

							<div>
								<Typography variant="subtitle2" sx={{ mb: 1 }}>
									Response
								</Typography>
								<div className="rounded border p-2">
									<pre className="text-xs whitespace-pre-wrap break-words max-h-[360px] overflow-auto">
										{pretty(respBody)}
									</pre>
								</div>
								<div className="text-sm mb-2">
									{respMeta.status !== undefined ? (
										<strong>
											Status : {respMeta.status} {respMeta.ok ? "OK" : ""} <br />
											Size : {humanSize(respMeta.sizeBytes)} <br />
											Time : {(respMeta.timeMs ?? 0).toFixed(2)} ms <br />
										</strong>
									) : (
										<span className="text-xs text-gray-500 dark:text-gray-300">
											No response yet
										</span>
									)}
								</div>
							</div>
						</div>
						<div className="flex gap-4 items-center justify-between mt-4">
							<button onClick={handleSend} disabled={!url || sending} className="site-btn">
								Send
							</button>
							<div className="flex gap-4 items-center">
								<button
									type="button"
									className="site-btn border-btn gray v2 md danger"
									onClick={onClose}
								>
									Cancel
								</button>
								<button
									type="button"
									className="site-btn md flex items-center gap-2 relative min-h-[44px]"
									onClick={handleSubmit}
									disabled={sending}
								>
									{sending && <div className="btn-spin"></div>}
									{sending ? "Saving…" : "Save & Next"}
								</button>
							</div>
						</div>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
