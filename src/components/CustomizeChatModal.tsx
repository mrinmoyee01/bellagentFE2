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

/**
 * Theme definitions matching the screenshots.
 * color = primary bubble color (used for agent bubble background and avatar ring).
 * avatarBg = avatar circle background.
 * previewBg = preview bubble / container accents if needed.
 * darkMode = whether selecting this theme should switch preview to dark appearance.
 */
const THEME_OPTIONS = [
	{
		id: "purple",
		label: "Purple (Default)",
		color: "rgba(199,184,255,0.85)",
		avatarBg: "#C7B8FF",
		previewBg: "rgba(199,184,255,0.18)",
		darkMode: false,
	},
	{
		id: "yellow",
		label: "Yellow",
		color: "rgba(255,223,120,0.92)",
		avatarBg: "#FFD86B",
		previewBg: "rgba(255,223,120,0.18)",
		darkMode: false,
	},
	{
		id: "green",
		label: "Green",
		color: "rgba(172,241,196,0.9)",
		avatarBg: "#9AE6B4",
		previewBg: "rgba(172,241,196,0.18)",
		darkMode: false,
	},
	{
		id: "blue",
		label: "Blue",
		color: "rgba(206,236,255,0.9)",
		avatarBg: "#8FD8FF",
		previewBg: "rgba(206,236,255,0.2)",
		darkMode: false,
	},
	{
		id: "pink",
		label: "Pink",
		color: "rgba(255,215,235,0.9)",
		avatarBg: "#FFC7E0",
		previewBg: "rgba(255,215,235,0.18)",
		darkMode: false,
	},
	{
		id: "dark",
		label: "Dark mode",
		color: "#0f1720",
		avatarBg: "#1E293B",
		previewBg: "#0b1220",
		darkMode: true,
	},
];

const ExampleChatBubble: React.FC<{
	from: "agent" | "customer";
	text: string;
	time?: string;
	themeColor?: string;
	isDarkPreview?: boolean;
	avatarBg?: string;
}> = ({ from, text, time, isDarkPreview, avatarBg }) => {
	const isAgent = from === "agent";

	// const customerBubbleBg = isDarkPreview ? "#111827" : "#ffffff";
	// const customerBorder = isDarkPreview ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)";
	// const agentBg = isDarkPreview ? "rgba(141,196,255,0.12)" : (themeColor ?? "rgba(199,184,255,0.6)");

	// const textColor = isDarkPreview ? "#E6EEF8" : "text.primary";
	// const captionColor = isDarkPreview ? "rgba(255,255,255,0.6)" : undefined;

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
						bgcolor: isDarkPreview ? "#0f1720" : "#EDEFF1",
						color: isDarkPreview ? "#E6EEF8" : "text.primary",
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
				<div className="message-box ai">{text}</div>
			</div>
		</div>
	);
};

export default function CustomizeChatModal({ open, onClose, onSubmit, previousData }: Props) {
	const [selectedTheme, setSelectedTheme] = React.useState<string>("purple");
	// const theme = useTheme();

	const current = THEME_OPTIONS.find((t) => t.id === selectedTheme) ?? THEME_OPTIONS[0];
	const isDarkPreview = current.darkMode;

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
											bgcolor: t.avatarBg,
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
											bgcolor: t.avatarBg,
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
				<div className="n-border-box !mt-0 text-gray-900 dark:text-white">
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
							themeColor={current.previewBg}
							isDarkPreview={isDarkPreview}
							avatarBg={current.avatarBg}
						/>

						<div className="chat-list justify-end">
							<div className="message-area">
								<div className="message-top">
									<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
										Customer
									</span>
									<span className="time">Friday 2:20pm</span>
								</div>
								<div className="message-box">Sure!</div>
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
