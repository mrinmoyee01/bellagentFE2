import React, { useEffect, useRef, useState } from "react";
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
	CircularProgress,
	type SelectChangeEvent,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";

import { THEME_OPTIONS, type ChatbotTheme } from "../constants/chatbotThemes";
import { useUpdateAiAgentMutation } from "@/store/api/aiAgentApi";
import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import type { iAiAgent } from "@/types/aiAgentTypes";

type Props = {
	open: boolean;
	onClose: () => void;
	onSubmit: (config: string) => Promise<void> | void;
	previousData?: {
		chatBotConfig: string;
		completedModal: string[];
		completedNodeId: number;
	};
	agentId: string;
	iAiAgent: iAiAgent | undefined;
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
					{/* {isAgent && (
						<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
							Linkedin Qualifier
						</span>
					)} */}
					{!!time && <span className="time">{time}</span>}
				</div>
				<div
					className="message-box !border-0"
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

const iconOptions = ["Use default icon", "Upload a JPG or PNG file (max 5MB)"];
const defaultAvatarUrl = "/assets/icons/bot.png";

export default function CustomizeChatModal({ open, onClose, onSubmit, previousData, agentId, iAiAgent }: Props) {
	const [selectedTheme, setSelectedTheme] = useState<string>("purple");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [previewUrl, setPreviewUrl] = useState<string | null>(iAiAgent?.profilePic || defaultAvatarUrl);
	const [updateAiAgentDetail, { isLoading: updatingDetail }] = useUpdateAiAgentMutation();
	const [iconOption, setIconOption] = useState<string>(
		iAiAgent?.profilePic == defaultAvatarUrl ? iconOptions[0] : iconOptions[1]
	);
	const [fileError, setFileError] = useState<string>("");

	const [getUploadUrl] = useGetPresignedS3UrlMutation();
	const [displayName, setDisplayName] = useState("Prospect Link Qualifier");
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const current = THEME_OPTIONS.find((t) => t.id === selectedTheme) ?? THEME_OPTIONS[0];

	const handleChangeFileOption = (e: SelectChangeEvent<string>) => {
		const value = e.target.value as string;
		setIconOption(value);

		if (!fileInputRef?.current) return;

		if (value === iconOptions[0]) {
			fileInputRef.current.files = null;
			setPreviewUrl(defaultAvatarUrl);
		} else {
			fileInputRef.current.click();
			setPreviewUrl(iAiAgent?.profilePic || null);
		}
	};

	const handleChange = (e: SelectChangeEvent<string>) => {
		setSelectedTheme(e.target.value as string);
	};

	const resetToDefault = () => {
		setSelectedTheme("purple");
	};

	const saveTheme = async () => {
		// setIsSubmitting(true);

		if (fileInputRef.current && fileInputRef.current.files && fileInputRef.current.files.length > 0) {
			try {
				const file = fileInputRef.current.files?.[0];
				console.log(fileInputRef.current);
				if (!file) return;
				setIsSubmitting(true);
				const fileName = file.name;
				const ext = fileName.split(".").pop();
				const {
					data: { presignedUrl, publicUrl },
				} = await getUploadUrl({
					filename_frontend: fileName || "",
					extension: ext,
				}).unwrap();
				await fetch(presignedUrl, {
					method: "PUT",
					headers: { "Content-Type": file.type },
					body: file,
				});

				await updateAiAgentDetail({
					id: agentId,
					changes: {
						profilePic: publicUrl,
					},
				}).unwrap();

				onSubmit(selectedTheme);
				onClose();
			} catch (e: any) {
				console.error(e?.message);
			} finally {
				setIsSubmitting(false);
			}
		} else {
			setIsSubmitting(true);
			await updateAiAgentDetail({
				id: agentId,
				changes: {
					profilePic: previewUrl || "",
				},
			}).unwrap();
			setIsSubmitting(false);

			onSubmit(selectedTheme);
			onClose();
		}
		// setIsSubmitting(false);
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
			aria-labelledby="customize-chat-title"
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle id="customize-chat-title">Customize Chat Appearance</DialogTitle>

			<DialogContent>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
					{/* Left column: customization */}
					<div>
						{/* Display name */}
						<div className="mt-1">
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
								Set display name
							</label>
							<input
								type="text"
								value={displayName}
								onChange={(e) => setDisplayName(e.target.value)}
								className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:text-white"
								placeholder="Enter chat display name"
							/>
						</div>
						{/* Theme selector */}

						<div className="mt-1">
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mt-6 mb-2">
								Set the color theme
							</label>
							<FormControl fullWidth sx={{ mb: 3 }}>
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
														border:
															t.id === "dark"
																? "1px solid rgba(255,255,255,0.12)"
																: undefined,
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
														border:
															t.id === "dark"
																? "1px solid rgba(255,255,255,0.12)"
																: undefined,
													}}
												/>
											</ListItemIcon>

											<ListItemText
												primary={t.label}
												className="text-[15px] leading-[20px] !font-semibold !text-gray-900 dark:!text-white"
											/>

											{selectedTheme === t.id && (
												<ListItemIcon sx={{ minWidth: 28 }}>
													<CheckIcon
														fontSize="small"
														color={t.id === "dark" ? "inherit" : "primary"}
													/>
												</ListItemIcon>
											)}
										</MenuItem>
									))}
								</Select>
							</FormControl>
						</div>

						{/* Icon/avatar option */}
						<div className="mt-1">
							<input
								type="file"
								accept="image/png"
								ref={fileInputRef}
								className="hidden"
								onChange={(e) => {
									const file = e.target.files?.[0];
									if (!file) return;

									const ALLOWED_TYPES = ["image/png"];
									const MAX_FILE_SIZE = 1 * 1024 * 1024;

									if (!ALLOWED_TYPES.includes(file.type)) {
										setFileError("Only PNG files are allowed.");
										setIconOption("Use default icon");
										return;
									}

									console.log("here", file);

									if (file.size > MAX_FILE_SIZE) {
										setFileError("File size cannot exceed 1mb.");
										setIconOption("Use default icon");
										return;
									}

									setPreviewUrl(URL.createObjectURL(file));
								}}
							/>
							{fileError && <p className="text-red-600 text-sm mt-2">{fileError}</p>}

							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mt-6 mb-2">
								Set chat widget icon
							</label>

							<FormControl fullWidth sx={{ mb: 3 }}>
								<Select
									labelId="theme-select-label"
									value={iconOption}
									onChange={handleChangeFileOption}
									size="small"
									renderValue={(value) => {
										const t = iconOptions.find((x) => x === value) || "Use default icon";
										return (
											<div className="flex gap-2.5 items-center text-[15px] leading-[20px] font-semibold">
												<span>{t}</span>
											</div>
										);
									}}
									MenuProps={{
										PaperProps: { sx: { maxHeight: 320 } },
									}}
								>
									{iconOptions.map((t) => (
										<MenuItem key={t} value={t} className="flex gap-0 items-center">
											<ListItemIcon sx={{ minWidth: 36 }}>
												<Box
													sx={{
														width: 22,
														height: 22,
													}}
												/>
											</ListItemIcon>

											<ListItemText
												primary={t}
												className="text-[15px] leading-[20px] !font-semibold !text-gray-900 dark:!text-white"
											/>
										</MenuItem>
									))}
								</Select>
							</FormControl>
						</div>
					</div>

					{/* Right column: preview */}
					<div
						className="rounded-lg p-4 text-gray-900 dark:text-white"
						style={{ backgroundColor: current.colors.chatBody.bg }}
					>
						<div className="flex items-center gap-3 mb-4">
							<img
								src={previewUrl || defaultAvatarUrl}
								alt="Chat avatar"
								className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600"
							/>
							<span
								className="block text-lg font-semibold"
								style={{ color: current.colors.chatBody.text }}
							>
								{displayName || "Prospect Link Qualifier"}
							</span>
						</div>

						<div className="space-y-4">
							{/* Customer message */}
							<div
								className="n-border-box !mt-0 text-gray-900 dark:text-white"
								style={{ backgroundColor: current.colors.chatBody.bg }} // Apply body background to preview container
							>
								<span
									className="text-[18px] lg:text-[20px] leading-[22px] lg:leading-[24px] font-semibold w-full text-left mb-6"
									style={{ color: current.colors.chatBody.text }}
								>
									Example Response
								</span>
								<div className="ai-chat-container">
									<div className="chat-list justify-end">
										<div className="message-area">
											<div className="message-top">
												{/* <span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
										Customer
									</span> */}
												{/* <span className="time">Friday 2:20pm</span> */}
											</div>
											<div
												className="message-box !border-0"
												style={{
													backgroundColor: current.colors.userMessage.bg,
													color: current.colors.userMessage.text,
												}}
											>
												Hi there! I found your company on LinkedIn and wanted to learn more
												about your services.
											</div>
										</div>
									</div>

									{/* agent message with avatar */}
									<ExampleChatBubble
										from="agent"
										text={
											"Hi! 👋 Great to meet you — I can help with that.\nCan I ask a few quick questions to better understand your needs?"
										}
										// time="Friday 2:20pm"
										theme={current}
									/>

									<div className="chat-list justify-end">
										<div className="message-area">
											<div className="message-top">
												{/* <span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
										Customer
									</span>
									<span className="time">Friday 2:20pm</span> */}
											</div>
											<div
												className="message-box !border-0"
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
						</div>

						{/* Action buttons */}
						<div className="flex flex-wrap justify-center sm:justify-end gap-4 mt-4">
							{/* {previewUrl && (<button type="button" className="mt-2 text-sm text-red-600 hover:underline" onClick={() => setPreviewUrl(null)} > Remove icon </button>)} */}
							<button
								type="button"
								className="site-btn border-btn gray v2"
								onClick={resetToDefault}
								disabled={isSubmitting || selectedTheme === "purple"}
							>
								Use default
							</button>
							<button type="button" className="site-btn" onClick={saveTheme} disabled={isSubmitting}>
								{isSubmitting ? <CircularProgress size={20} color="inherit" /> : "Save theme"}
							</button>
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
