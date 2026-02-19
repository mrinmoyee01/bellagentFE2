import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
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

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import type { iAiAgent } from "@/types/aiAgentTypes";

const customizeChatSchema = z.object({
	displayName: z.string().max(20, "Display name cannot exceed 20 characters.").optional(),
	selectedTheme: z.string(),
});

type CustomizeChatFormValues = z.infer<typeof customizeChatSchema>;

type Props = {
	open: boolean;
	onClose: () => void;
	onSubmit: (config: string) => Promise<void> | void;
	previousData?: {
		chatBotConfig: string;
		completedModal: string[];
		completedNodeId: number;
	};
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

export default function CustomizeChatModal({ open, onClose, onSubmit, previousData, iAiAgent }: Props) {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [previewUrl, setPreviewUrl] = useState<string | null>(defaultAvatarUrl);
	const [iconOption, setIconOption] = useState<string>(iconOptions[0]);
	const [fileError, setFileError] = useState<string>("");

	const [getUploadUrl] = useGetPresignedS3UrlMutation();
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const {
		control,
		handleSubmit,
		watch,
		reset,
		formState: { errors },
	} = useForm<CustomizeChatFormValues>({
		resolver: zodResolver(customizeChatSchema),
		defaultValues: {
			displayName: iAiAgent?.name || "",
			selectedTheme: "purple",
		},
	});

	const selectedTheme = watch("selectedTheme");
	const displayName = watch("displayName");

	const current = THEME_OPTIONS.find((t) => t.id === selectedTheme) ?? THEME_OPTIONS[0];

	// Initialize state from previousData
	useEffect(() => {
		let newTheme = "purple";
		let newName = iAiAgent?.name || "";
		let newIcon = defaultAvatarUrl;
		let newIconOption = iconOptions[0];

		if (previousData?.chatBotConfig) {
			try {
				let config: any = previousData.chatBotConfig;
				if (typeof config === "string") {
					if (config.startsWith("{")) {
						config = JSON.parse(config);
					} else {
						config = { theme: config };
					}
				}

				if (config.theme) newTheme = config.theme;
				if (config.name) newName = config.name;
				if (config.icon) {
					newIcon = config.icon;
					if (config.icon !== defaultAvatarUrl) {
						newIconOption = iconOptions[1];
					}
				} else if (iAiAgent?.profilePic) {
					newIcon = iAiAgent.profilePic;
					if (iAiAgent.profilePic !== defaultAvatarUrl) {
						newIconOption = iconOptions[1];
					}
				}
			} catch (e) {
				console.error("Failed to parse chatBotConfig", e);
				if (typeof previousData.chatBotConfig === "string") {
					newTheme = previousData.chatBotConfig;
				}
			}
		} else if (iAiAgent) {
			if (iAiAgent.name) newName = iAiAgent.name;
			if (iAiAgent.profilePic) {
				newIcon = iAiAgent.profilePic;
				if (iAiAgent.profilePic !== defaultAvatarUrl) {
					newIconOption = iconOptions[1];
				}
			}
		}

		reset({
			displayName: newName,
			selectedTheme: newTheme,
		});
		setPreviewUrl(newIcon);
		setIconOption(newIconOption);
	}, [previousData, iAiAgent, reset]);

	// const handleChangeFileOption = (e: SelectChangeEvent<string>) => {
	// 	const value = e.target.value as string;
	// 	setIconOption(value);

	// 	if (!fileInputRef?.current) return;

	// 	if (value === iconOptions[0]) {
	// 		fileInputRef.current.value = ""; // Reset file input
	// 		setPreviewUrl(defaultAvatarUrl);
	// 	} else {
	// 		fileInputRef.current.click();
	// 	}
	// };

	const handleChangeFileOption = (e: SelectChangeEvent<string>) => {
		const value = e.target.value as string;

		if (!fileInputRef.current) return;

		if (value === iconOptions[0]) {
			setIconOption(iconOptions[0]);
			setPreviewUrl(defaultAvatarUrl);
			fileInputRef.current.value = "";
		} else {
			// Important: first set state
			setIconOption(iconOptions[1]);

			// Clear previous file
			fileInputRef.current.value = "";

			// Small timeout prevents bounce issue
			setTimeout(() => {
				fileInputRef.current?.click();
			}, 0);
		}
	};

	const resetToDefault = () => {
		reset({
			displayName: iAiAgent?.name || "",
			selectedTheme: "purple",
		});
		setPreviewUrl(defaultAvatarUrl);
		setIconOption(iconOptions[0]);
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	const onFormSubmit = async (data: CustomizeChatFormValues) => {
		setIsSubmitting(true);
		let finalIconUrl = previewUrl || defaultAvatarUrl;

		try {
			if (
				iconOption === iconOptions[1] &&
				fileInputRef.current &&
				fileInputRef.current.files &&
				fileInputRef.current.files.length > 0
			) {
				const file = fileInputRef.current.files[0];
				if (file) {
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
					finalIconUrl = publicUrl;
				}
			}

			const configToSave = {
				theme: data.selectedTheme,
				name: data.displayName,
				icon: finalIconUrl,
			};

			await onSubmit(JSON.stringify(configToSave));
			onClose();
		} catch (e: any) {
			console.error(e?.message);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Dialog
			open={open}
			onClose={!isSubmitting ? onClose : undefined}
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
				<form onSubmit={handleSubmit(onFormSubmit)}>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
						{/* Left column: customization */}
						<div className={isSubmitting ? "opacity-50 pointer-events-none" : ""}>
							{/* Display name */}
							<div className="mt-1">
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
									Set display name
								</label>
								<Controller
									name="displayName"
									control={control}
									render={({ field }) => (
										<input
											{...field}
											type="text"
											className={`w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:text-white ${
												errors.displayName ? "border-red-500 focus:border-red-500" : ""
											}`}
											placeholder="Enter chat display name"
											disabled={isSubmitting}
										/>
									)}
								/>
								{errors.displayName && (
									<p className="text-red-500 text-sm mt-1">{errors.displayName.message}</p>
								)}
							</div>
							{/* Theme selector */}

							<div className="mt-1">
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mt-6 mb-2">
									Set the color theme
								</label>
								<FormControl fullWidth sx={{ mb: 3 }}>
									<Controller
										name="selectedTheme"
										control={control}
										render={({ field }) => (
											<Select
												{...field}
												labelId="theme-select-label"
												size="small"
												disabled={isSubmitting}
												renderValue={(value) => {
													const t =
														THEME_OPTIONS.find((x) => x.id === value) || THEME_OPTIONS[0];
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
													<MenuItem
														key={t.id}
														value={t.id}
														className="flex gap-0 items-center"
													>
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
										)}
									/>
								</FormControl>
							</div>

							{/* Icon/avatar option */}
							<div className="mt-1">
								<input
									type="file"
									accept="image/png, image/jpeg"
									ref={fileInputRef}
									className="hidden"
									onChange={(e) => {
										const file = e.target.files?.[0];
										if (!file) return;

										const ALLOWED_TYPES = ["image/png", "image/jpeg"];
										const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB as per UI text

										if (!ALLOWED_TYPES.includes(file.type)) {
											setFileError("Only JPG or PNG files are allowed.");
											setIconOption(iconOptions[0]);
											return;
										}
										if (file.size > MAX_FILE_SIZE) {
											setFileError("File size cannot exceed 5mb.");
											setIconOption(iconOptions[0]);
											return;
										}
										setFileError("");
										setPreviewUrl(URL.createObjectURL(file));
										setIconOption(iconOptions[1]);
									}}
								/>
								{fileError && <p className="text-red-600 text-sm mt-2">{fileError}</p>}

								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mt-6 mb-2">
									Set chat widget icon
								</label>

								<FormControl fullWidth sx={{ mb: 3 }}>
									<Select
										labelId="icon-select-label"
										value={iconOption}
										onChange={handleChangeFileOption}
										size="small"
										disabled={isSubmitting}
										renderValue={(value) => {
											const isUpload = value === iconOptions[1];

											return (
												<div className="flex items-center gap-2 text-[15px] leading-[20px] font-semibold">
													{isUpload && (
														<svg
															xmlns="http://www.w3.org/2000/svg"
															fill="none"
															viewBox="0 0 24 24"
															strokeWidth={2}
															stroke="currentColor"
															className="w-4 h-4 text-gray-500 dark:text-gray-200"
														>
															<path
																strokeLinecap="round"
																strokeLinejoin="round"
																d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 10l-4-4m0 0L8 10m4-4v12"
															/>
														</svg>
													)}
													<span>{value}</span>
												</div>
											);
										}}
										MenuProps={{
											PaperProps: { sx: { maxHeight: 320 } },
										}}
									>
										{iconOptions.map((t) => {
											const isSelected = iconOption === t;

											return (
												<MenuItem
													key={t}
													value={t}
													className="flex items-center"
													onClick={() => {
														if (t === iconOptions[1] && fileInputRef.current) {
															fileInputRef.current.value = "";
															fileInputRef.current.click();
														}
													}}
												>
													{/* Left Icon */}
													<ListItemIcon sx={{ minWidth: 36 }}>
														{t === iconOptions[1] ? (
															<svg
																xmlns="http://www.w3.org/2000/svg"
																fill="none"
																viewBox="0 0 24 24"
																strokeWidth={2}
																stroke="currentColor"
																className="w-4 h-4 text-gray-500 dark:text-gray-200"
															>
																<path
																	strokeLinecap="round"
																	strokeLinejoin="round"
																	d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 10l-4-4m0 0L8 10m4-4v12"
																/>
															</svg>
														) : (
															<Box sx={{ width: 16, height: 16 }} />
														)}
													</ListItemIcon>

													{/* Text */}
													<ListItemText
														primary={t}
														className="text-[15px] leading-[20px] !font-semibold !text-gray-900 dark:!text-white"
													/>

													{/* Right Check Icon */}
													{isSelected && (
														<ListItemIcon sx={{ minWidth: 28 }}>
															<CheckIcon fontSize="small" color="primary" />
														</ListItemIcon>
													)}
												</MenuItem>
											);
										})}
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
									{displayName?.trim() ? displayName : iAiAgent?.name}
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
												<div className="message-top"></div>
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
												<div className="message-top"></div>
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
								<button
									type="button"
									className="site-btn border-btn gray v2"
									onClick={resetToDefault}
									disabled={isSubmitting} // Enable reset even if theme is purple, but disable on submit
								>
									Use default
								</button>
								<button
									type="submit"
									className="site-btn"
									disabled={isSubmitting || !!errors.displayName}
								>
									{isSubmitting ? <CircularProgress size={20} color="inherit" /> : "Save theme"}
								</button>
							</div>
						</div>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
