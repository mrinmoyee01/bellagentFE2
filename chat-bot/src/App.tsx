import { useEffect, useMemo, useRef, useState } from "react";
import { AppBar, Toolbar, Typography, Box, TextField, IconButton, Paper, Stack, CircularProgress } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { fetchCustomizeChat, type CustomizeChatConfig } from "./api";

import "./index.css";

import { postDataFeed, getConversationByFlowRun, type Message } from "./api";

function useParams() {
	return useMemo(() => Object.fromEntries(new URLSearchParams(window.location.search)), []);
}

export default function App() {
	const { bot: botSlug, page: pageUrl, agentId, agentName } = useParams() as Record<string, string>;
	const [customize, setCustomize] = useState<CustomizeChatConfig | null>(null);

	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	const [email, setEmail] = useState<string>("");
	const [flowRunId, setFlowRunId] = useState<string | null>(null);
	const chatRef = useRef<HTMLDivElement | null>(null);
	const lastSeenConversationIdRef = useRef<string | null>(null);
	const pollTimerRef = useRef<number | null>(null);
	const activeFlowRunIdRef = useRef<string | null>(null);
	const foundForActiveFlowRef = useRef<boolean>(false);
	const isTickingRef = useRef<boolean>(false);
	const [isBotTyping, setIsBotTyping] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	// Helper: safely extract the inner conversation object regardless of { data } vs { data: { data } }
	function pickConversationInner(raw: any) {
		const d = raw?.data;
		const inner = d && typeof d === "object" && "data" in d ? d.data : d;
		return inner || null;
	}

	// Helper: append server message if new and from system
	function maybeAppendServerMessage(convInner: any) {
		if (!convInner) return;
		const convId: string | undefined = convInner.id;
		const sendBy: string | undefined = convInner.sendBy;
		const msg: string | undefined = convInner.message;
		if (!convId || !msg) return;
		// Avoid duplicates
		if (lastSeenConversationIdRef.current === convId) return;
		// Most servers echo back user message as sendBy: "user" — ignore those
		if (sendBy === "user") {
			lastSeenConversationIdRef.current = convId;
			return;
		}
		lastSeenConversationIdRef.current = convId;
		setMessages((prev) => [...prev, { role: "assistant", text: msg, ts: Date.now() }]);

		// mark found for current flow & stop polling
		foundForActiveFlowRef.current = true;

		// stop typing once we receive assistant message
		setIsBotTyping(false);
		if (pollTimerRef.current) {
			window.clearInterval(pollTimerRef.current);
			pollTimerRef.current = null;
		}
	}

	// Start/stop polling when we have a flowRunId (and an email captured)
	useEffect(() => {
		// Clear any existing interval when dependencies change or on unmount
		const clear = () => {
			if (pollTimerRef.current) {
				window.clearInterval(pollTimerRef.current);
				pollTimerRef.current = null;
			}
		};
		clear();

		if (!email || !flowRunId) return;

		// Reset trackers for the new flowRunId
		activeFlowRunIdRef.current = flowRunId;
		foundForActiveFlowRef.current = false;
		lastSeenConversationIdRef.current = null;
		isTickingRef.current = false;
		setIsBotTyping(true); // waiting for the first assistant response for this flow

		// One immediate tick
		(async () => {
			try {
				const conv = await getConversationByFlowRun(flowRunId);
				const inner = pickConversationInner(conv);
				maybeAppendServerMessage(inner);
			} catch (e) {
				console.error(e);
			}
		})();

		// Then poll every 5s — but stop as soon as we find data for this flowRunId
		pollTimerRef.current = window.setInterval(async () => {
			// If we already found data for this active flow, skip any further calls
			if (foundForActiveFlowRef.current) return;
			// Guard against overlapping ticks
			if (isTickingRef.current) return;
			isTickingRef.current = true;
			try {
				// Only poll for the latest known flowRunId
				const current = activeFlowRunIdRef.current;
				if (!current) return;
				const conv = await getConversationByFlowRun(current);
				const inner = pickConversationInner(conv);
				maybeAppendServerMessage(inner);
			} catch (e) {
				console.error(e);
			} finally {
				isTickingRef.current = false;
			}
		}, 5000);

		return clear;
	}, [email, flowRunId]);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			if (!agentId) {
				setIsLoading(false);
				return;
			}
			try {
				const cfg = await fetchCustomizeChat(agentId);
				if (cancelled) return;
				setCustomize(cfg);
			} catch (e) {
				console.warn("customize-chat load error", e);
			} finally {
				if (!cancelled) setIsLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [agentId]);

	// ===== Email form (react-hook-form + zod) =====
	const EmailSchema = z.object({
		email: z.string().email("Please enter a valid email"),
	});
	type EmailForm = z.infer<typeof EmailSchema>;

	const {
		register,
		handleSubmit,
		formState: { errors, isValid, isSubmitting },
	} = useForm<EmailForm>({ resolver: zodResolver(EmailSchema), mode: "onChange" });

	// ===== Initial prompt: ask for email =====
	useEffect(() => {
		setMessages([{ role: "assistant", text: "Hi, may I know your email?", ts: Date.now() }]);
	}, []);

	// Auto-scroll to bottom on new message
	// useEffect(() => {
	// 	if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
	// }, [messages]);

	function scrollToBottom() {
		if (!chatRef.current) return;
		chatRef.current.scrollTo({
			top: chatRef.current.scrollHeight,
			behavior: "smooth",
		});
	}

	useEffect(() => {
		// small delay to ensure DOM paint completes
		const t = setTimeout(() => {
			scrollToBottom();
		}, 50);

		return () => clearTimeout(t);
	}, [messages, isBotTyping]);

	// ===== Helper: build sender_app.id from the page's origin =====
	function getSenderAppId(): string {
		try {
			const u = new URL(pageUrl || window.location.href);
			return u.origin;
		} catch {
			return window.location.origin;
		}
	}

	// ===== Handle email submit =====
	const onSubmitEmail = handleSubmit(async (data) => {
		const e = data.email.trim();
		if (!e) return;
		setEmail(e);
		setMessages((prev) => [...prev, { role: "user", text: e, ts: Date.now() }]);

		try {
			const payload = {
				customer: { id: agentId || botSlug, name: agentName || "agent_id" },
				sender_app: { id: getSenderAppId(), key: "chatbot", name: "Chatbot" },
				sender_data: { email: e, phone: null, message: e },
			};
			const res = await postDataFeed(payload);
			// Always pick the latest flowRunId from response; server generates a new one each time
			const fr = res?.data?.flowRunId || (res?.data as any)?.flowRun?.id || null;
			if (fr) setFlowRunId(fr);
		} catch (err) {
			console.error(err);
			setIsBotTyping(false);
		}
	});

	// ===== Normal chat send (after email captured) =====
	async function onSend() {
		const text = input.trim();
		if (!text) return;
		setInput("");
		setMessages((prev) => [...prev, { role: "user", text, ts: Date.now() }]);

		try {
			// 1) Send to data-feed
			const payload = {
				customer: { id: agentId || botSlug, name: agentName || "agent_id" },
				sender_app: { id: getSenderAppId(), key: "chatbot", name: "Chatbot" },
				sender_data: { email, phone: null, message: text },
			};
			const res = await postDataFeed(payload);
			// Server creates a fresh flowRunId on every send — start polling for THIS one
			const fr = res?.data?.flowRunId || (res?.data as any)?.flowRun?.id || null;
			if (fr) {
				setFlowRunId(fr); // triggers the effect: old polling is cleared, new one starts
			}
		} catch (e) {
			console.error(e);
		}
	}

	if (isLoading) {
		return (
			<Box
				sx={{
					height: "100vh",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					bgcolor: "#f4f1ff",
				}}
			>
				<CircularProgress />
			</Box>
		);
	}

	return (
		<Box
			sx={{ height: "100vh", display: "flex", flexDirection: "column", bgcolor: "#f4f1ff", borderRadius: "10px" }}
		>
			<AppBar
				position="relative"
				sx={{ bgcolor: customize?.chatBotConfig || "#602cfb", borderRadius: "10px 10px 0 0", zIndex: "2" }}
			>
				<Toolbar
					sx={{
						minHeight: "54px",
						p: "6px 12px",
					}}
				>
					<Typography variant="h6" sx={{ flexGrow: 1, fontSize: "18px", fontWeight: "bold" }}>
						{agentName || "Assistant"}
					</Typography>
				</Toolbar>
			</AppBar>

			<Box
				ref={chatRef}
				sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 1.5 }}
			>
				{messages.map((m, i) => (
					<Paper
						key={i}
						sx={{
							alignSelf: m.role === "user" ? "flex-end" : "flex-start",
							color: m.role === "user" ? "#fff" : " ",
							p: "10px 12px",
							maxWidth: "80%",
							bgcolor: m.role === "user" ? "#602cfb" : "#fff",
							borderRadius: m.role === "user" ? "10px 10px 0 10px" : "10px 10px 10px 0",
							mt: "10px",
						}}
						elevation={1}
						className="msg-bubble"
					>
						<Typography
							variant="body2"
							sx={{
								fontSize: "14px",
								lineHeight: "20px",
							}}
						>
							{m.text}
						</Typography>
					</Paper>
				))}
				{/* Assistant typing indicator */}
				{isBotTyping && (
					<Paper
						elevation={1}
						className="msg-bubble"
						sx={{
							alignSelf: "flex-start",
							bgcolor: "#fff",
							borderRadius: "10px 10px 10px 0",
							mt: "10px",
						}}
					>
						<Box className="typing-bubble">
							<span className="typing-dot" />
							<span className="typing-dot" />
							<span className="typing-dot" />
						</Box>
					</Paper>
				)}
			</Box>

			{/* Footer: email form first, then normal input */}
			{!email ? (
				<Box sx={{ p: "12px" }} component="form" onSubmit={onSubmitEmail}>
					<Stack direction="row" spacing={1}>
						<TextField
							size="small"
							fullWidth
							placeholder="Enter your email"
							{...register("email")}
							error={!!errors.email}
							helperText={errors.email?.message}
							sx={{
								borderRadius: "100px",
								backgroundColor: "#fff",

								"& input": {
									fontSize: "15px",
									minHeight: "28px",
								},
								"& fieldset": {
									borderRadius: "100px",
									border: "1px solid #c4c3c6 !important",
								},
								"& .MuiFormHelperText-root": {
									position: "absolute",
									bottom: "100%",
								},
							}}
						/>
						{/* <Button type="submit" variant="contained" disabled={!isValid || isSubmitting}>
              Submit
            </Button> */}
						<IconButton
							color="primary"
							type="submit"
							disabled={!isValid || isSubmitting}
							sx={{
								bgcolor: "#602cfb !important",
								height: "45px",
								width: "45px",
								"&:hover": {
									bgcolor: "#3b0fbc",
								},
								"&:disabled": {
									opacity: "0.3",
								},
							}}
						>
							<SendIcon sx={{ color: "#fff" }} />
						</IconButton>
					</Stack>
				</Box>
			) : (
				<Box sx={{ p: 1 }}>
					<Stack direction="row" spacing={1}>
						<TextField
							size="small"
							fullWidth
							value={input}
							onChange={(e) => setInput(e.target.value)}
							placeholder="Type your message..."
							onKeyDown={(e) => {
								if (e.key === "Enter") onSend();
							}}
							sx={{
								borderRadius: "100px",
								backgroundColor: "#fff",

								"& input": {
									fontSize: "15px",
									minHeight: "28px",
								},
								"& fieldset": {
									borderRadius: "100px",
									border: "1px solid #c4c3c6 !important",
								},
								"& .MuiFormHelperText-root": {
									position: "absolute",
									bottom: "100%",
								},
							}}
						/>
						<IconButton
							color="primary"
							onClick={onSend}
							sx={{
								bgcolor: "#602cfb",
								height: "45px",
								width: "45px",
								"&:hover": {
									bgcolor: "#3b0fbc",
								},
							}}
						>
							<SendIcon sx={{ color: "#fff" }} />
						</IconButton>
					</Stack>
				</Box>
			)}
		</Box>
	);
}
