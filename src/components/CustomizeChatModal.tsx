import React, { useEffect } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	Box,
	Select,
	MenuItem,
	FormControl,
	Avatar,
	ListItemIcon,
	ListItemText,
	type SelectChangeEvent,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";

import { THEME_OPTIONS, type ChatbotTheme } from "../constants/chatbotThemes";

type Props = {
	open: boolean;
	onClose: () => void;
	onSubmit: (config: string) => Promise<void> | void;
	previousData?: {
		chatBotConfig: string;
		completedModal: string[];
		completedNodeId: number;
	};
};

const ExampleChatBubble: React.FC<{
	from: "agent" | "customer";
	text: string;
	time?: string;
	theme: ChatbotTheme;
}> = ({ from, text, time, theme }) => {
	const isAgent = from === "agent";

	// Use theme colors
	const bubbleBg = isAgent ? theme.colors.botMessage.bg : theme.colors.userMessage.bg;
	const bubbleText = isAgent ? theme.colors.botMessage.text : theme.colors.userMessage.text;
	const avatarBg = theme.colors.botMessage.avatarBg;

	const defaultAvatarColor = "#C7B8FF";

	return (
		<div className={`chat-list ${isAgent ? "justify-start pl-14" : "justify-end"}`}>
			{isAgent ? (
				<Avatar
					sx={{ width: 40, height: 40, bgcolor: avatarBg ?? defaultAvatarColor }}
					className={`chat-avatar bg ${isAgent ? "left-0" : ""}`}
				>
					LQ
				</Avatar>
			) : (
				<Avatar
					sx={{
						bgcolor: theme.isDark ? "#0f1720" : "#EDEFF1",
						color: theme.isDark ? "#E6EEF8" : "text.primary",
						width: 40,
						height: 40,
					}}
					className={`chat-avatar bg ${isAgent ? "left-0" : ""}`}
				/>
			)}
			<div className="message-area">
				<div className="message-top">
					{isAgent && (
						<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
							Linkedin Qualifier
						</span>
					)}
					{!!time && <span className="time">{time}</span>}
				</div>
				<div
					className="message-box"
					style={{
						backgroundColor: bubbleBg,
						color: bubbleText,
						border: isAgent ? undefined : "none", // Keep existing style logic where user bubbles might have no border if they are solid color
					}}
				>
					{text}
				</div>
			</div>
		</div>
	);
};

export default function CustomizeChatModal({ open, onClose, onSubmit, previousData }: Props) {
	const [selectedTheme, setSelectedTheme] = React.useState<string>("purple");
	// const theme = useTheme();

	const current = THEME_OPTIONS.find((t) => t.id === selectedTheme) ?? THEME_OPTIONS[0];
	// const isDarkPreview = current.isDark; // not strictly needed as variable anymore if we use current.isDark

	const handleChange = (e: SelectChangeEvent<string>) => {
		setSelectedTheme(e.target.value as string);
	};

	const resetToDefault = () => {
		setSelectedTheme("purple");
	};

	const saveTheme = async () => {
		await onSubmit(selectedTheme);
		onClose();
	};

	useEffect(() => {
		if (previousData) {
			setSelectedTheme(previousData.chatBotConfig);
		}
	}, [previousData]);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			// maxWidth="md"
			// fullWidth
			aria-labelledby="customize-chat-title"
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>Customize Chat Appearance</DialogTitle>
			{/* <DialogTitle
				sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
				id="customize-chat-title"
			>
				<Typography variant="h6" component="div">
					Customize Chat Appearance
				</Typography>

				<IconButton size="small" onClick={onClose} aria-label="Close customize dialog">
					<CloseIcon />
				</IconButton>
			</DialogTitle> */}

			<DialogContent>
				<span className="block mb-3">
					Choose a theme to match your brand. Pick from preset colors or switch to dark mode and preview how
					your chat will look in real time.
				</span>
				<FormControl fullWidth sx={{ mb: 3 }}>
					{/* <InputLabel id="theme-select-label">Choose a theme</InputLabel> */}
					<Select
						labelId="theme-select-label"
						value={selectedTheme}
						onChange={handleChange}
						size="small"
						renderValue={(value) => {
							const t = THEME_OPTIONS.find((x) => x.id === value) || THEME_OPTIONS[0];
							return (
								<div className="flex gap-2.5 items-center text-[15px] leading-[20px] font-semibold">
									<Box
										sx={{
											width: 22,
											height: 22,
											borderRadius: "50%",
											bgcolor: t.colors.botMessage.avatarBg,
											border: t.id === "dark" ? "1px solid rgba(255,255,255,0.12)" : undefined,
										}}
									/>
									<span>{t.label}</span>
								</div>
							);
						}}
						MenuProps={{
							PaperProps: { sx: { maxHeight: 320 } },
						}}
					>
						{THEME_OPTIONS.map((t) => (
							<MenuItem key={t.id} value={t.id} className="flex gap-0 items-center">
								<ListItemIcon sx={{ minWidth: 36 }}>
									<Box
										sx={{
											width: 22,
											height: 22,
											borderRadius: "50%",
											bgcolor: t.colors.botMessage.avatarBg,
											border: t.id === "dark" ? "1px solid rgba(255,255,255,0.12)" : undefined,
										}}
									/>
								</ListItemIcon>

								<ListItemText
									primary={t.label}
									className="text-[15px] leading-[20px] !font-semibold !text-gray-900 dark:!text-white"
								/>

								{selectedTheme === t.id && (
									<ListItemIcon sx={{ minWidth: 28 }}>
										<CheckIcon fontSize="small" color={t.id === "dark" ? "inherit" : "primary"} />
									</ListItemIcon>
								)}
							</MenuItem>
						))}
					</Select>
				</FormControl>

				{/* Preview panel */}
				<div
					className="n-border-box !mt-0 text-gray-900 dark:text-white"
					style={{ backgroundColor: current.colors.chatBody.bg }} // Apply body background to preview container
				>
					<span className="text-[18px] lg:text-[20px] leading-[22px] lg:leading-[24px] font-semibold w-full text-left mb-6">
						Example Response
					</span>
					<div className="ai-chat-container">
						<div className="chat-list justify-end">
							<div className="message-area">
								<div className="message-top">
									<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
										Customer
									</span>
									<span className="time">Friday 2:20pm</span>
								</div>
								<div className="message-box">
									{/* This was hardcoded text without style, needs update if we want full preview accuracy, but `ExampleChatBubble` handles the dynamic parts usually. Wait, this is a user bubble. */}
									This example bubble is hardcoded HTML structure so we need to inline style it or
									replace it with ExampleChatBubble if we want dynamic colors. Looking at the code, it
									seems `ExampleChatBubble` component is used below for the agent, but this top one is
									raw HTML. Let's replace this raw HTML block with `ExampleChatBubble` for consistency
									or apply styles. Applying styles to the raw div:
								</div>
								{/* Actually, let's just make sure we apply the user theme colors to this raw message-box too */}
								<div
									className="message-box"
									style={{
										backgroundColor: current.colors.userMessage.bg,
										color: current.colors.userMessage.text,
									}}
								>
									Hi there! I found your company on LinkedIn and wanted to learn more about your
									services.
								</div>
							</div>
						</div>

						{/* agent message with avatar */}
						<ExampleChatBubble
							from="agent"
							text={
								"Hi! 👋 Great to meet you — I can help with that.\nCan I ask a few quick questions to better understand your needs?"
							}
							time="Friday 2:20pm"
							theme={current}
						/>

						<div className="chat-list justify-end">
							<div className="message-area">
								<div className="message-top">
									<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
										Customer
									</span>
									<span className="time">Friday 2:20pm</span>
								</div>
								<div
									className="message-box"
									style={{
										backgroundColor: current.colors.userMessage.bg,
										color: current.colors.userMessage.text,
									}}
								>
									Sure!
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2" onClick={resetToDefault}>
						Use default
					</button>
					<button type="button" className="site-btn" onClick={saveTheme}>
						Save theme
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
