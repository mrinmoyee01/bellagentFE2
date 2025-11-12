import * as React from "react";
import {
	Box,
	Button,
	Dialog,
	DialogContent,
	Grid,
	List,
	ListItem,
	ListItemText,
	Paper,
	Stack,
	Typography,
	IconButton,
} from "@mui/material";
import HelpOutlineOutlined from "@mui/icons-material/HelpOutlineOutlined";
import ArrowForward from "@mui/icons-material/ArrowForward";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";

export type WelcomeCanvasModalProps = {
	open: boolean;
	onClose: () => void;
	onPrimary?: () => void;
};

export default function WelcomeCanvasModal({ open, onClose, onPrimary }: WelcomeCanvasModalProps) {
	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" aria-labelledby="welcome-canvas-title">
			<DialogContent sx={{ p: { xs: 3, md: 5 } }}>
				<Grid container spacing={4}>
					{/* Left column */}
					<Grid item xs={12} md={5}>
						<Typography id="welcome-canvas-title" variant="h4" fontWeight={700} gutterBottom>
							Welcome to Your Automation Canvas
						</Typography>

						<Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
							This is where you’ll configure your AI agent’s workflow.
						</Typography>

						<Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
							Here’s how to get started:
						</Typography>

						<List dense sx={{ mb: 3, "& .MuiListItem-root": { px: 0 } }}>
							{[
								"Click on any node to configure it.",
								"Adjust settings as needed.",
								"Preview your agent before going live.",
								"Click “Canvas Guide” for a quick refresher.",
							].map((text) => (
								<ListItem key={text} disableGutters>
									<ListItemText primaryTypographyProps={{ variant: "body1" }} primary={`• ${text}`} />
								</ListItem>
							))}
						</List>

						<Button variant="contained" size="large" onClick={onPrimary} sx={{ borderRadius: 2 }}>
							I’m ready to build
						</Button>
					</Grid>

					{/* Right column */}
					<Grid item xs={12} md={7}>
						<Box
							sx={{
								position: "relative",
								borderRadius: 3,
								p: { xs: 2, md: 3 },
								bgcolor: "background.paper",
								border: (t) => `1px solid ${t.palette.divider}`,
								// dotted canvas background
								backgroundImage: "radial-gradient(#e0e0e0 1px, transparent 1px)",
								backgroundSize: "16px 16px",
								overflow: "hidden",
								minHeight: 360,
							}}
						>
							{/* Top-right Canvas Guide */}
							<Stack
								direction="row"
								spacing={1}
								sx={{
									position: "absolute",
									top: 12,
									right: 12,
									alignItems: "center",
								}}
							>
								<Typography
									variant="body2"
									sx={{ display: { xs: "none", md: "inline-flex" }, color: "primary.main" }}
								>
									See this screen anytime
								</Typography>
								<ArrowForward
									fontSize="small"
									sx={{ display: { xs: "none", md: "inline-flex" }, color: "primary.main" }}
								/>
								<Button
									size="small"
									variant="outlined"
									startIcon={<HelpOutlineOutlined />}
									sx={{ borderRadius: 999 }}
								>
									Canvas Guide
								</Button>
							</Stack>

							{/* Cards row */}
							<Stack direction={{ xs: "column", md: "row" }} spacing={2.5} sx={{ mt: 6 }}>
								{/* Card 1 */}
								<Paper
									variant="outlined"
									sx={{
										flex: 1,
										p: 2.5,
										borderRadius: 2,
										bgcolor: "background.default",
									}}
								>
									<Typography variant="h6" fontWeight={700} gutterBottom>
										Instruct AI Agent
									</Typography>
									<Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
										Define how your agent responds.
									</Typography>
									<Button variant="outlined">Configure</Button>
								</Paper>

								{/* Card 2 */}
								<Paper
									variant="outlined"
									sx={{
										flex: 1,
										p: 2.5,
										borderRadius: 2,
										bgcolor: "background.default",
									}}
								>
									<Typography variant="h6" fontWeight={700} gutterBottom>
										Preview &amp; Test
									</Typography>
									<Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
										Try your setup before launch.
									</Typography>
									<Button variant="outlined">Preview</Button>
								</Paper>
							</Stack>

							{/* Bottom helper labels */}
							<Stack
								direction={{ xs: "column", md: "row" }}
								spacing={3}
								sx={{
									position: "absolute",
									bottom: 16,
									left: 16,
									right: 16,
									justifyContent: "space-between",
								}}
							>
								<Stack direction="row" spacing={1} alignItems="center">
									<KeyboardArrowUp sx={{ color: "primary.main" }} />
									<Typography variant="body2" color="primary.main">
										Configure node
									</Typography>
								</Stack>

								<Stack direction="row" spacing={1} alignItems="center">
									<KeyboardArrowUp sx={{ color: "primary.main" }} />
									<Typography variant="body2" color="primary.main">
										Preview before launch
									</Typography>
								</Stack>
							</Stack>
						</Box>
					</Grid>
				</Grid>
			</DialogContent>

			{/* Optional close button (corner) */}
			<IconButton
				aria-label="Close"
				onClick={onClose}
				sx={{
					position: "absolute",
					top: 8,
					right: 8,
				}}
			>
				{/* You can replace with Close icon if desired */}
				<HelpOutlineOutlined sx={{ opacity: 0 }} />
			</IconButton>
		</Dialog>
	);
}
