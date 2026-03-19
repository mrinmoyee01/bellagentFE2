import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
	Avatar,
	Box,
	Button,
	CircularProgress,
	CssBaseline,
	TextField,
	ThemeProvider,
	Typography,
	createTheme,
} from "@mui/material";

import { postDataFeed, type Message, fetchCustomizeChatV2 } from "./api";
import "./index.css";
import { getThemeById, type ChatbotTheme } from "../../src/constants/chatbotThemes";
import { LinkRenderer } from "../../src/components/LinkRenderer";
import { LinkPreview } from "../../src/components/LinkPreview";
import type { ReactNode } from "react";
const defaultAvatarUrl = "https://app.bellagent.ai/images/icons/message-dots-circle-2.svg";

interface LocalLinkPreviewRendererProps {
	href?: string;
	children?: ReactNode;
}

const LocalLinkPreviewRenderer = (props: LocalLinkPreviewRendererProps) => {
	const { href, children } = props;
	return href ? (
		<LinkPreview url={href} fallbackNode={<LinkRenderer href={href}>{children}</LinkRenderer>} />
	) : (
		<LinkRenderer>{children}</LinkRenderer>
	);
}; // --- Theme Definition (Aligned with support-flow-chat) ---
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
			height: "100vh",
			bgcolor: "background.default",
			display: "flex",
			justifyContent: "center",
			alignItems: "center",
			// p: { xs: 1.5, sm: 3 },
			padding: 0,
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
					maxWidth: "calc(100% - 56px)",
					px: 2,
					py: 1.5,
					bgcolor: isUser ? colors.userMessage.bg : colors.botMessage.bg,
					color: isUser ? colors.userMessage.text : colors.botMessage.text,
					border: "1px solid",
					borderColor: colors.userMessage.border,
					borderRadius: isUser ? "8px 0 8px 8px" : "0px 8px 8px 8px",
					fontSize: "16px",
					lineHeight: "24px",
					"& p": { m: 0, fontSize: "16px", lineHeight: "24px" },
					"& a": { color: "inherit", fontSize: "16px", lineHeight: "24px" },
				}}
			>
				<Typography component="div" variant="body2" sx={{ wordBreak: "break-word" }}>
					<ReactMarkdown
						remarkPlugins={[remarkGfm]}
						components={{
							a: LocalLinkPreviewRenderer,
						}}
					>
						{message.text}
					</ReactMarkdown>
				</Typography>
			</Box>
		</Box>
	);
};

// --- Helper Functions ---

function useParams() {
	return useMemo(() => Object.fromEntries(new URLSearchParams(window.location.search)), []);
}

function createRandomIdWithTimestamp() {
	// Get the current Unix timestamp in milliseconds
	const timestamp = new Date().getTime();

	// Generate a random integer (e.g., between 0 and 999999)
	const randomNum = Math.floor(Math.random() * 1000000);

	// Concatenate them to create the ID
	// Using a separator (like '-') can improve readability
	const randomId = `${timestamp}-${randomNum}`;

	return randomId;
}

export default function App() {
	const { bot: botSlug, page: pageUrl, agentId, agentName: initialAgentName } = useParams() as Record<string, string>;

	// State
	const [customize, setCustomize] = useState<any | null>(null);
	const [dynamicAgentName, setDynamicAgentName] = useState<string | null>(null);

	const [sessionId, setSessionId] = useState<string>(() => {
		const existingId = localStorage.getItem("chatbot_session_id");
		if (existingId) return existingId;
		const id = createRandomIdWithTimestamp();
		localStorage.setItem("chatbot_session_id", id);
		return id;
	});

	const resetSession = async () => {
		const newId = createRandomIdWithTimestamp();
		localStorage.setItem("chatbot_session_id", newId);
		setSessionId(newId);
		setMessages([]);
		setIsBotTyping(true);

		try {
			const initPayload = {
				customer: { id: agentId || botSlug, name: dynamicAgentName || initialAgentName || "agent_id" },
				sender_app: { id: getSenderAppId(), key: "chatbot", name: "Chatbot" },
				sender_data: {
					session_id: newId,
					phone: null,
					message: "",
				},
			};
			const resInit = await postDataFeed(initPayload);
			const responseMsg = resInit?.data?.message;
			if (responseMsg) {
				setMessages([
					{ role: "assistant", text: responseMsg, ts: Date.now(), isChatEnded: resInit.data?.chat_ended },
				]);
			}
		} catch (e) {
			console.warn("Error fetching initial message after reset", e);
		} finally {
			setIsBotTyping(false);
		}
	};

	// Derived theme
	const themeConfig = getThemeById(customize?.chatBotConfig);

	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	// const [email, setEmail] = useState<string>("");

	const chatRef = useRef<HTMLDivElement | null>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const [isBotTyping, setIsBotTyping] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [avatarUrl, setAvatarUrl] = useState(defaultAvatarUrl);

	// Fetch Customization, Name Effect & Initial Message
	useEffect(() => {
		let cancelled = false;
		(async () => {
			if (!agentId) {
				setIsLoading(false);
				window.parent.postMessage({ type: "bellagent-chat-ready" }, "*");
				return;
			}
			try {
				const cfg = await fetchCustomizeChatV2(agentId);

				if (cancelled) return;
				const configRaw = cfg?.config?.chatBotConfig;
				let themeVal = "purple";
				let nameVal = cfg?.agent?.name;
				let iconVal = cfg?.agent?.profilePic;

				if (configRaw) {
					try {
						let c = configRaw;
						if (typeof c === "string" && c.startsWith("{")) {
							c = JSON.parse(c);
						} else if (typeof c === "string") {
							// fallback old style
							themeVal = c;
						}

						if (typeof c === "object" && c !== null) {
							if (c.theme) themeVal = c.theme;
							if (c.name) nameVal = c.name;
							if (c.icon) iconVal = c.icon;
						}
					} catch (e) {
						console.warn("failed to parse chatBotConfig", e);
						if (typeof configRaw === "string") themeVal = configRaw;
					}
				}

				setCustomize({ ...cfg?.config, chatBotConfig: themeVal });
				setAvatarUrl(iconVal || defaultAvatarUrl);
				if (nameVal) setDynamicAgentName(nameVal);

				// Fetch dynamic initial message
				const initPayload = {
					customer: { id: agentId || botSlug, name: nameVal || initialAgentName || "agent_id" },
					sender_app: { id: getSenderAppId(), key: "chatbot", name: "Chatbot" },
					sender_data: {
						session_id: sessionId,
						phone: null,
						message: "",
					},
				};
				const resInit = await postDataFeed(initPayload);
				if (!cancelled) {
					const responseMsg = resInit?.data?.message;
					if (responseMsg) {
						setMessages([
							{
								role: "assistant",
								text: responseMsg,
								ts: Date.now(),
								isChatEnded: resInit.data?.chat_ended,
							},
						]);
					}
				}

				const effectiveTheme = getThemeById(themeVal);
				window.parent.postMessage(
					{
						type: "bellagent-chat-ready",
						config: {
							iconUrl: iconVal || defaultAvatarUrl,
							theme: {
								botMessageBg: effectiveTheme.colors.botMessage.bg,
								botMessageText: effectiveTheme.colors.botMessage.text,
							},
						},
					},
					"*"
				);
			} catch (e) {
				console.warn("customize-chat/name or initial message load error", e);
				if (!cancelled) {
					window.parent.postMessage({ type: "bellagent-chat-ready" }, "*");
				}
			} finally {
				if (!cancelled) {
					setIsLoading(false);
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [agentId, botSlug, initialAgentName, sessionId]);

	// Safe Accessor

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

	// const {
	// 	register,
	// 	handleSubmit,
	// 	formState: { errors, isValid, isSubmitting: isEmailSubmitting },
	// } = useForm<EmailForm>({ resolver: zodResolver(EmailSchema), mode: "onChange" });

	// const onSubmitEmail = handleSubmit(async (data) => {
	// 	const e = data.email.trim();
	// 	if (!e) return;
	// 	setEmail(e);
	// 	setMessages((prev) => [...prev, { role: "user", text: e, ts: Date.now() }]);
	// 	setIsBotTyping(true); // Immediate feedback

	// 	try {
	// 		const payload = {
	// 			customer: { id: agentId || botSlug, name: dynamicAgentName || initialAgentName || "agent_id" },
	// 			sender_app: { id: getSenderAppId(), key: "chatbot", name: "Chatbot" },
	// 			sender_data: { email: e, phone: null, message: e },

	// 		};
	// 		const res = await postDataFeed(payload);
	// 		const responseMsg = res?.data?.message;
	// 		if (responseMsg) {
	// 			setMessages((prev) => [...prev, { role: "assistant", text: responseMsg, ts: Date.now() }]);
	// 		}
	// 		setIsBotTyping(false);
	// 	} catch (err) {
	// 		console.error(err);
	// 		setIsBotTyping(false);
	// 	}
	// });

	// Logic: Send Chat
	async function onSend() {
		const text = input.trim();
		if (!text) return;
		setInput("");
		setMessages((prev) => [...prev, { role: "user", text, ts: Date.now() }]);
		setIsBotTyping(true); // Immediate feedback

		try {
			const payload = {
				customer: { id: agentId || botSlug, name: dynamicAgentName || initialAgentName || "agent_id" },
				sender_app: { id: getSenderAppId(), key: "chatbot", name: "Chatbot" },
				sender_data: { session_id: sessionId, phone: null, message: text },
			};
			const res = await postDataFeed(payload);
			const responseMsg = res?.data?.message;
			if (responseMsg) {
				setMessages((prev) => [
					...prev,
					{ role: "assistant", text: responseMsg, ts: Date.now(), isChatEnded: res.data?.chat_ended },
				]);
			}
			setIsBotTyping(false);
		} catch (e) {
			console.error(e);
			setIsBotTyping(false);
		}
	}

	const headerTitle = dynamicAgentName || initialAgentName || "Assistant";

	const lastMessage = messages[messages.length - 1];
	const isChatEnded = lastMessage?.isChatEnded === true;

	// --- Rendering ---

	if (isLoading) {
		return (
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<FullscreenContainer>
					{/* <Paper
						elevation={6}
						sx={{
							width: "100%",
							maxWidth: 420,
							height: "540px",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							borderRadius: 4,
							overflow: "hidden",
						}}
					>
						<CircularProgress />
					</Paper> */}
					<CircularProgress />
				</FullscreenContainer>
			</ThemeProvider>
		);
	}

	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<FullscreenContainer>
				<Box
					// elevation={6}
					sx={{
						width: "100%",
						maxWidth: 446,
						height: "100vh",
						maxHeight: "540px",
						display: "flex",
						flexDirection: "column",
						borderRadius: 3,
						overflow: "hidden",
						border: 0,
						// borderColor: "#E9EAEB",
					}}
				>
					{/* Header */}
					<Box
						sx={{
							px: 2.25,
							py: 2.25,
							bgcolor: themeConfig.colors.header.bg,
							color: themeConfig.colors.header.text,
							display: "flex",
							alignItems: "center",
							gap: 1.5,
							borderTopLeftRadius: 3,
							borderTopRightRadius: 3,
						}}
					>
						<Avatar
							aria-label="recipe"
							src={avatarUrl}
							alt={headerTitle}
							sx={{
								display: "inline-flex",
								justifyContent: "center",
								alignItems: "center",
								width: 48,
								height: 48,
								borderRadius: "100px",
								bgcolor:
									themeConfig.id === "dark" || theme.palette.mode === "dark"
										? "rgba(255,255,255,0.2)"
										: "rgba(0,0,0,0.2)",

								"& .MuiAvatar-img": {
									objectFit: "cover",
									width: "100%",
									height: "100%",
									borderRadius: "50%",
								},
							}}
						/>
						<Box
							component="span"
							sx={{
								display: "block",
								fontSize: "20px",
								lineHeight: "24px",
								fontWeight: "600",
								color: themeConfig.colors.header.text,
							}}
						>
							{headerTitle}
						</Box>
						<Box sx={{ flexGrow: 1 }} />
						<Button
							variant="contained"
							size="small"
							onClick={() => void resetSession()}
							sx={() => ({
								height: "24px !important",
								minWidth: "40px !important",
								padding: "8px 10px !important",
								margin: "0 !important",
								borderRadius: "6px",
								zIndex: 2,
								cursor: "pointer",
								bgcolor: "#fff",
								color:
									themeConfig.id === "yellow"
										? themeConfig.colors.header.text
										: themeConfig.colors.header.bg,
							})}
						>
							Reset
						</Button>
					</Box>

					{/* <Divider /> */}

					<Box
						sx={{
							display: "flex",
							flexDirection: "column",
							flexGrow: 1,
							overflow: "hidden",
							border: "1px solid",
							borderTop: "none",
							borderColor: themeConfig.colors.userMessage.border,
							// borderLeft: "1px solid",
							// borderRight: "1px solid",
							// borderColor: "#E9EAEB",
							borderRadius: "0 0 12px 12px",
						}}
					>
						{/* Message List */}
						<Box
							ref={chatRef}
							sx={{
								flexGrow: 1,
								overflowY: "auto",
								px: 2.25,
								py: 2.25,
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

						{/* Input Area */}
						<Box
							sx={{
								display: "flex",
								flexFlow: "column",
								bgcolor: themeConfig.colors.footer.bg,
								borderRadius: "0 0 12px 12px",
								// bgcolor: themeConfig.colors.footer.bg,
								// borderTop: "1px solid",
								// borderColor: themeConfig.colors.footer.border,
							}}
						>
							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									gap: 1.25,
									px: 2.25,
									py: 2.25,
								}}
							>
								<TextField
									fullWidth
									size="small"
									value={input}
									onChange={(e) => setInput(e.target.value)}
									placeholder={isChatEnded ? "Chat ended" : "Type a message…"}
									disabled={isChatEnded}
									sx={{
										borderRadius: "6px",
										// boxShadow: "0 1px 4px 1px rgba(0,0,0,0.1)",
										"& .MuiFormControl-root": {
											borderRadius: "6px",
										},
										"& .MuiInputBase-root": {
											borderRadius: "6px",
										},
										"& .MuiInputBase-input": {
											borderRadius: "6px",
											color: themeConfig.colors.input.text,
											height: 27,
											// paddingRight: 6,
										},
										"& fieldset": {
											borderRadius: "6px",
											borderColor: "rgba(0, 0, 0, 0.23) !important",
											// paddingRight: 6,
										},
										"& .MuiOutlinedInput-root": {
											bgcolor: themeConfig.colors.input.bg,
											fontSize: "15px",
											"&.Mui-focused fieldset": {
												borderColor: themeConfig.colors.input.focus,
											},
										},
										"& .Mui-focused fieldset": {
											borderColor: `${themeConfig.colors.header.bg} !important`,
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
									disabled={!input.trim() || isBotTyping || isChatEnded}
									onClick={() => void onSend()}
									sx={(theme) => ({
										height: "44px !important",
										minWidth: "40px !important",
										padding: "8px 16px !important",
										margin: "0 !important",
										borderRadius: "6px",
										zIndex: 2,
										cursor: "pointer",
										bgcolor:
											themeConfig.id === "dark" || theme.palette.mode === "dark"
												? "#ced0d2 !important"
												: themeConfig.colors.header.bg,
										color:
											themeConfig.id === "dark" || theme.palette.mode === "dark"
												? "#222 !important"
												: themeConfig.colors.header.text,
									})}
								>
									Send
								</Button>
							</Box>

							{/* Branding Footer */}
							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									textAlign: "center",
									fontSize: 14,
									lineHeight: 16,
									py: 1.25,
									px: 2.25,
									gap: 0.5,
									borderTop: "1px solid",
									borderColor: themeConfig.colors.footer.border,
								}}
							>
								<Typography variant="caption" sx={{ color: themeConfig.colors.footer.text }}>
									Powered by
								</Typography>
								<img
									// src="/images/bellagent-logo.svg"
									src={
										themeConfig.id === "dark"
											? "/images/bellagent-white-logo-bold.svg"
											: "/images/bellagent-logo-bold.svg"
									}
									alt="Bellagent Logo"
									style={{ height: "14px", width: "auto" }}
								/>
							</Box>
						</Box>
					</Box>
				</Box>
			</FullscreenContainer>
		</ThemeProvider>
	);
}
