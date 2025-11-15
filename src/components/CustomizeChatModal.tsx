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
	useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

type Props = {
	open: boolean;
	onClose: () => void;
};

const themes = [
	{ id: "default", label: "Default theme" },
	{ id: "dark", label: "Dark theme" },
	{ id: "brand", label: "Brand violet" },
];

const ExampleChatBubble: React.FC<{
	from: "agent" | "customer";
	text: string;
	time?: string;
}> = ({ from, text, time }) => {
	const isAgent = from === "agent";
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
					<Avatar sx={{ bgcolor: "#C7B8FF", width: 40, height: 40 }}>LQ</Avatar>
				) : (
					<Avatar sx={{ bgcolor: "#EDEFF1", color: "text.primary", width: 40, height: 40 }}>
						{/* customer placeholder */}
					</Avatar>
				)}
			</Box>

			<Box sx={{ maxWidth: "70%" }}>
				{isAgent && (
					<Typography variant="caption" sx={{ color: "text.secondary", mb: 0.5 }}>
						Linkedin Qualifier
					</Typography>
				)}

				<Paper
					elevation={0}
					sx={{
						p: 1.75,
						borderRadius: 2,
						bgcolor: isAgent ? "rgba(199,184,255,0.6)" : "background.paper",
						border: "1px solid",
						borderColor: isAgent ? "transparent" : "grey.300",
						boxShadow: isAgent ? "none" : undefined,
					}}
				>
					<Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
						{text}
					</Typography>
				</Paper>

				{!!time && (
					<Typography variant="caption" sx={{ color: "text.secondary", mt: 0.5, display: "block" }}>
						{time}
					</Typography>
				)}
			</Box>
		</Box>
	);
};

export default function CustomizeChatModal({ open, onClose }: Props) {
	const [themeId, setThemeId] = React.useState<string>("default");
	const theme = useTheme();
	const titleId = "customize-chat-title";

	return (
		<Dialog open={open} onClose={onClose} maxWidth="md" fullWidth aria-labelledby={titleId}>
			<DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }} id={titleId}>
				{/* Important: keep DialogTitle as the semantic heading element (h2),
            but avoid placing another heading element inside it.
            Use Typography with component="div" so visual style is preserved without nested <h*> tags. */}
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
					<InputLabel id="theme-select-label">Theme</InputLabel>
					<Select
						labelId="theme-select-label"
						value={themeId}
						label="Theme"
						onChange={(e) => setThemeId(String(e.target.value))}
						size="small"
					>
						{themes.map((t) => (
							<MenuItem key={t.id} value={t.id}>
								{t.label}
							</MenuItem>
						))}
					</Select>
				</FormControl>

				{/* Example Response preview */}
				<Paper
					variant="outlined"
					sx={{
						p: 3,
						borderRadius: 2,
						minHeight: 320,
						bgcolor: theme.palette.mode === "dark" ? "grey.900" : "common.white",
					}}
				>
					{/* subtitle1 is fine here (not a heading element that would conflict) */}
					<Typography variant="subtitle1" sx={{ mb: 2 }}>
						Example Response
					</Typography>

					<Box
						sx={{
							border: "1px solid",
							borderColor: "grey.200",
							borderRadius: 2,
							p: 3,
							bgcolor: theme.palette.mode === "dark" ? "grey.800" : "background.paper",
							minHeight: 220,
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
									borderColor: "grey.300",
									maxWidth: 360,
								}}
							>
								<Typography variant="body2">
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
						/>

						{/* short customer reply */}
						<Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
							<Paper
								elevation={0}
								sx={{
									p: 1,
									borderRadius: 1,
									border: "1px solid",
									borderColor: "grey.300",
									maxWidth: 200,
								}}
							>
								<Typography variant="body2">Sure!</Typography>
							</Paper>
						</Box>
					</Box>
				</Paper>
			</DialogContent>

			<DialogActions sx={{ px: 3, py: 2 }}>
				<Button variant="outlined" onClick={() => setThemeId("default")}>
					Use default
				</Button>
				<Button
					variant="contained"
					onClick={() => {
						// save theme action
						// In real app: persist theme choice
						onClose();
					}}
					sx={{ bgcolor: "#6B46FF", "&:hover": { bgcolor: "#5a33db" } }}
				>
					Save theme
				</Button>
			</DialogActions>
		</Dialog>
	);
}
