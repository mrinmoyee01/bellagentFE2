import React from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Box,
	Select,
	MenuItem,
	FormControl,
	InputLabel,
	Paper,
	Typography,
	Avatar,
	Button,
	IconButton,
	ListItemIcon,
	ListItemText,
	Divider,
	useTheme,
	type SelectChangeEvent,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";

type Props = {
	open: boolean;
	onClose: () => void;
	// Optional: expose saved theme via callback if needed
	// onSave?: (themeId: string) => void;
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
}> = ({ from, text, time, themeColor, isDarkPreview, avatarBg }) => {
	const isAgent = from === "agent";

	const customerBubbleBg = isDarkPreview ? "#111827" : "#ffffff";
	const customerBorder = isDarkPreview ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)";
	const agentBg = isDarkPreview ? "rgba(141,196,255,0.12)" : (themeColor ?? "rgba(199,184,255,0.6)");

	const textColor = isDarkPreview ? "#E6EEF8" : "text.primary";
	const captionColor = isDarkPreview ? "rgba(255,255,255,0.6)" : undefined;

	return (
		<Box
			sx={{
				display: "flex",
				alignItems: "flex-start",
				mb: 1.25,
				flexDirection: isAgent ? "row" : "row-reverse",
			}}
		>
			<Box
				sx={{
					display: "flex",
					alignItems: "center",
					minWidth: 40,
					mr: isAgent ? 1.25 : 0,
					ml: isAgent ? 0 : 1.25,
				}}
			>
				{isAgent ? (
					<Avatar sx={{ bgcolor: avatarBg ?? "#C7B8FF", width: 40, height: 40, color: "black" }}>LQ</Avatar>
				) : (
					<Avatar
						sx={{
							bgcolor: isDarkPreview ? "#0f1720" : "#EDEFF1",
							color: isDarkPreview ? "#E6EEF8" : "text.primary",
							width: 40,
							height: 40,
						}}
					/>
				)}
			</Box>

			<Box sx={{ maxWidth: "70%" }}>
				{isAgent && (
					<Typography variant="caption" sx={{ color: captionColor ?? "text.secondary", mb: 0.5 }}>
						Linkedin Qualifier
					</Typography>
				)}

				<Paper
					elevation={0}
					sx={{
						p: 1.75,
						borderRadius: 2,
						bgcolor: isAgent ? agentBg : customerBubbleBg,
						border: "1px solid",
						borderColor: isAgent ? "transparent" : customerBorder,
						color: textColor,
					}}
				>
					<Typography variant="body2" sx={{ whiteSpace: "pre-wrap", color: textColor }}>
						{text}
					</Typography>
				</Paper>

				{!!time && (
					<Typography
						variant="caption"
						sx={{ color: captionColor ?? "text.secondary", mt: 0.5, display: "block" }}
					>
						{time}
					</Typography>
				)}
			</Box>
		</Box>
	);
};

export default function CustomizeChatModal({ open, onClose }: Props) {
	const [selectedTheme, setSelectedTheme] = React.useState<string>("purple");
	const theme = useTheme();

	const current = THEME_OPTIONS.find((t) => t.id === selectedTheme) ?? THEME_OPTIONS[0];
	const isDarkPreview = current.darkMode;

	const handleChange = (e: SelectChangeEvent<string>) => {
		setSelectedTheme(e.target.value as string);
	};

	const resetToDefault = () => {
		setSelectedTheme("purple");
	};

	const saveTheme = () => {
		// In a real app, persist the choice (API / localStorage / parent callback).
		console.log("Saved theme:", selectedTheme);
		// If consumer expects a callback, call it here e.g. props.onSave?.(selectedTheme)
		onClose();
	};

	return (
		<Dialog open={open} onClose={onClose} maxWidth="md" fullWidth aria-labelledby="customize-chat-title">
			<DialogTitle
				sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
				id="customize-chat-title"
			>
				<Typography variant="h6" component="div">
					Customize Chat Appearance
				</Typography>

				<IconButton size="small" onClick={onClose} aria-label="Close customize dialog">
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent>
				<Typography variant="body2" sx={{ mb: 2 }}>
					Choose a theme to match your brand. Pick from preset colors or switch to dark mode and preview how
					your chat will look in real time.
				</Typography>

				<FormControl fullWidth sx={{ mb: 3 }}>
					<InputLabel id="theme-select-label">Choose a theme</InputLabel>
					<Select
						labelId="theme-select-label"
						value={selectedTheme}
						label="Choose a theme"
						onChange={handleChange}
						size="small"
						renderValue={(value) => {
							const t = THEME_OPTIONS.find((x) => x.id === value) || THEME_OPTIONS[0];
							return (
								<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
									<Box
										sx={{
											width: 14,
											height: 14,
											borderRadius: "50%",
											bgcolor: t.avatarBg,
											border: t.id === "dark" ? "1px solid rgba(255,255,255,0.12)" : undefined,
										}}
									/>
									<Typography variant="body2">{t.label}</Typography>
								</Box>
							);
						}}
						MenuProps={{
							PaperProps: { sx: { maxHeight: 320 } },
						}}
					>
						{THEME_OPTIONS.map((t) => (
							<MenuItem key={t.id} value={t.id}>
								<ListItemIcon sx={{ minWidth: 36 }}>
									<Box
										sx={{
											width: 18,
											height: 18,
											borderRadius: "50%",
											bgcolor: t.avatarBg,
											border: t.id === "dark" ? "1px solid rgba(255,255,255,0.12)" : undefined,
										}}
									/>
								</ListItemIcon>

								<ListItemText primary={t.label} />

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
				<Paper
					variant="outlined"
					sx={{
						p: 3,
						borderRadius: 2,
						minHeight: 360,
						// keep outer paper neutral for both modes
						bgcolor: theme.palette.mode === "dark" ? "grey.900" : "common.white",
					}}
				>
					<Typography variant="subtitle1" sx={{ mb: 2 }}>
						Example Response
					</Typography>

					<Box
						sx={{
							border: "1px solid",
							borderColor: isDarkPreview ? "rgba(255,255,255,0.06)" : "grey.200",
							borderRadius: 2,
							p: 3,
							bgcolor: isDarkPreview ? "#0b1220" : "background.paper",
							minHeight: 260,
							color: isDarkPreview ? "#E6EEF8" : "text.primary",
						}}
					>
						{/* top-right customer bubble */}
						<Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
							<Paper
								elevation={0}
								sx={{
									p: 1,
									borderRadius: 1,
									border: "1px solid",
									borderColor: isDarkPreview ? "rgba(255,255,255,0.06)" : "grey.300",
									maxWidth: 360,
									bgcolor: isDarkPreview ? "#071124" : undefined,
								}}
							>
								<Typography variant="body2" sx={{ color: isDarkPreview ? "#E6EEF8" : "text.primary" }}>
									Hi there! I found your company on LinkedIn and wanted to learn more about your
									services.
								</Typography>
							</Paper>
						</Box>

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

						{/* short customer reply */}
						<Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
							<Paper
								elevation={0}
								sx={{
									p: 1,
									borderRadius: 1,
									border: "1px solid",
									borderColor: isDarkPreview ? "rgba(255,255,255,0.06)" : "grey.300",
									maxWidth: 200,
									bgcolor: isDarkPreview ? "#071124" : undefined,
								}}
							>
								<Typography variant="body2" sx={{ color: isDarkPreview ? "#E6EEF8" : "text.primary" }}>
									Sure!
								</Typography>
							</Paper>
						</Box>
					</Box>
				</Paper>
			</DialogContent>

			<Divider />

			<DialogActions sx={{ px: 3, py: 2 }}>
				<Button variant="outlined" onClick={resetToDefault}>
					Use default
				</Button>
				<Button
					variant="contained"
					onClick={saveTheme}
					sx={{
						bgcolor: "#6B46FF",
						"&:hover": { bgcolor: "#5a33db" },
						color: "#fff",
					}}
				>
					Save theme
				</Button>
			</DialogActions>
		</Dialog>
	);
}
