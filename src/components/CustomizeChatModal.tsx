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
	displayName: z
		.string()
		.trim()
		.min(1, "Display name is required.")
		.max(50, "Display name cannot exceed 50 characters."),
	selectedTheme: z.string().min(1, "Theme is required."),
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
	const bubbleBorder = theme.colors.userMessage.border;
	// const avatarBg = theme.colors.botMessage.avatarBg;

	// const defaultAvatarColor = "#C7B8FF";

	return (
		<div className={`chat-list ${isAgent ? "justify-start" : "justify-end"}`}>
			{/* {isAgent ? (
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
			)} */}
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
					className="message-box !border-1  !rounded-[8px] !rounded-tl-[0px]"
					style={{
						backgroundColor: bubbleBg,
						color: bubbleText,
						borderColor: bubbleBorder,
						// border: isAgent ? undefined : "none",
						// Keep existing style logic where user bubbles might have no border if they are solid color
					}}
				>
					{text}
				</div>
			</div>
		</div>
	);
};

const iconOptions = ["Use default icon", "Upload a JPG or PNG file (max 5MB)"];
const defaultAvatarUrl = "https://app.bellagent.ai/images/icons/message-dots-circle-2.svg";

export default function CustomizeChatModal({ open, onClose, onSubmit, previousData, iAiAgent }: Props) {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [previewUrl, setPreviewUrl] = useState<string | null>(defaultAvatarUrl);
	const [iconOption, setIconOption] = useState<string>(iconOptions[0]);
	const [fileError, setFileError] = useState<string>("");
	const [selectedFile, setSelectedFile] = useState<File | null>(null);

	const [getUploadUrl] = useGetPresignedS3UrlMutation();
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	// Ref mirror of isSubmitting so we can read it synchronously inside effects
	// without stale-closure issues.
	const isSubmittingRef = useRef(false);
	useEffect(() => {
		isSubmittingRef.current = isSubmitting;
	}, [isSubmitting]);

	// Tracks whether the form has already been populated for the current open
	// session. This prevents the initialization effect from overwriting the
	// user's in-progress edits when parent re-renders pass new object references
	// for `previousData` or `iAiAgent` while the modal is open.
	const isInitializedRef = useRef(false);

	// Reset the initialization flag each time the modal closes so the next
	// open always picks up the latest data.
	useEffect(() => {
		if (!open) {
			isInitializedRef.current = false;
		}
	}, [open]);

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
		mode: "onChange",
	});

	const selectedTheme = watch("selectedTheme");
	const displayName = watch("displayName");

	const current = THEME_OPTIONS.find((t) => t.id === selectedTheme) ?? THEME_OPTIONS[0];

	// Initialize form state from previousData / iAiAgent.
	//
	// Guards:
	//  1. `isSubmittingRef` – skip the reset while an API request is in-flight
	//     to prevent the form from visually reverting to stale/initial data.
	//  2. `isInitializedRef` – skip after the first population so that new
	//     object references from parent re-renders don't silently overwrite the
	//     user's in-progress edits.
	useEffect(() => {
		// Do not reset form values while the user's submission is in flight.
		if (isSubmittingRef.current) return;

		// Only populate once per open session; ignore prop-reference changes
		// that happen while the modal is already showing.
		if (isInitializedRef.current) return;

		// If we don't have enough data to initialize properly (e.g., iAiAgent is still loading),
		// wait for the next render.
		if (!iAiAgent && !previousData) return;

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

		// Mark as initialized so subsequent prop-reference changes (e.g. RTK
		// Query re-renders) don't reset the form while the user is editing.
		isInitializedRef.current = true;
	}, [previousData, iAiAgent, reset]);

	const handleChangeFileOption = (e: SelectChangeEvent<string>) => {
		const value = e.target.value as string;

		if (value === iconOptions[0]) {
			setIconOption(iconOptions[0]);
			setPreviewUrl(defaultAvatarUrl);
			if (fileInputRef.current) {
				fileInputRef.current.value = "";
			}
		} else {
			setIconOption(iconOptions[1]);
		}
	};

	const resetToDefault = () => {
		reset({
			displayName: iAiAgent?.name || "",
			selectedTheme: "purple",
		});
		setPreviewUrl(defaultAvatarUrl);
		setIconOption(iconOptions[0]);
		setFileError("");
		setSelectedFile(null);
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	const onFormSubmit = async (data: CustomizeChatFormValues) => {
		setIsSubmitting(true);
		let finalIconUrl = previewUrl || defaultAvatarUrl;

		try {
			if (iconOption === iconOptions[1] && selectedFile) {
				const fileName = selectedFile.name;
				const ext = fileName.split(".").pop();
				const {
					data: { presignedUrl, publicUrl },
				} = await getUploadUrl({
					filename_frontend: fileName || "",
					extension: ext,
				}).unwrap();

				await fetch(presignedUrl, {
					method: "PUT",
					headers: { "Content-Type": selectedFile.type },
					body: selectedFile,
				});
				finalIconUrl = publicUrl;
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
			<DialogTitle id="customize-chat-title" className="relative">
				Customize Chat Widget
				<div className="block h-0.25 border-t border-t-[#E9EAEB] dark:border-t-gray-600 relative -bottom-5.5">
					&nbsp;
				</div>
			</DialogTitle>

			<DialogContent className="!pt-5">
				<form onSubmit={handleSubmit(onFormSubmit)}>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
						{/* Left column: customization */}
						<div className={isSubmitting ? "opacity-50 pointer-events-none" : ""}>
							{/* Display name */}
							<div className="mt-4">
								<label className="field-label">Set display name</label>
								<Controller
									name="displayName"
									control={control}
									render={({ field }) => (
										<input
											{...field}
											type="text"
											className={`field ${errors.displayName ? "error" : ""}`}
											placeholder="Enter chat display name"
											disabled={isSubmitting}
										/>
									)}
								/>
								{errors.displayName && (
									<span className="field-error">{errors.displayName.message}</span>
								)}
								<span className="field-sub-msg">
									This is the name will be displayed in the chat window header.
								</span>
							</div>
							{/* Theme selector */}

							<div className="mt-4">
								<label className="field-label">Set the color theme</label>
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
											className="field"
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
									)}
								/>
								<span className="field-sub-msg">This is the color theme used for chat window.</span>
							</div>

							{/* Icon/avatar option */}
							<div className="mt-4">
								<input
									type="file"
									accept="image/png, image/jpeg, image/jpg"
									ref={fileInputRef}
									className="hidden"
									onClick={(e) => {
										// Reset input wrapper value to ensure identical files trigger onChange
										(e.target as HTMLInputElement).value = "";
									}}
									onChange={(e) => {
										const file = e.target.files?.[0];
										if (!file) return;

										const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg"];
										const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB as per UI text

										if (!ALLOWED_TYPES.includes(file.type)) {
											setFileError("Only JPG and PNG files are allowed.");
											return;
										}
										if (file.size > MAX_FILE_SIZE) {
											setFileError("File size cannot exceed 5MB.");
											return;
										}
										setFileError("");
										setSelectedFile(file);
										setPreviewUrl(URL.createObjectURL(file));
										setIconOption(iconOptions[1]);
									}}
								/>

								<label className="field-label">Set chat widget icon</label>
								<Select
									labelId="icon-select-label"
									value={iconOption}
									onChange={handleChangeFileOption}
									size="small"
									disabled={isSubmitting}
									renderValue={(value) => {
										const t = iconOptions.find((x) => x === value) || iconOptions[0];
										return (
											<div className="flex gap-2.5 items-center text-[15px] leading-[20px] font-semibold">
												<span>{t}</span>
											</div>
										);
									}}
									MenuProps={{
										PaperProps: { sx: { maxHeight: 320 } },
									}}
									className="field w-full"
								>
									{iconOptions.map((t) => (
										<MenuItem
											key={t}
											value={t}
											className="flex gap-0 items-center"
											onClick={() => {
												if (t === iconOptions[1] && iconOption === iconOptions[1]) {
													setFileError("");
													fileInputRef.current?.click();
												} else if (t === iconOptions[0] && iconOption === iconOptions[0]) {
													setFileError("");
												}
											}}
										>
											{/* <ListItemIcon sx={{ minWidth: 36 }}>
												<Box
													sx={{
														width: 22,
														height: 22,
													}}
												/>
											</ListItemIcon> */}

											<ListItemText
												primary={t}
												className="text-[15px] leading-[20px] !font-semibold !text-gray-900 dark:!text-white"
											/>
										</MenuItem>
									))}
								</Select>
								{fileError && <span className="field-error">{fileError}</span>}
								<span className="field-sub-msg">
									Displayed in the lower-right of page using our embed code
								</span>
							</div>
						</div>

						{/* Right column: preview */}
						<div className=" flex flex-col">
							<div
								className="rounded-[12px] text-gray-900 dark:text-white"
								// style={{ backgroundColor: current.colors.chatBody.bg }}
							>
								<div
									className="flex items-center gap-3 rounded-tl-[12px] rounded-tr-[12px] p-4.5"
									style={{
										backgroundColor: current.colors.botMessage.bg,
										color: current.colors.botMessage.text,
									}}
								>
									<span
										className={`inline-flex justify-center items-center w-12 h-12 rounded-full ${current.isDark ? "bg-white/20" : "bg-black/20"}`}
									>
										<img
											src={previewUrl || defaultAvatarUrl}
											alt="Chat avatar"
											className="block w-full h-full object-cover object-center rounded-full"
										/>
									</span>
									<span
										className="block text-[20px] leading-[24px] font-semibold"
										style={{ color: current.colors.botMessage.text }}
									>
										{displayName}
									</span>
								</div>

								{/* Customer message */}
								<div
									className="w-full border border-t-0 rounded-bl-[12px] rounded-br-[12px] !mt-0 text-gray-900 dark:text-white"
									style={{
										borderColor: current.colors.userMessage.border,
									}}
								>
									<div
										className="!p-4.5 min-h-80"
										style={{
											backgroundColor: current.colors.chatBody.bg,
										}} // Apply body background to preview container
									>
										{/* <span
											className="text-[18px] lg:text-[20px] leading-[22px] lg:leading-[24px] font-semibold w-full text-left mb-6"
											style={{ color: current.colors.chatBody.text }}
										>
											Example Response
										</span> */}
										<div className="ai-chat-container !gap-3">
											<div className="chat-list justify-end">
												<div className="message-area">
													<div className="message-top"></div>
													<div
														className="message-box !border-1 !rounded-[8px] !rounded-tr-[0px]"
														style={{
															backgroundColor: current.colors.userMessage.bg,
															color: current.colors.userMessage.text,
															borderColor: current.colors.userMessage.border,
														}}
													>
														Hi there! I found your company on LinkedIn and wanted to learn
														more about your services.
													</div>
												</div>
											</div>

											{/* agent message with avatar */}
											<ExampleChatBubble
												from="agent"
												text={
													"Hi! 👋 Great to meet you — I can help with that. Can I ask a few quick questions to better understand your needs?"
												}
												// time="Friday 2:20pm"
												theme={current}
											/>

											{/* <div className="chat-list justify-end">
												<div className="message-area">
													<div className="message-top"></div>
													<div
														className="message-box !border-1 !border-gray-200 dark:!border-gray-600 !rounded-[8px] !rounded-tr-[0px]"
														style={{
															backgroundColor: current.colors.userMessage.bg,
															color: current.colors.userMessage.text,
														}}
													>
														Sure!
													</div>
												</div>
											</div> */}
										</div>
									</div>

									<div
										className={`flex flex-col rounded-bl-[12px] rounded-br-[12px]`}
										style={{ backgroundColor: current.colors.footer.bg }}
									>
										<div className="flex items-center gap-2.5 py-5 px-4.5">
											<input
												type="text"
												className="field w-full flex-1 border"
												style={{
													backgroundColor: current.colors.input.bg,
													color: current.colors.input.text,
													borderColor: "#0000003b",
												}}
												placeholder="Type a message..."
												disabled
											/>
											<span
												className="site-btn md"
												// style={{
												// 	backgroundColor: current.colors.botMessage.bg,
												// 	color: current.colors.botMessage.text,
												// }}
												style={{
													backgroundColor: current.isDark
														? "#ced0d2"
														: current.colors.botMessage.bg,
													color: current.isDark ? "#222" : current.colors.botMessage.text,
												}}
											>
												Send
											</span>
										</div>
										<div
											className={`flex flex-wrap items-center justify-center gap-2 border-t py-2.5 px-4.5 text-xs leading-[16px]`}
											style={{
												borderTopColor: current.colors.footer.border,
												color: current.colors.footer.text,
											}}
										>
											Powered by{" "}
											{current.isDark ? (
												<img
													src="/images/bellagent-white-logo-bold.svg"
													alt="Logo"
													className="h-3.5 w-auto"
												/>
											) : (
												<img
													src="/images/bellagent-logo-bold.svg"
													alt="Logo"
													className="h-3.5 w-auto"
												/>
											)}
										</div>
									</div>
								</div>
							</div>
							<div className="flex justify-end items-center gap-3 text-sm leading-[14px] text-gray-600 dark:text-gray-300 mt-4">
								Preview of the widget icon
								<span
									className="inline-flex justify-center items-center w-12 h-12 rounded-full overflow-hidden"
									style={{
										backgroundColor: current.colors.botMessage.bg,
										color: current.colors.botMessage.text,
									}}
								>
									{previewUrl && previewUrl !== defaultAvatarUrl ? (
										<img
											src={previewUrl}
											alt="Widget icon"
											className="w-full h-full object-cover"
										/>
									) : (
										<img
											src="/images/icons/message-dots-circle.svg"
											alt="Message icon"
											className="w-6 h-auto"
										/>
									)}
								</span>
							</div>
						</div>
					</div>

					{/* Action buttons */}
					<div className="flex flex-wrap justify-center sm:justify-end gap-4 mt-4 border-t border-t-[#E9EAEB] dark:border-t-gray-600 pt-4">
						<button
							type="button"
							className="site-btn border-btn gray v2"
							onClick={resetToDefault}
							disabled={isSubmitting} // Enable reset even if theme is purple, but disable on submit
						>
							Reset to default
						</button>
						<button
							type="submit"
							className="site-btn"
							disabled={
								isSubmitting ||
								!!errors.displayName ||
								!!errors.selectedTheme ||
								!!fileError ||
								(iconOption === iconOptions[1] &&
									(previewUrl === defaultAvatarUrl || previewUrl === null)) ||
								!displayName?.trim()
							}
						>
							{isSubmitting ? <CircularProgress size={20} color="inherit" /> : "Save theme"}
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
