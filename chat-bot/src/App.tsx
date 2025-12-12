import { useEffect, useMemo, useRef, useState } from "react";
import {
	Box,
	Button,
	CircularProgress,
	CssBaseline,
	Divider,
	Paper,
	Stack,
	TextField,
	ThemeProvider,
	Typography,
	createTheme,
} from "@mui/material";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { postDataFeed, getConversationByFlowRun, type Message, fetchCustomizeChat } from "./api";
import "./index.css";

// --- Theme Definition (Aligned with support-flow-chat) ---
const theme = createTheme({
	palette: {
		mode: "light",
		primary: {
			main: "#602cfb",
		},
		background: {
			default: "#f5f6fb",
			paper: "#ffffff",
		},
	},
	typography: {
		fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
	},
});

// --- UI Components ---

const FullscreenContainer = ({ children }: { children: React.ReactNode }) => (
	<Box
		sx={{
			width: "100%",
			minHeight: "100vh",
			bgcolor: "background.default",
			display: "flex",
			justifyContent: "center",
			alignItems: "center",
			p: { xs: 1.5, sm: 3 },
			boxSizing: "border-box",
		}}
	>
		{children}
	</Box>
);

const Bubble = ({ message }: { message: Message }) => {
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
				}}
			>
				<Typography variant="body2" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
					{message.text}
				</Typography>
			</Box>
		</Box>
	);
};

// --- Helper Functions ---

function useParams() {
	return useMemo(() => Object.fromEntries(new URLSearchParams(window.location.search)), []);
}

export default function App() {
	const { bot: botSlug, page: pageUrl, agentId, agentName } = useParams() as Record<string, string>;

	// Polling configuration
	const POLLING_INTERVAL = 5000;

	// State
	const [customize, setCustomize] = useState<any | null>(null);
	const [activeFlowRunId, setActiveFlowRunId] = useState<string | null>(null);
	// We use a trigger to force-restart polling even if flowRunId returns the same value (e.g. threaded conversation)
	const [pollTrigger, setPollTrigger] = useState(0);

	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	const [email, setEmail] = useState<string>("");

	const chatRef = useRef<HTMLDivElement | null>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const activeFlowRunIdRef = useRef<string | null>(null); // Keep ref for closure access in setTimeout

	const [isBotTyping, setIsBotTyping] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	// Fetch Customization Effect
	useEffect(() => {
		let cancelled = false;
		(async () => {
			if (!agentId) {
				setIsLoading(false);
				window.parent.postMessage({ type: "bellagent-chat-ready" }, "*");
				return;
			}
			try {
				const cfg = await fetchCustomizeChat(agentId);
				if (cancelled) return;
				setCustomize(cfg);
			} catch (e) {
				console.warn("customize-chat load error", e);
			} finally {
				if (!cancelled) {
					setIsLoading(false);
					window.parent.postMessage({ type: "bellagent-chat-ready" }, "*");
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [agentId]);

	// Safe Accessor
	function pickConversationInner(raw: any) {
		const d = raw?.data;
		const inner = d && typeof d === "object" && "data" in d ? d.data : d;
		return inner || null;
	}

	// Logic: Append Server Message
	// Returns true if we found the assistant message and should stop polling
	function processConversationResult(convInner: any, forFlowRunId: string): boolean {
		if (activeFlowRunIdRef.current !== forFlowRunId) return true; // Stop polling for old flow

		if (!convInner) return false;

		const sendBy: string | undefined = convInner.sendBy;
		const msg: string | undefined = convInner.message;

		if (!sendBy || !msg) return false;

		// If it's a system/assistant message, validation complete.
		if (sendBy === "system") {
			setMessages((prev) => [...prev, { role: "assistant", text: msg, ts: Date.now() }]);
			setIsBotTyping(false);
			return true; // Stop polling
		}

		// If user message (echo), continue polling
		return false;
	}

	// Polling Effect using recursive setTimeout
	useEffect(() => {
		let timer: number | null = null;
		let cancelled = false;

		const poll = async () => {
			if (cancelled) return;
			const fid = activeFlowRunIdRef.current;
			if (!fid) return;

			try {
				const conv = await getConversationByFlowRun(fid);
				const inner = pickConversationInner(conv);
				const stop = processConversationResult(inner, fid);
				if (stop) return; // We found the message, stop loop
			} catch (e) {
				console.error("polling error", e);
				// Continue polling on error? Yes, transient errors shouldn't break chat.
			}

			if (!cancelled && activeFlowRunIdRef.current === fid) {
				timer = window.setTimeout(poll, POLLING_INTERVAL);
			}
		};

		if (email && activeFlowRunId) {
			activeFlowRunIdRef.current = activeFlowRunId;
			setIsBotTyping(true);

			// Start loop
			poll();
		}

		return () => {
			cancelled = true;
			if (timer !== null) window.clearTimeout(timer);
		};
	}, [email, activeFlowRunId, pollTrigger]);

	// Initial Message
	useEffect(() => {
		setMessages([{ role: "assistant", text: "Hi, may I know your email?", ts: Date.now() }]);
		const t = setTimeout(() => {
			setIsLoading(false);
			window.parent.postMessage({ type: "bellagent-chat-ready" }, "*");
		}, 800);
		return () => clearTimeout(t);
	}, []);

	// Auto-scroll
	useEffect(() => {
		if (messagesEndRef.current) {
			// Small timeout to ensure DOM layout is complete before scrolling
			setTimeout(() => {
				messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
			}, 100);
		}
	}, [messages, isBotTyping]);

	function getSenderAppId(): string {
		try {
			const u = new URL(pageUrl || window.location.href);
			return u.origin;
		} catch {
			return window.location.origin;
		}
	}

	// Logic: Email Capture
	const EmailSchema = z.object({
		email: z.string().email("Please enter a valid email"),
	});
	type EmailForm = z.infer<typeof EmailSchema>;

	const {
		register,
		handleSubmit,
		formState: { errors, isValid, isSubmitting: isEmailSubmitting },
	} = useForm<EmailForm>({ resolver: zodResolver(EmailSchema), mode: "onChange" });

	const onSubmitEmail = handleSubmit(async (data) => {
		const e = data.email.trim();
		if (!e) return;
		setEmail(e);
		setMessages((prev) => [...prev, { role: "user", text: e, ts: Date.now() }]);
		setIsBotTyping(true); // Immediate feedback

		try {
			const payload = {
				customer: { id: agentId || botSlug, name: agentName || "agent_id" },
				sender_app: { id: getSenderAppId(), key: "chatbot", name: "Chatbot" },
				sender_data: { email: e, phone: null, message: e },
			};
			const res = await postDataFeed(payload);
			const fr = res?.data?.flowRunId || (res?.data as any)?.flowRun?.id || null;
			if (fr) {
				setActiveFlowRunId(fr);
				setPollTrigger((t) => t + 1); // FORCE restart polling
			} else {
				// If no flowRunId, we can't poll. Allow retry?
				setIsBotTyping(false);
			}
		} catch (err) {
			console.error(err);
			setIsBotTyping(false);
		}
	});

	// Logic: Send Chat
	async function onSend() {
		const text = input.trim();
		if (!text) return;
		setInput("");
		setMessages((prev) => [...prev, { role: "user", text, ts: Date.now() }]);
		setIsBotTyping(true); // Immediate feedback

		try {
			const payload = {
				customer: { id: agentId || botSlug, name: agentName || "agent_id" },
				sender_app: { id: getSenderAppId(), key: "chatbot", name: "Chatbot" },
				sender_data: { email, phone: null, message: text },
			};
			const res = await postDataFeed(payload);
			const fr = res?.data?.flowRunId || (res?.data as any)?.flowRun?.id || null;
			if (fr) {
				setActiveFlowRunId(fr);
				setPollTrigger((t) => t + 1); // FORCE restart polling
			} else {
				setIsBotTyping(false);
			}
		} catch (e) {
			console.error(e);
			setIsBotTyping(false);
		}
	}

	const handleReset = () => {
		setMessages([{ role: "assistant", text: "Hi, may I know your email?", ts: Date.now() }]);
		setEmail("");
		setActiveFlowRunId(null);
		setInput("");
		setIsBotTyping(false);
		// Note: React Hook Form reset might be needed if I wanted to clear the form visually if it was showing,
		// but since we switch view based on `email`, it re-mounts or re-renders.
		// Actually, since `!email` renders the form again, the form state might persist if not reset.
		// However, standard `useForm` behavior inside a conditional render usually resets if unmounted.
		// But here `App` stays mounted. We should probably just let it be.
	};

	const headerTitle = agentName || "Assistant";

	// --- Rendering ---

	if (isLoading) {
		return (
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<FullscreenContainer>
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
				</FullscreenContainer>
			</ThemeProvider>
		);
	}

	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<FullscreenContainer>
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
					{/* Header */}
					<Box
						sx={{
							px: 3,
							py: 2.5,
							bgcolor: customize?.chatBotConfig || "primary.main",
							color: "primary.contrastText",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<div>
							<Typography variant="h6" fontWeight={600}>
								{headerTitle}
							</Typography>
							<Typography variant="body2" color="primary.contrastText" sx={{ opacity: 0.9 }}>
								Ask anything to get started.
							</Typography>
						</div>
						<Button variant="outlined" color="inherit" size="small" onClick={handleReset}>
							Reset
						</Button>
					</Box>

					<Divider />

					{/* Message List */}
					<Box
						ref={chatRef}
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
						{messages.map((m, i) => (
							<Bubble key={i} message={m} />
						))}
						{isBotTyping && (
							<Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.secondary", mt: 1 }}>
								<CircularProgress size={16} thickness={6} />
								<Typography variant="caption">Bellagent is typing…</Typography>
							</Box>
						)}
						<div ref={messagesEndRef} />
					</Box>

					<Divider />

					{/* Input Area */}
					<Box sx={{ p: 2 }}>
						{!email ? (
							// Email Form
							<Stack
								component="form"
								onSubmit={onSubmitEmail}
								direction="row"
								spacing={1}
								alignItems="flex-start"
							>
								<TextField
									fullWidth
									size="small"
									placeholder="Enter your email"
									{...register("email")}
									error={!!errors.email}
									helperText={errors.email?.message}
									sx={{ bgcolor: "background.paper" }}
								/>
								<Button
									type="submit"
									variant="contained"
									disableElevation
									disabled={!isValid || isEmailSubmitting}
									sx={{ height: 40 }} // Match default small textfield height approx
								>
									Send
								</Button>
							</Stack>
						) : (
							// Chat Input
							<Stack direction="row" spacing={1}>
								<TextField
									fullWidth
									size="small"
									value={input}
									onChange={(e) => setInput(e.target.value)}
									placeholder="Type a message…"
									sx={{ bgcolor: "background.paper" }}
									onKeyDown={(e) => {
										if (e.key === "Enter" && !e.shiftKey) {
											e.preventDefault();
											void onSend();
										}
									}}
								/>
								<Button
									variant="contained"
									disableElevation
									disabled={!input.trim() || isBotTyping}
									onClick={() => void onSend()}
									sx={{ height: 40 }}
								>
									Send
								</Button>
							</Stack>
						)}
					</Box>

					<Divider />

					{/* Branding Footer */}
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
						<img
							src="/images/bellagent-logo.svg"
							alt="Bellagent Logo"
							style={{ height: "14px", width: "auto" }}
						/>
					</Box>
				</Paper>
			</FullscreenContainer>
		</ThemeProvider>
	);
}
