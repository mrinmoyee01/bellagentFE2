import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
	Avatar,
	Box,
	Button,
	CardHeader,
	CircularProgress,
	CssBaseline,
	Paper,
	Stack,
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
const defaultAvatarUrl = "/assets/icons/bot.png";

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
					// borderRadius: 2,
					borderRadius: isUser ? "16px 16px 0 16px" : "16px 16px 16px 0",
					"& p": { m: 0 },
					"& a": { color: "inherit" },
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

	const [sessionId, setSessionId] = useState<string>("");

	useEffect(() => {
		// Try to get existing session ID from localStorage
		const existingId = localStorage.getItem("chatbot_session_id");

		if (existingId) {
			setSessionId(existingId);
			return;
		}
		const id = createRandomIdWithTimestamp();
		setSessionId(id);
		localStorage.setItem("chatbot_session_id", id);
	}, []);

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

	// Fetch Customization & Name Effect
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

				// We can update the customize object to match what getThemeById expects?
				// getThemeById expects just the ID string usually, or we can update getThemeById?
				// Actually `getThemeById(customize?.chatBotConfig)` was the old usage.
				// If I change customize structure locally, I should update usage below.

				// Let's attach our parsed values to a local state or normalized object
				setCustomize({ ...cfg?.config, chatBotConfig: themeVal }); // Passing just ID here for backward compatibility with getThemeById

				setAvatarUrl(iconVal || defaultAvatarUrl);
				if (nameVal) setDynamicAgentName(nameVal);
			} catch (e) {
				console.warn("customize-chat/name load error", e);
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
		setMessages([{ role: "assistant", text: "Hi, may I know your name?", ts: Date.now() }]);
		const t = setTimeout(() => {
			// Rely on the main loading effect if agentId exists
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
				setMessages((prev) => [...prev, { role: "assistant", text: responseMsg, ts: Date.now() }]);
			}
			setIsBotTyping(false);
		} catch (e) {
			console.error(e);
			setIsBotTyping(false);
		}
	}

	const headerTitle = dynamicAgentName || initialAgentName || "Assistant";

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
							px: 2.5,
							py: 1.5,
							bgcolor: themeConfig.colors.header.bg,
							color: themeConfig.colors.header.text,
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<CardHeader
							avatar={<Avatar aria-label="recipe" src={avatarUrl} />}
							title={
								<Typography variant="h6" fontWeight={600}>
									{headerTitle}
								</Typography>
							}
							sx={{
								p: 0,
							}}
							// subheader="September 14, 2016"
						/>
					</Box>

					{/* <Divider /> */}

					{/* Message List */}
					<Box
						ref={chatRef}
						sx={{
							flexGrow: 1,
							overflowY: "auto",
							px: 2.5,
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
							p: 1.5,
							pt: 0,
							bgcolor: themeConfig.colors.chatBody.bg,
							position: "relative",
							// bgcolor: themeConfig.colors.footer.bg,
							// borderTop: "1px solid",
							// borderColor: themeConfig.colors.footer.border,
						}}
					>
						<Stack direction="row" spacing={1}>
							<TextField
								fullWidth
								size="small"
								value={input}
								onChange={(e) => setInput(e.target.value)}
								placeholder="Type a message…"
								sx={{
									borderRadius: 25,
									boxShadow: "0 1px 4px 1px rgba(0,0,0,0.1)",
									"& .MuiFormControl-root": {
										borderRadius: 25,
									},
									"& .MuiInputBase-root": {
										borderRadius: 25,
									},
									"& .MuiInputBase-input": {
										borderRadius: 25,
										color: themeConfig.colors.input.text,
										height: 30,
										paddingRight: 6,
									},
									"& fieldset": {
										borderRadius: 25,
										borderColor: "rgba(0, 0, 0, 0.23) !important",
										paddingRight: 6,
									},
									"& .MuiOutlinedInput-root": {
										bgcolor: themeConfig.colors.input.bg,
										fontSize: "13px",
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
								disabled={!input.trim() || isBotTyping}
								onClick={() => void onSend()}
								sx={{
									height: "40px !important",
									width: "40px !important",
									minWidth: "40px !important",
									padding: "0 !important",
									margin: "0 !important",
									borderRadius: 100,
									position: "absolute",
									top: 3,
									right: 17,
									zIndex: 2,
									background: "transparent !important",
									cursor: "pointer",
									// bgcolor: themeConfig.colors.button.bg,
									// color: themeConfig.colors.button.text,
									"&:hover": {
										// bgcolor: themeConfig.colors.button.bg,
										// opacity: 0.9
										background: "rgba(0,0,0,0.05) !important",
									},
									"&:disabled": {
										// bgcolor: themeConfig.colors.button.bg,
										// color: themeConfig.colors.button.text,
										opacity: 0.3,
										cursor: "default",
									},
									"& svg path": {
										fill: themeConfig.colors.button.bg,
									},
								}}
							>
								<svg
									width="26"
									height="26"
									viewBox="0 0 48 48"
									fill="none"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										d="M44.0624 3.81443C44.7973 4.20775 45.1576 4.67538 45.4686 5.43748C45.6919 6.20755 45.5262 7.01509 45.406 7.79014C45.3892 7.90199 45.3724 8.01383 45.355 8.12906C45.3085 8.43763 45.2613 8.74611 45.214 9.05455C45.1629 9.38813 45.1126 9.72182 45.0621 10.0555C44.9746 10.6338 44.8866 11.212 44.7983 11.7902C44.67 12.6302 44.5425 13.4702 44.415 14.3103C44.2075 15.6786 43.9993 17.0469 43.7909 18.4152C43.5898 19.7349 43.389 21.0546 43.1885 22.3744C43.1762 22.4552 43.164 22.5361 43.1513 22.6195C43.1019 22.9448 43.0525 23.2702 43.0031 23.5956C42.6969 25.6119 42.3905 27.6283 42.0837 29.6445C42.0508 29.8605 42.018 30.0765 41.9851 30.2924C41.8813 30.9749 41.7772 31.6573 41.6726 32.3397C41.4379 33.8698 41.4379 33.8698 41.2138 35.4016C41.1645 35.7475 41.1142 36.0933 41.0638 36.439C41.0322 36.6596 41.0023 36.8803 40.9725 37.1011C40.8277 38.1226 40.5881 38.9621 39.751 39.6181C39.055 40.1046 38.3282 40.1588 37.4999 40.0312C36.6764 39.8283 35.8789 39.5307 35.0808 39.2463C34.7709 39.1365 34.4602 39.0292 34.1496 38.9216C33.5912 38.7278 33.0334 38.5321 32.476 38.3352C31.9524 38.1503 31.4282 37.9671 30.9037 37.7845C30.4301 37.6195 29.9564 37.4544 29.4832 37.2883C27.7791 36.6907 26.0681 36.1135 24.3571 35.536C23.8117 35.3518 23.2664 35.1671 22.7213 34.9819C22.5087 34.9098 22.296 34.8379 22.0833 34.7662C21.7781 34.6634 21.4732 34.5596 21.1684 34.4557C21.0765 34.4249 20.9846 34.3942 20.89 34.3625C20.7651 34.3196 20.7651 34.3196 20.6376 34.2758C20.5646 34.2511 20.4917 34.2264 20.4165 34.2009C20.2499 34.125 20.2499 34.125 20.1562 33.9375C20.7697 33.1474 21.395 32.3685 22.0325 31.5976C22.3763 31.1818 22.7165 30.7634 23.0521 30.3409C23.3132 30.0146 23.5776 29.6911 23.8417 29.3672C24.2317 28.8887 24.6168 28.4069 24.996 27.9199C25.3673 27.4435 25.7513 26.9805 26.1441 26.5217C26.5042 26.099 26.8479 25.6647 27.1893 25.2267C27.5129 24.8118 27.8434 24.4031 28.1776 23.9967C28.8441 23.186 29.5073 22.3729 30.1522 21.5449C30.5238 21.0681 30.9083 20.6047 31.3013 20.1454C31.6497 19.7365 31.9818 19.3165 32.3115 18.8925C32.7196 18.3696 33.1413 17.8584 33.564 17.3473C33.9074 16.9319 34.2472 16.5139 34.5827 16.092C35.3284 15.1592 36.0864 14.236 36.8436 13.3125C35.9311 14.0336 35.0982 14.8476 34.2531 15.6452C33.8815 15.9959 33.5084 16.345 33.1347 16.6933C32.6515 17.1437 32.1691 17.5949 31.6874 18.0469C31.0278 18.6656 30.3668 19.283 29.7054 19.8999C29.4129 20.1728 29.1205 20.4458 28.828 20.7187C28.4776 21.0458 28.1272 21.3729 27.7766 21.6998C27.1732 22.2626 26.5705 22.8261 25.9687 23.3906C25.1933 24.1179 24.416 24.8433 23.6385 25.5684C22.977 26.1854 22.3159 26.8029 21.6562 27.4219C20.8808 28.1492 20.1035 28.8745 19.326 29.5996C19.2098 29.708 19.0936 29.8165 18.9773 29.9249C18.8614 30.0331 18.7454 30.1412 18.6294 30.2494C18.3161 30.5417 18.0034 30.8347 17.6916 31.1286C17.6247 31.1916 17.5578 31.2546 17.4888 31.3195C17.3607 31.4401 17.2327 31.5609 17.1049 31.6818C16.989 31.7908 16.8722 31.8989 16.7544 32.0058C16.5928 32.152 16.5928 32.152 16.4582 32.3107C16.3274 32.4488 16.3274 32.4488 16.0312 32.625C15.8422 32.5957 15.8422 32.5957 15.6241 32.5222C15.5406 32.4947 15.4571 32.4673 15.371 32.439C15.2337 32.3918 15.2337 32.3918 15.0937 32.3437C14.9975 32.312 14.9013 32.2802 14.8021 32.2475C14.4712 32.138 14.141 32.0264 13.8108 31.9145C13.6864 31.8725 13.5621 31.8305 13.4377 31.7884C13.1067 31.6766 12.7758 31.5644 12.445 31.4522C12.2395 31.3826 12.034 31.3129 11.8285 31.2433C10.1101 30.6611 8.39285 30.0757 6.67959 29.4785C6.59909 29.4505 6.51859 29.4225 6.43565 29.3936C3.221 28.2742 3.221 28.2742 2.6249 27.1875C2.35562 26.502 2.33228 25.7631 2.60325 25.0729C3.0812 24.1238 3.92364 23.6561 4.8456 23.2148C4.96804 23.1542 5.09035 23.0934 5.21255 23.0324C5.39683 22.9403 5.58116 22.8483 5.76588 22.7571C6.27396 22.506 6.77064 22.2371 7.26553 21.9609C8.19867 21.4449 9.14644 20.9583 10.0956 20.4726C10.172 20.4335 10.2484 20.3944 10.3271 20.3541C10.6256 20.2014 10.9242 20.0487 11.2227 19.896C12.2123 19.3894 13.1953 18.871 14.1741 18.3438C14.3908 18.2272 14.6074 18.1107 14.8241 17.9941C14.8788 17.9647 14.9335 17.9353 14.9898 17.905C15.9275 17.4011 16.8714 16.91 17.8183 16.4238C17.8847 16.3897 17.9512 16.3555 18.0197 16.3204C18.2786 16.1874 18.5375 16.0545 18.7964 15.9216C19.7613 15.426 20.7205 14.92 21.6756 14.4056C22.8844 13.7549 24.097 13.1134 25.3183 12.4863C25.3847 12.4522 25.4512 12.418 25.5197 12.3829C25.7786 12.2499 26.0375 12.117 26.2964 11.9841C27.2613 11.4885 28.2205 10.9825 29.1756 10.4681C30.3844 9.81741 31.597 9.1759 32.8183 8.5488C32.8847 8.51467 32.9512 8.48053 33.0197 8.44535C33.2786 8.31242 33.5375 8.1795 33.7964 8.04659C34.7592 7.55212 35.7163 7.04743 36.669 6.53391C37.942 5.84813 39.2201 5.17364 40.5058 4.51169C40.5785 4.47414 40.6513 4.43659 40.7263 4.39789C40.9331 4.2913 41.14 4.18501 41.3469 4.07883C41.4399 4.03089 41.4399 4.03089 41.5348 3.98197C42.3165 3.58235 43.23 3.46216 44.0624 3.81443Z"
										fill="white"
									/>
									<path
										d="M17.625 35.25C17.9842 35.2967 18.3274 35.3431 18.6704 35.4612C18.7401 35.4848 18.8098 35.5085 18.8816 35.5329C18.9556 35.5587 19.0297 35.5845 19.106 35.6111C19.1857 35.6384 19.2654 35.6656 19.3476 35.6938C19.6095 35.7835 19.8712 35.8742 20.1328 35.9648C20.3158 36.0278 20.4989 36.0907 20.6819 36.1536C22.1611 36.6623 23.6382 37.177 25.1143 37.6945C25.9283 37.9798 26.7427 38.2626 27.5625 38.5312C27.5625 38.8125 27.5625 38.8125 27.3838 39.0015C27.3035 39.0706 27.2233 39.1397 27.1406 39.2109C27.0546 39.2859 26.9685 39.3608 26.8799 39.438C26.7958 39.51 26.7117 39.582 26.625 39.6562C26.4999 39.7655 26.3749 39.8749 26.25 39.9844C26.1901 40.0366 26.1301 40.0888 26.0684 40.1426C25.846 40.338 25.626 40.536 25.4062 40.7344C25.0672 41.0404 24.7253 41.3426 24.3809 41.6426C24.1585 41.838 23.9385 42.036 23.7187 42.2344C21.3075 44.4067 21.3075 44.4067 19.9098 44.3698C19.1369 44.3062 18.6106 43.9839 18.0937 43.4062C17.7124 42.8173 17.6107 42.2884 17.6144 41.5932C17.6143 41.5246 17.6143 41.456 17.6143 41.3852C17.6144 41.159 17.6151 40.9328 17.6158 40.7065C17.616 40.5494 17.6161 40.3923 17.6162 40.2352C17.6166 39.8222 17.6175 39.4091 17.6186 38.9961C17.6195 38.5744 17.6199 38.1527 17.6204 37.7311C17.6214 36.9041 17.623 36.077 17.625 35.25Z"
										fill="white"
									/>
								</svg>
							</Button>
						</Stack>
					</Box>

					{/* <Divider /> */}

					{/* Branding Footer */}
					<Box
						sx={{
							textAlign: "center",
							py: 0.75,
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
							// src="/images/bellagent-logo.svg"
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
