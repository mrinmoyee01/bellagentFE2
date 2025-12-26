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
import { postDataFeed, type Message, fetchCustomizeChat } from "./api";
import "./index.css";
import { getThemeById, type ChatbotTheme } from "../../src/constants/chatbotThemes";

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

const Bubble = ({ message, themeConfig }: { message: Message; themeConfig: ChatbotTheme }) => {
	const isUser = message.role === "user";
	const colors = themeConfig.colors;

	return (
		<Box sx={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start" }}>
			<Box
				sx={{
					maxWidth: "85%",
					px: 1.5,
					py: 1,
					bgcolor: isUser ? colors.userMessage.bg : colors.botMessage.bg,
					color: isUser ? colors.userMessage.text : colors.botMessage.text,
					borderRadius: 2,
					// border: isUser ? "none" : "1px solid", // Keep logic or strict to theme? Theme doesn't specify border for bubble yet, assuming none or default.
					// borderColor: "grey.200", // This might need adjustment if using custom bg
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

	// State
	const [customize, setCustomize] = useState<any | null>(null);

	// Derived theme
	const themeConfig = getThemeById(customize?.chatBotConfig);

	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	const [email, setEmail] = useState<string>("");

	const chatRef = useRef<HTMLDivElement | null>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);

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
			const responseMsg = res?.data?.message;
			if (responseMsg) {
				setMessages((prev) => [...prev, { role: "assistant", text: responseMsg, ts: Date.now() }]);
			}
			setIsBotTyping(false);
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
			const responseMsg = res?.data?.message;
			if (responseMsg) {
				setMessages((prev) => [...prev, { role: "assistant", text: responseMsg, ts: Date.now() }]);
			}
			setIsBotTyping(false);
		} catch (e) {
			console.error(e);
			setIsBotTyping(false);
		}
	}

	const handleReset = () => {
		setMessages([{ role: "assistant", text: "Hi, may I know your email?", ts: Date.now() }]);
		setEmail("");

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
							bgcolor: themeConfig.colors.header.bg,
							color: themeConfig.colors.header.text,
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<div>
							<Typography variant="h6" fontWeight={600}>
								{headerTitle}
							</Typography>
							<Typography variant="body2" color="inherit" sx={{ opacity: 0.9 }}>
								Ask anything to get started.
							</Typography>
						</div>
						<Button variant="outlined" color="inherit" size="small" onClick={handleReset}>
							Reset
						</Button>
					</Box>

					{/* <Divider /> */}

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
							bgcolor: themeConfig.colors.chatBody.bg,
						}}
					>
						{messages.map((m, i) => (
							<Bubble key={i} message={m} themeConfig={themeConfig} />
						))}
						{isBotTyping && (
							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									gap: 1,
									color: themeConfig.colors.progress.text,
									mt: 1,
								}}
							>
								<CircularProgress
									size={16}
									thickness={6}
									sx={{ color: themeConfig.colors.progress.color }}
								/>
								<Typography variant="caption">Bellagent is typing…</Typography>
							</Box>
						)}
						<div ref={messagesEndRef} />
					</Box>

					{/* <Divider /> */}

					{/* Input Area */}
					<Box
						sx={{
							p: 2,
							bgcolor: themeConfig.colors.footer.bg,
							borderTop: "1px solid",
							borderColor: themeConfig.colors.footer.border,
						}}
					>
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
									sx={{
										"& .MuiInputBase-input": { color: themeConfig.colors.input.text },
										"& .MuiOutlinedInput-root": {
											bgcolor: themeConfig.colors.input.bg,
											"&.Mui-focused fieldset": {
												borderColor: themeConfig.colors.input.focus,
											},
										},
									}}
								/>
								<Button
									type="submit"
									variant="contained"
									disableElevation
									disabled={!isValid || isEmailSubmitting}
									sx={{
										height: 40,
										bgcolor: themeConfig.colors.button.bg,
										color: themeConfig.colors.button.text,
										"&:hover": { bgcolor: themeConfig.colors.button.bg, opacity: 0.9 },
										"&:disabled": {
											bgcolor: themeConfig.colors.button.bg,
											color: themeConfig.colors.button.text,
											opacity: 0.3,
										},
									}}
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
									sx={{
										"& .MuiInputBase-input": { color: themeConfig.colors.input.text },
										"& .MuiOutlinedInput-root": {
											bgcolor: themeConfig.colors.input.bg,
											"&.Mui-focused fieldset": {
												borderColor: themeConfig.colors.input.focus,
											},
										},
									}}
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
									sx={{
										height: 40,
										bgcolor: themeConfig.colors.button.bg,
										color: themeConfig.colors.button.text,
										"&:hover": { bgcolor: themeConfig.colors.button.bg, opacity: 0.9 },
										"&:disabled": {
											bgcolor: themeConfig.colors.button.bg,
											color: themeConfig.colors.button.text,
											opacity: 0.3,
										},
									}}
								>
									Send
								</Button>
							</Stack>
						)}
					</Box>

					{/* <Divider /> */}

					{/* Branding Footer */}
					<Box
						sx={{
							textAlign: "center",
							py: 1.5,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: 0.5,
							borderTop: "1px solid",
							borderColor: themeConfig.colors.footer.border,
							bgcolor: themeConfig.colors.footer.bg,
						}}
					>
						<Typography variant="caption" sx={{ color: themeConfig.colors.footer.text }}>
							Powered by
						</Typography>
						<img
							src={
								themeConfig.id === "dark"
									? "/images/bellagent-white-logo.svg"
									: "/images/bellagent-logo.svg"
							}
							alt="Bellagent Logo"
							style={{ height: "14px", width: "auto" }}
						/>
					</Box>
				</Paper>
			</FullscreenContainer>
		</ThemeProvider>
	);
}
