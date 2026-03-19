import { useMemo, useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Loader2, MessageSquareOff } from "lucide-react";
import { Tooltip } from "@mui/material";

import AgentCreatedModal1 from "@/components/AgentCreatedModal1";
import { useGetAiAgentQuery, usePublishAiAgentMutation, useUpdateAiAgentMutation } from "@/store/api/aiAgentApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import AgentAvatar from "@/components/ai/AgentAvatar";
import { useAgentChatSession } from "@/features/chat/useAgentChatSession";
import { THEME_OPTIONS, type ChatbotTheme } from "@/constants/chatbotThemes";

const ExampleChatBubble: React.FC<{
	from: "agent" | "customer";
	text: string;
	time?: string;
	theme: ChatbotTheme;
}> = ({ from, text, time, theme }) => {
	const isAgent = from === "agent";
	const bubbleBg = isAgent ? theme.colors.botMessage.bg : theme.colors.userMessage.bg;
	const bubbleText = isAgent ? theme.colors.botMessage.text : theme.colors.userMessage.text;
	const bubbleBorder = theme.colors.userMessage.border;

	return (
		<div className={`chat-list ${isAgent ? "justify-start" : "justify-end"} flex w-full mb-2`}>
			<div className="message-area !w-auto !max-w-[85%]">
				<div className="message-top">{!!time && <span className="time">{time}</span>}</div>
				<div
					className={`message-box !border-0 !rounded-[8px] ${isAgent ? "!rounded-tl-[0px]" : "!rounded-tr-[0px]"}`}
					style={{
						backgroundColor: bubbleBg,
						color: bubbleText,
						borderColor: bubbleBorder,
					}}
				>
					{text}
				</div>
			</div>
		</div>
	);
};

export default function AddAiAgentDeploymentPage1() {
	const { id } = useParams<{ id: string }>();
	const { data: agentInfo, isLoading } = useGetAiAgentQuery(id!, { skip: !id });
	const [publishAiAgent, { isLoading: isPublishing }] = usePublishAiAgentMutation();
	const [isModalOpen, setModalOpen] = useState(false);
	const navigate = useNavigate();
	const location = useLocation();
	const useV2 = location.state?.useV2;

	const [isEditingName, setIsEditingName] = useState(false);
	const [tempName, setTempName] = useState("");
	const [loading, setLoading] = useState(false);
	const [updateAgentName] = useUpdateAiAgentMutation();
	const [chatInput, setChatInput] = useState("");
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const isV2Template = agentInfo?.template?.slug === "template-1-chatbot-v2";
	const isPublished = agentInfo?.isPublished === true;

	const {
		messages,
		isSending: isChatSending,
		sendMessage: sendChatMessage,
	} = useAgentChatSession({
		agentId: id || "",
		agentName: agentInfo?.name || "AI Agent",
		initialAssistantText: "Hi! Send a quick message to preview your AI Agent's real response.",
		useV2: isV2Template,
		enabled: isPublished,
	});

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, isChatSending]);

	// Extract theme config
	const currentTheme = useMemo(() => {
		let themeId = "purple";
		const agentData = agentInfo as any;
		if (agentData?.chatBotConfig) {
			try {
				let config: any = agentData.chatBotConfig;
				if (typeof config === "string") {
					if (config.startsWith("{")) {
						config = JSON.parse(config);
					} else {
						config = { theme: config };
					}
				}
				if (config.theme) themeId = config.theme;
			} catch (e) {
				console.error("Failed to parse chatBotConfig", e);
				if (typeof agentData.chatBotConfig === "string") {
					themeId = agentData.chatBotConfig;
				}
			}
		}
		return THEME_OPTIONS.find((t) => t.id === themeId) ?? THEME_OPTIONS[0];
	}, [agentInfo]);

	// Extract custom icon if any
	// const previewUrl = useMemo(() => {
	// 	const defaultIcon = "/images/icons/message-dots-circle-2.svg";
	// 	let iconUrl = defaultIcon;
	// 	const agentData = agentInfo as any;
	// 	if (agentData?.chatBotConfig) {
	// 		try {
	// 			const config =
	// 				typeof agentData.chatBotConfig === "string" && agentData.chatBotConfig.startsWith("{")
	// 					? JSON.parse(agentData.chatBotConfig)
	// 					: null;
	// 			if (config?.icon) {
	// 				iconUrl = config.icon;
	// 			}
	// 		} catch {
	// 			// ignore parse errors
	// 		}
	// 	}
	// 	if (iconUrl === defaultIcon && agentInfo?.profilePic) {
	// 		iconUrl = agentInfo.profilePic;
	// 	}
	// 	return iconUrl;
	// }, [agentInfo]);

	const disabledInput = !isPublished || messages[messages.length - 1]?.meta?.end_chat === true || isChatSending;

	const handleChatSend = async () => {
		const trimmed = chatInput.trim();
		if (!trimmed) return;
		setChatInput("");
		try {
			await sendChatMessage(trimmed);
		} catch {
			// errors handled internally by useAgentChatSession
		}
	};

	if (isLoading || isPublishing) {
		return (
			// <ThemeProvider theme={theme}>
			// 	{/* <CssBaseline /> */}
			// 	<Container maxWidth="lg" sx={{ pt: 6, pb: 6 }}>
			// 		<Box sx={{ minHeight: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
			// 		</Box>
			// 	</Container>
			// </ThemeProvider>
			<div className="min-h-[400px] flex items-center justify-center">
				<SectionLazyLoader />
			</div>
		);
	}

	const handleLaunch = async () => {
		if (!id) return;
		// if already published -> just open modal
		if (agentInfo?.isPublished) {
			setModalOpen(true);
			return;
		}
		try {
			await publishAiAgent(id).unwrap();
			// after publish:
			// you can route based on selectedChannel or simply open modal
			// for Inbound Lead Qualifier we open AgentCreatedModal1
			setModalOpen(true);
		} catch (e) {
			console.error("publish failed", e);
			// you can show toast here (project uses react-toastify elsewhere)
		}
	};

	return (
		<div className="text-gray-900 dark:text-white">
			{/* <ThemeProvider theme={theme}> */}
			{/* <CssBaseline /> */}
			{/* <Container> */}
			{/* ... step pills and layout unchanged ... */}

			{/* Step row */}
			{/* <Box sx={{ mb: 4, display: "flex", alignItems: "center", flexWrap: "wrap" }}>
					<StepPill label="1. Template" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="2. Details" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="3. Configure" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="4. Review" active />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="5. Launch" />
				</Box> */}
			<div className="agentCreate-steps mt-0 !mb-7">
				{["1. Template", "2. Details", "3. Configure", "4. Review", "5. Launch"].map((step, index) => (
					<div key={index} className="step-btnset">
						<span className={`step-btn ${index === 3 ? "active" : ""}`}>
							{index < 3 && <img src="/images/icons/check-circle.svg" alt="" className="step-check" />}
							{step}
						</span>
						{index < 4 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
					</div>
				))}
			</div>

			<h2 className="text-[20px] sm:text-[24px] leading-[28px] sm:leading-[30px] text-center mb-6">
				Your automation is ready to review
			</h2>

			<div className="flex flex-wrap max-w-280 mx-auto">
				{/* Left card */}
				<div className="flex flex-col items-center w-full lg:w-1/2 lg:px-6 pb-10 lg:pb-0 text-center">
					{/* <Avatar
						className="new-user-circle !text-[36px] !font-semibold !w-[122px] !h-[122px] !bg-[var(--warning-300)]"
						alt="LQ"
					>
						IL
					</Avatar> */}
					<AgentAvatar
						name={agentInfo?.name}
						profilePic={agentInfo?.profilePic}
						colorCode={agentInfo?.colorCode}
						size={122}
						className="new-user-circle !text-[36px] !font-semibold"
					/>
					{/* <h2 className="text-[24px] leading-[30px] font-semibold mt-5">
						Inbound Lead Qualifier
						<button className="icon-btn">
							<img src="/images/icons/edit-icon-2.svg" alt="" />
						</button>
					</h2> */}
					<h2 className="text-[24px] leading-[30px] font-semibold mt-5">
						{isEditingName ? (
							<div className="flex items-center gap-1">
								<input
									value={tempName}
									onChange={(e) => setTempName(e.target.value)}
									className="w-full py-2 px-3 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--brand-500)] focus:border-[var(--brand-500)] disabled:opacity-50 disabled:cursor-not-allowed"
									maxLength={50}
								/>

								<div className="inline-flex ml-auto">
									<button
										className="icon-btn md"
										disabled={loading}
										onClick={async () => {
											if (!tempName.trim() || tempName.trim().length < 3) return;

											setLoading(true);

											await updateAgentName({
												id: id!,
												changes: { name: tempName.trim() },
											});

											setLoading(false);
											setIsEditingName(false);
										}}
									>
										{loading ? (
											<>
												<div className="loader-spinner border-3 border-t-transparent w-5 h-5 rounded-full animate-spin border-[var(--success-500)]"></div>
											</>
										) : (
											<img src="/images/icons/check-circle.svg" alt="" className="default" />
										)}
									</button>

									<button className="icon-btn md" onClick={() => setIsEditingName(false)}>
										<img src="/images/icons/cross-circle.svg" alt="" className="default" />
									</button>
								</div>
							</div>
						) : (
							<>
								{agentInfo?.name}
								<button
									className="icon-btn ml-1"
									onClick={() => {
										setTempName(agentInfo?.name || "");
										setIsEditingName(true);
									}}
								>
									<img src="/images/icons/edit-icon-2.svg" alt="" />
								</button>
							</>
						)}
					</h2>
					<h3 className="text-[20px] leading-[26px] mt-4">{agentInfo?.template?.name}</h3>
					<span className="text-gray-600 dark:text-gray-300 text-[16px] leading-[24px] mt-4">
						With Qualification Studio, your agent will automatically qualify inbound leads with scoring
						rules and update your customer database in real time.
					</span>
					<button onClick={() => navigate(-1)} className="site-btn border-btn gray md mt-5">
						Continue configuring
					</button>
					<button className="site-btn md mt-4" onClick={handleLaunch}>
						Launch Qualification Studio
					</button>
				</div>

				{/* Right preview */}
				<div className="flex flex-col w-full lg:w-1/2">
					<div className="n-border-box !mt-0 h-full min-h-[500px] flex flex-col">
						{/* <div className="flex items-center justify-between w-full mb-6">
							<span className="text-[18px] lg:text-[20px] leading-[22px] lg:leading-[24px] font-semibold text-left">
								Preview your qualifier
							</span>
						</div> */}
						<div className="flex flex-col w-full text-left mb-4">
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
						</div>

						<div className="flex-1 w-full bg-gray-50 dark:bg-gray-900 rounded-[12px] overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col">
							{/* Header */}
							{/* <div
								className="flex items-center gap-3 p-4.5"
								style={{
									backgroundColor: currentTheme.colors.botMessage.bg,
									color: currentTheme.colors.botMessage.text,
								}}
							>
								<span
									className={`inline-flex justify-center items-center w-12 h-12 rounded-full ${currentTheme.isDark ? "bg-white/20" : "bg-black/20"}`}
								>
									<img
										src={previewUrl}
										alt="Chat avatar"
										className="block w-full h-full object-cover object-center rounded-full"
									/>
								</span>
								<span
									className="block text-[20px] leading-[24px] font-semibold"
									style={{ color: currentTheme.colors.botMessage.text }}
								>
									{agentInfo?.name || "Prospect Link Qualifier"}
								</span>
							</div> */}

							{/* Chat Body */}
							{isPublished ? (
								<div
									className="flex-1 overflow-y-auto p-4.5 min-h-[300px] max-h-75"
									// style={{
									// 	backgroundColor: currentTheme.colors.chatBody.bg,
									// }}
								>
									<div className="ai-chat-container !gap-3">
										{messages.map((msg) => (
											<ExampleChatBubble
												key={msg.id}
												from={msg.role === "agent" ? "agent" : "customer"}
												text={msg.content}
												theme={currentTheme}
											/>
										))}
										{isChatSending && (
											<div className="chat-list justify-start flex w-full mb-2">
												<div className="message-area !w-auto">
													<div
														className="message-box !border-0 !rounded-[8px] !rounded-tl-[0px] flex justify-center items-center h-10 w-16"
														style={{
															backgroundColor: currentTheme.colors.botMessage.bg,
															borderColor: currentTheme.colors.userMessage.border,
														}}
													>
														<div className="typing-indicator flex items-center justify-center gap-1">
															<span
																className="w-1.5 h-1.5 rounded-full bg-white/70 animate-bounce"
																style={{
																	animationDelay: "0ms",
																	backgroundColor:
																		currentTheme.colors.botMessage.text,
																}}
															></span>
															<span
																className="w-1.5 h-1.5 rounded-full bg-white/70 animate-bounce"
																style={{
																	animationDelay: "150ms",
																	backgroundColor:
																		currentTheme.colors.botMessage.text,
																}}
															></span>
															<span
																className="w-1.5 h-1.5 rounded-full bg-white/70 animate-bounce"
																style={{
																	animationDelay: "300ms",
																	backgroundColor:
																		currentTheme.colors.botMessage.text,
																}}
															></span>
														</div>
													</div>
												</div>
											</div>
										)}
										<div ref={messagesEndRef} />
									</div>
								</div>
							) : (
								<div className="flex-1 flex flex-col items-center justify-center p-6 text-center min-h-[300px] max-h-75 bg-gray-50/50 dark:bg-gray-900/50">
									<div className="w-16 h-16 mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
										<MessageSquareOff className="w-8 h-8 text-gray-400 dark:text-gray-500" />
									</div>
									<h4 className="text-[18px] font-semibold text-gray-900 dark:text-white mb-2">
										Chat unavailable
									</h4>
									<p className="text-[14px] text-gray-500 dark:text-gray-400 max-w-[250px] m-0">
										Publish the agent to enable conversations.
									</p>
								</div>
							)}

							{/* Input Footer */}
							<div
								className={`flex flex-col border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800`}
								// style={{ backgroundColor: currentTheme.colors.footer.bg }}
							>
								<div className="flex items-center gap-2.5 py-4 px-4.5">
									<Tooltip
										title={
											!isPublished
												? "Agent is not published yet. Please publish the agent to start chatting."
												: ""
										}
										placement="top"
										disableHoverListener={isPublished}
									>
										<div className="flex-1 min-w-0">
											<input
												type="text"
												value={chatInput}
												onChange={(e) => setChatInput(e.target.value)}
												onKeyDown={(e) => {
													if (e.key === "Enter" && !e.shiftKey) {
														e.preventDefault();
														void handleChatSend();
													}
												}}
												disabled={disabledInput}
												className="field w-full border disabled:opacity-50 disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed !border-[#3c3c3c] dark:!border-gray-600"
												placeholder={
													!isPublished
														? "Agent not published"
														: disabledInput && !isChatSending
															? "Chat ended"
															: "Type a message..."
												}
											/>
										</div>
									</Tooltip>
									<Tooltip
										title={
											!isPublished
												? "Agent is not published yet. Please publish the agent to start chatting."
												: ""
										}
										placement="top"
										disableHoverListener={isPublished}
									>
										<div>
											<button
												onClick={() => void handleChatSend()}
												disabled={disabledInput || !chatInput.trim()}
												className="site-btn md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[80px]"
												style={{
													backgroundColor: currentTheme.isDark
														? "#ced0d2"
														: currentTheme.colors.botMessage.bg,
													color: currentTheme.isDark
														? "#22"
														: currentTheme.colors.botMessage.text,
												}}
											>
												{isChatSending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send"}
											</button>
										</div>
									</Tooltip>
								</div>
								<div
									className={`flex flex-wrap items-center justify-center gap-2 border-t py-2.5 px-4.5 text-xs leading-[16px] border-t-[#f5f5f5] dark:border-t-gray-700`}
									// style={{
									// 	borderTopColor: currentTheme.colors.footer.border,
									// 	color: currentTheme.colors.footer.text,
									// }}
								>
									Powered by{" "}
									<img
										src="/images/bellagent-logo-bold.svg"
										alt="Logo"
										className="h-3.5 w-auto dark:hidden"
									/>
									<img
										src="/images/bellagent-white-logo-bold.svg"
										alt="Logo"
										className="h-3.5 w-auto hidden dark:inline-flex"
									/>
									{/* {currentTheme.isDark ? (
										<img
											src="/images/bellagent-white-logo.svg"
											alt="Logo"
											className="h-3.5 w-auto"
										/>
									) : (
										<img src="/images/bellagent-logo.svg" alt="Logo" className="h-3.5 w-auto" />
									)} */}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
			{/* </Container> */}

			<AgentCreatedModal1 open={isModalOpen} onClose={() => setModalOpen(false)} useV2={useV2} />
			{/* </ThemeProvider> */}
		</div>
	);
}
