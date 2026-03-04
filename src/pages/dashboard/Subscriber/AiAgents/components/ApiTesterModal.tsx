import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Dialog, DialogContent, DialogTitle, TextField, Tab, Tabs, DialogActions, Tooltip } from "@mui/material";
import { Loader2 } from "lucide-react";

import { envConfig } from "@/configs/env";
import { DEFAULT_CHAT_INPUT, useAgentChatSession } from "@/features/chat/useAgentChatSession";
import { generateIdempotencyKey } from "@/utils/idempotency";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequestShape {
	method: HttpMethod;
	url: string;
}

interface ApiTesterModalProps {
	open: boolean;
	onClose: () => void;
	agentId: string;
	agentName: string;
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

const formatPayload = (userId: string, message = DEFAULT_CHAT_INPUT, userName = "") =>
	JSON.stringify(
		{
			message,
			user_id: userId,
			user_name: userName,
			inboundMessageId: "",
		},
		null,
		4
	);

const DEFAULT_ASSISTANT_TEXT = "Hi! Send a quick message to preview your AI Agent's real response before sharing it.";

export default function ApiTesterModal({
	open,
	onClose,
	agentId,
	agentName,
	initialRequest,
	onSubmit,
}: ApiTesterModalProps) {
	const [method, setMethod] = useState<HttpMethod>("POST");
	const [url, setUrl] = useState("");
	const [bodyText, setBodyText] = useState("");
	const [activeTab, setActiveTab] = useState<"basic" | "advanced">("basic");
	const [chatInput, setChatInput] = useState(DEFAULT_CHAT_INPUT);
	const [copyLabel, setCopyLabel] = useState("Copy Code");

	const {
		messages,
		isSending: isChatSending,
		sessionUserId,
		sendMessage: sendChatMessage,
		resetSession,
	} = useAgentChatSession({
		agentId,
		initialAssistantText: DEFAULT_ASSISTANT_TEXT,
	});

	const [sending, setSending] = useState(false);
	const [respMeta, setRespMeta] = useState<{ status?: number; ok?: boolean; timeMs?: number; sizeBytes?: number }>(
		{}
	);
	const [respBody, setRespBody] = useState<any>(null);

	const messagesEndRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, isChatSending]);

	useEffect(() => {
		if (!open) return;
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
		resetSession();
		setChatInput(DEFAULT_CHAT_INPUT);
		setCopyLabel("Copy Code");
	}, [open, initialRequest, resetSession]);

	useEffect(() => {
		if (sessionUserId) {
			setBodyText(formatPayload(sessionUserId));
		}
	}, [sessionUserId]);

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

	const scriptSnippet = useMemo(() => {
		const baseUrl = envConfig.CURRENT_URL.replace(/\/$/, "");
		return `<script src="${baseUrl}/support-flow-chat.js" data-bot-slug="${agentId}" data-agent-id="${agentId}" data-agent-name="${agentName}" data-widget-path="/support-flow-chat/index.html"></script>`;
	}, [agentId]);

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
			await navigator.clipboard?.writeText(scriptSnippet);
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
		setChatInput("");
		try {
			await sendChatMessage(trimmed);
		} catch {
			// errors are surfaced in the conversation stream
		}
	};

	const renderBasicTab = () => {
		const lastMessage = messages[messages.length - 1];
		// ... existing code ...
		const disabledInput = lastMessage?.meta?.end_chat === true;

		return (
			<div className="flex flex-col">
				<div className="flex items-center justify-between w-full mb-6">
					<div className="flex flex-col items-center w-[390px] max-w-full mx-auto text-center">
						<span className="text-[18px] ledaing-[26px] font-semibold mt-10">Share Your Agent</span>
						<span className="text-[16px] leading-[24px] mt-4">
							Add your agent to your website and/or experience the same chat.
						</span>
						<div className="flex flex-wrap gap-3 mt-4 align-center justify-center">
							<button
								className="site-btn"
								onClick={() => {
									resetSession();
									setChatInput(DEFAULT_CHAT_INPUT);
								}}
							>
								Reset Chat
							</button>
						</div>
					</div>
				</div>
				<div className="flex flex-wrap -mx-4">
					<div className="flex flex-col w-full sm:w-1/2 px-4">
						<div className="n-border-box !p-5.5 !items-start h-full">
							<h3 className="text-[18px] ledaing-[26px] font-semibold relative pl-7 min-h-5">
								<img
									src="/images/icons/chat-circle-icon.svg"
									alt=""
									className="h-5 w-auto absolute top-1 left-0"
								/>
								Chat Widget
								<Tooltip arrow placement="right" title={EMBED_TOOLTIP_CONTENT}>
									<button className="icon-btn sm ml-1">
										<img src="/images/icons/help-circle.svg" alt="help" className="default !w-4" />
									</button>
								</Tooltip>
							</h3>
							<span className="text-sm leading-[18px] font-medium text-[#3C4658] dark:text-gray-200 mt-1.5 text-left">
								Embed your agent as a chat widget on any landing page.
							</span>
							<Box
								component="pre"
								sx={{
									fontSize: 14,
									lineHeight: "24px",
									p: 2,
									// bgcolor: "rgba(99,57,255,0.06)",
									overflow: "auto",
									maxHeight: 160,
									whiteSpace: "pre-wrap",
									marginTop: "16px",
									textAlign: "left",
								}}
								className="!text-[#717680] dark:!text-gray-300 bg-[#EDECF8] dark:bg-gray-700 border border-[#D5D7DA4D]/30 rounded-[8px] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] w-full overflow-auto"
							>
								{scriptSnippet}
							</Box>
							<div className="mt-auto w-full">
								<button
									onClick={handleCopy}
									className="site-btn gray-fill md w-full mt-4 !rounded-full"
								>
									{copyLabel}
								</button>
							</div>
						</div>
					</div>

					<div className="flex flex-col w-full sm:w-1/2 px-4">
						<div className="n-border-box !p-5.5 !items-start h-full">
							<h3 className="text-[18px] ledaing-[26px] font-semibold relative pl-7 min-h-5">
								<img
									src="/images/icons/conversation-icon-blue.svg"
									alt=""
									className="h-5 w-auto absolute top-1 left-0"
								/>
								Live Conversation
							</h3>
							<span className="text-sm leading-[18px] font-medium text-[#3C4658] dark:text-gray-200 mt-1.5 text-left">
								Preview what the experience looks like for visitors chatting with your agent.
							</span>

							<div className="w-full mt-4 max-h-[260px] overflow-auto">
								<div className="ai-chat-container sm-view">
									{messages.map((msg) => (
										<div
											className={`chat-list flex w-full mb-2 ${msg.role === "user" ? "justify-end text-right" : "justify-start text-left"}`}
											key={msg.id}
										>
											<div className="message-area !w-auto !max-w-[85%]">
												<div
													className={`px-3 py-2 rounded-lg text-sm whitespace-pre-wrap break-words ${
														msg.role === "user"
															? "bg-gray-100 text-gray-900 border border-gray-200"
															: "bg-[#602cfb] text-white"
													}`}
												>
													{msg.content}
												</div>
											</div>
										</div>
									))}
									<div ref={messagesEndRef} />
								</div>
							</div>

							<div className="mt-auto w-full">
								<div className="mt-3 w-full relative">
									<TextField
										// ... existing code ...
										placeholder={disabledInput ? "Chat ended" : "Type a message..."}
										value={chatInput}
										onChange={(e) => setChatInput(e.target.value)}
										onKeyDown={(e) => {
											if (e.key === "Enter" && !e.shiftKey) {
												e.preventDefault();
												void handleChatSend();
											}
										}}
										disabled={isChatSending || disabledInput}
										fullWidth
										multiline
										minRows={2}
										size="small"
										variant="outlined"
										className="[&>.MuiInputBase-root]:!pr-13.5 [&>.MuiInputBase-root>.MuiInputBase-input]:!h-10 [&>.MuiInputBase-root>.MuiInputBase-input]:!overflow-auto"
									/>
									<button
										className="icon-btn md absolute top-2.5 right-1"
										onClick={() => void handleChatSend()}
										disabled={!chatInput.trim() || isChatSending || disabledInput}
									>
										{isChatSending ? (
											<Loader2 className="w-6 h-6 mx-auto animate-spin text-brand-600" />
										) : (
											<img src="/images/icons/send-icon.svg" className="default" />
										)}
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	};

	const EMBED_TOOLTIP_CONTENT = (
		<div className="max-w-[260px] text-sm leading-5">
			<p className="font-semibold mb-2">Chat Widget Embedding Guidelines</p>
			<a
				href="https://docs.google.com/document/d/1vwQq1CUrvYjb_cNuO1NDtcRWWw2SGL_ytyXjN7W3KMY/edit?tab=t.0#heading=h.3g6zhcn5r7nb"
				target="_blank"
				rel="noopener noreferrer"
				className="text-[var(--brand-600)] hover:underline font-medium"
			>
				View detailed documentation
			</a>
		</div>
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
			<DialogTitle>
				<span>Preview</span>
			</DialogTitle>

			<DialogContent>
				<Tabs value={activeTab} onChange={(_, val) => setActiveTab(val)} className="mb-6">
					<Tab label="Basic" value="basic" />
					<Tab label="Advanced" value="advanced" />
				</Tabs>
				{activeTab === "basic" ? (
					renderBasicTab()
				) : (
					<div className="space-y-3">
						<div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
							<div className="w-full sm:w-[140px]">
								<label htmlFor="" className="field-label">
									Method
								</label>
								<TextField
									// label="Method"
									value={method}
									disabled={true}
									fullWidth
									size="small"
									className="field"
								/>
							</div>
							<div className="w-full flex-1">
								<label htmlFor="" className="field-label">
									URL
								</label>
								<TextField
									fullWidth
									size="small"
									// label="URL"
									value={url}
									disabled={true}
									onChange={(e) => setUrl(e.target.value)}
									placeholder="https://api.example.com/endpoint"
									className="field"
								/>
							</div>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-12">
							<div>
								{method !== "GET" && method !== "DELETE" && (
									<>
										<label htmlFor="" className="field-label">
											Body
										</label>
										<TextField
											multiline
											minRows={8}
											fullWidth
											value={bodyText}
											onChange={(e) => setBodyText(e.target.value)}
											className="field"
										/>
									</>
								)}
							</div>

							<div>
								<label htmlFor="" className="field-label">
									Response
								</label>
								<div className="field !h-auto max-h-[154px] overflow-auto">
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
						</div>
					</div>
				)}
			</DialogContent>
			<DialogActions sx={{ justifyContent: "flex-end", px: 3, pb: 2 }}>
				<button type="button" className="site-btn border-btn gray v2 md danger" onClick={onClose}>
					Cancel
				</button>
				<button
					type="button"
					className="site-btn md flex items-center gap-2 relative min-h-[44px]"
					onClick={handleSubmit}
					disabled={sending}
				>
					{sending && <div className="btn-spin"></div>}
					{sending ? "Saving…" : "Next"}
				</button>
			</DialogActions>
		</Dialog>
	);
}
