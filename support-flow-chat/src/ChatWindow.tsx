import {
	Alert,
	Avatar,
	Box,
	Button,
	CircularProgress,
	Paper,
	TextField,
	ThemeProvider,
	Typography,
	createTheme,
} from "@mui/material";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEffect, useMemo, useRef, useState } from "react";
import { LinkRenderer } from "@/components/LinkRenderer";

import { DEFAULT_CHAT_INPUT, type ChatMessage, useAgentChatSession } from "@/features/chat/useAgentChatSession";
import { fetchCustomizeChat, type CustomizeChatData } from "./api";
import { getThemeById, type ChatbotTheme } from "@/constants/chatbotThemes";

// Default theme creation aligned with main app
const baseTheme = createTheme({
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

export interface ChatWindowProps {
	agentId: string;
	agentName?: string;
	botSlug?: string | null;
	pageUrl?: string | null;
}

const Bubble = ({ message, themeConfig }: { message: ChatMessage; themeConfig: ChatbotTheme }) => {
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
	const [customize, setCustomize] = useState<CustomizeChatData | null>(null);
	const [avatarUrl, setAvatarUrl] = useState("https://app.bellagent.ai/images/icons/message-dots-circle-2.svg");

	// Derived values
	const heading = useMemo(
		() => dynamicAgentName || initialAgentName || "AI Support Agent",
		[dynamicAgentName, initialAgentName]
	);

	// In init(), we normalize chatBotConfig to be the theme ID string.
	// However, TS sees it as `string | unknown`. We cast it here because we know our normalization logic ensures it's a string (theme ID) or undefined.
	const themeConfig = getThemeById((customize?.config.chatBotConfig as string) || undefined);

	const { messages, isSending, sendMessage, resetSession } = useAgentChatSession({
		agentId,
		agentName: heading,
		initialAssistantText: `You're chatting with ${heading}. Ask anything to get started.`,
		persistSessionKey: `support_flow_chat_session_${agentId}`,
	});

	const messagesEndRef = useRef<HTMLDivElement>(null);

	// Fetch customization & name
	useEffect(() => {
		let cancelled = false;

		const init = async () => {
			if (!agentId) {
				if (!cancelled) setIsLoading(false);
				return;
			}
			try {
				const data = await fetchCustomizeChat(agentId);

				if (cancelled) return;

				if (data) {
					// Logic to handle backward compatibility for chatBotConfig
					let themeVal = "purple";
					let nameVal = data.agent?.name;
					let iconVal = data.agent?.profilePic;

					const configRaw = data.config?.chatBotConfig;

					if (configRaw) {
						try {
							let c: any = configRaw;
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

					if (nameVal) setDynamicAgentName(nameVal);
					if (iconVal) setAvatarUrl(iconVal);

					// We construct a normalized object to allow getThemeById to work
					// The getThemeById function expects a string ID.
					// We'll update the 'customize' state to hold this normalized ID in a way that getThemeById usage below works.
					// Existing usage: const themeConfig = getThemeById(customize?.config.chatBotConfig);
					// So we need to mutate data.config.chatBotConfig to be the theme ID string.
					const normalizedData = {
						...data,
						config: {
							...data.config,
							chatBotConfig: themeVal,
						},
					};

					setCustomize(normalizedData);
				}
			} catch (e) {
				console.warn("Chat init failed", e);
			} finally {
				if (!cancelled) {
					setIsLoading(false);
				}
			}
		};

		init();

		return () => {
			cancelled = true;
		};
	}, [agentId]);

	useEffect(() => {
		if (messagesEndRef.current) {
			messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
		}
		if (!isLoading) {
			if (customize?.config?.chatBotConfig) {
				const effectiveTheme = getThemeById(customize.config.chatBotConfig as string);
				window.parent.postMessage(
					{
						type: "bellagent-chat-ready",
						config: {
							iconUrl: avatarUrl,
							theme: {
								botMessageBg: effectiveTheme.colors.botMessage.bg,
								botMessageText: effectiveTheme.colors.botMessage.text,
							},
						},
					},
					"*"
				);
			} else {
				window.parent.postMessage({ type: "bellagent-chat-ready" }, "*");
			}
		}
	}, [messages, isSending, isLoading, customize]);

	const lastMessage = messages[messages.length - 1];
	const isChatEnded = lastMessage?.meta?.end_chat === true;
	const canSend = inputValue.trim().length > 0 && !isChatEnded;

	if (!agentId) {
		return (
			<ThemeProvider theme={baseTheme}>
				<Alert severity="error" variant="outlined" sx={{ maxWidth: 420 }}>
					Missing agent configuration. Please verify the embed script includes a valid{" "}
					<code>data-agent-id</code>.
				</Alert>
			</ThemeProvider>
		);
	}

	const handleSend = async () => {
		if (!canSend) return;
		const message = inputValue;
		setInputValue("");
		try {
			await sendMessage(message);
		} catch {
			// error already surfaced inside the chat list data
		}
	};

	if (isLoading) {
		return (
			<ThemeProvider theme={baseTheme}>
				<Paper
					elevation={6}
					sx={{
						width: "100%",
						maxWidth: 420,
						height: "100vh",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						borderRadius: 4,
						overflow: "hidden",
						maxHeight: 540,
					}}
				>
					<CircularProgress />
				</Paper>
			</ThemeProvider>
		);
	}

	return (
		<ThemeProvider theme={baseTheme}>
			<Paper
				elevation={6}
				sx={{
					width: "100%",
					maxWidth: 420,
					height: "100vh",
					maxHeight: "540px",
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
						gap: 2,
					}}
				>
					<Avatar
						aria-label="recipe"
						src={avatarUrl}
						alt={heading}
						sx={{
							display: "inline-flex",
							justifyContent: "center",
							alignItems: "center",
							width: 48,
							height: 48,
							borderRadius: "100px",
							bgcolor: themeConfig.id === "dark" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)",

							"& .MuiAvatar-img": {
								objectFit: "cover",
								width: "100%",
								height: "100%",
								borderRadius: "50%",
							},
						}}
					/>
					<Box sx={{ flexGrow: 1 }}>
						<Typography variant="h6" fontWeight={600}>
							{heading}
						</Typography>
					</Box>
					<Button
						variant="contained"
						size="small"
						onClick={() => resetSession(true)}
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

				{/* Chat Body */}
				<Box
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
					{messages.map((msg) => (
						<Bubble key={msg.id} message={msg} themeConfig={themeConfig} />
					))}
					{isSending && (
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
						display: "flex",
						gap: 1,
						borderTop: "1px solid",
						borderColor: themeConfig.colors.footer.border,
						bgcolor: themeConfig.colors.footer.bg,
					}}
				>
					<TextField
						fullWidth
						size="small"
						value={inputValue}
						onChange={(e) => setInputValue(e.target.value)}
						placeholder={isChatEnded ? "Chat ended" : "Type a message…"}
						disabled={isChatEnded}
						onKeyDown={(e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								void handleSend();
							}
						}}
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
						variant="contained"
						disableElevation
						disabled={!canSend || isSending || isChatEnded}
						onClick={() => void handleSend()}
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
						{isSending ? "Sending…" : "Send"}
					</Button>
				</Box>

				{/* Footer */}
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
								? "/images/bellagent-white-logo-bold.svg"
								: "/images/bellagent-logo-bold.svg"
						}
						alt="Bellagent Logo"
						style={{ height: "14px", width: "auto" }}
					/>
				</Box>
			</Paper>
		</ThemeProvider>
	);
}
