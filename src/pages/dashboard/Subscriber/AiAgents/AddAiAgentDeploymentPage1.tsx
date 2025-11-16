import React, { useState } from "react";
import {
	ThemeProvider,
	createTheme,
	CssBaseline,
	Container,
	Box,
	Avatar,
	Typography,
	Button,
	Paper,
	Stack,
	IconButton,
	TextField,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LaunchIcon from "@mui/icons-material/Launch";
import SendIcon from "@mui/icons-material/Send";
import AgentCreatedModal1 from "@/components/AgentCreatedModal1";

import { useParams, useNavigate } from "react-router-dom";
import { useGetAiAgentQuery, usePublishAiAgentMutation } from "@/store/api/aiAgentApi";
import { useGetAllNodesForAgentQuery } from "@/store/api/agentNodeApi"; // if you need selectedChannel logic

const theme = createTheme({
	palette: {
		mode: "dark",
		primary: { main: "#7c4dff" },
		background: { default: "#06070a", paper: "#0f1720" },
		text: { primary: "#e6eef8", secondary: "#97a0b5" },
	},
	shape: { borderRadius: 12 },
	typography: {
		fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
	},
});

const StepPill: React.FC<{ label: string; done?: boolean; active?: boolean }> = ({ label, done, active }) => (
	<Box
		sx={{
			display: "inline-flex",
			alignItems: "center",
			gap: 1,
			px: 1.25,
			py: 0.5,
			bgcolor: done ? "rgba(124,77,255,0.06)" : "transparent",
			borderRadius: 2,
			color: done ? "primary.main" : "text.secondary",
			mr: 1.25,
			fontSize: 13,
			border: active ? "1px solid rgba(124,77,255,0.24)" : "none",
		}}
	>
		{done && <CheckCircleIcon fontSize="small" sx={{ color: "success.light" }} />}
		<Typography component="span" sx={{ fontWeight: done ? 700 : 600 }}>
			{label}
		</Typography>
	</Box>
);

const MessageBubble: React.FC<{ from: "agent" | "customer"; children: React.ReactNode }> = ({ from, children }) => {
	const isAgent = from === "agent";
	return (
		<Box
			sx={{
				display: "flex",
				gap: 1,
				alignItems: "flex-start",
				justifyContent: isAgent ? "flex-start" : "flex-end",
				my: 1.25,
			}}
		>
			{isAgent && <Avatar sx={{ width: 28, height: 28, bgcolor: "primary.main", fontSize: 13 }}>LQ</Avatar>}
			<Box
				sx={{
					maxWidth: 420,
					px: 2,
					py: 1.25,
					borderRadius: 2,
					bgcolor: isAgent ? "rgba(124,77,255,0.12)" : "rgba(255,255,255,0.04)",
					color: "text.primary",
				}}
			>
				<Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
					{children}
				</Typography>
			</Box>
			{!isAgent && <Box sx={{ width: 28 }} />}
		</Box>
	);
};

export default function App() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { data: agentInfo, isLoading } = useGetAiAgentQuery(id!, { skip: !id });
	const [publishAiAgent, { isLoading: isPublishing }] = usePublishAiAgentMutation();
	const [isModalOpen, setModalOpen] = useState(false);

	// optionally get selectedChannel if you want to route differently
	const { data: agentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });
	const selectedChannel = agentNodes?.find((n: any) => n?.nodeCatalog?.key === "select_channel")?.config?.nodeData
		?.selectedChannel;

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
			// for Linkedin Qualifier we open AgentCreatedModal1
			setModalOpen(true);
		} catch (e) {
			console.error("publish failed", e);
			// you can show toast here (project uses react-toastify elsewhere)
		}
	};

	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<Container maxWidth="lg" sx={{ pt: 6, pb: 6 }}>
				{/* ... step pills and layout unchanged ... */}

				{/* Step row */}
				<Box sx={{ mb: 4, display: "flex", alignItems: "center", flexWrap: "wrap" }}>
					<StepPill label="1. Template" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="2. Details" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="3. Configure" done />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="4. Review" active />
					<Box sx={{ mx: 0.5, color: "text.secondary" }}>›</Box>
					<StepPill label="5. Launch" />
				</Box>

				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: { xs: "1fr", md: "420px 1fr" },
						gap: 4,
						alignItems: "start",
					}}
				>
					{/* Left card */}
					<Paper elevation={0} sx={{ p: 4, borderRadius: 3, bgcolor: "transparent" }}>
						<Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
							<Avatar
								sx={{
									width: 84,
									height: 84,
									bgcolor: "primary.main",
									color: "common.white",
									fontWeight: 800,
									boxShadow: "0 8px 30px rgba(124,77,255,0.18)",
								}}
								alt="LQ"
							>
								LQ
							</Avatar>
							<Box>
								<Typography variant="h6" sx={{ fontWeight: 700 }}>
									Linkedin Qualifier
								</Typography>
								<Typography variant="body2" color="text.secondary">
									Inbound Lead Qualifier
								</Typography>
							</Box>
						</Box>

						<Typography sx={{ mt: 3, color: "text.secondary" }} variant="body2">
							With Inbound Lead Qualifier, your agent will automatically qualify inbound leads with
							scoring rules and update your customer database in real time.
						</Typography>

						<Stack direction="row" spacing={2} sx={{ mt: 3 }}>
							<Button
								variant="outlined"
								size="medium"
								sx={{
									color: "text.primary",
									borderColor: "rgba(255,255,255,0.06)",
								}}
							>
								Continue configuring
							</Button>

							<Button
								onClick={handleLaunch}
								variant="contained"
								startIcon={<LaunchIcon />}
								size="medium"
								sx={{
									background: "linear-gradient(90deg,#7c4dff,#5c2ef0)",
									px: 3,
									textTransform: "none",
								}}
							>
								Launch Linkedin Qualifier
							</Button>
						</Stack>
					</Paper>

					{/* Right preview */}
					<Paper
						elevation={0}
						sx={{
							borderRadius: 2.5,
							p: 3,
							bgcolor: "background.paper",
							minHeight: 460,
							display: "flex",
							flexDirection: "column",
						}}
					>
						<Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
							Preview your qualifier
						</Typography>

						<Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
							Customer
						</Typography>

						<Box sx={{ mt: 1, mb: 1 }}>
							<Box
								sx={{
									p: 2,
									borderRadius: 1.5,
									bgcolor: "rgba(255,255,255,0.03)",
									color: "text.primary",
									maxWidth: 520,
								}}
							>
								<Typography variant="body2">
									Hi there! I found your company on LinkedIn and wanted to learn more about your
									services.
								</Typography>
							</Box>
						</Box>

						<MessageBubble from="agent">
							Hi! 👋 Great to meet you — I can help with that.{"\n"}Can I ask a few quick questions to
							better understand your needs?
						</MessageBubble>

						<Box sx={{ flex: 1 }} />

						<Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
							<TextField
								placeholder="Send a message"
								variant="filled"
								size="small"
								fullWidth
								InputProps={{
									disableUnderline: true,
									sx: {
										bgcolor: "rgba(255,255,255,0.02)",
										borderRadius: 1.5,
										"& .MuiFilledInput-input": { py: "10px" },
									},
								}}
								inputProps={{ "aria-label": "Send a message" }}
							/>
							<IconButton
								color="primary"
								sx={{
									bgcolor: "primary.main",
									"&:hover": { bgcolor: "primary.dark" },
									color: "white",
									width: 44,
									height: 44,
								}}
								aria-label="send"
							>
								<SendIcon />
							</IconButton>
						</Box>
					</Paper>
				</Box>
			</Container>

			<AgentCreatedModal1 open={isModalOpen} onClose={() => setModalOpen(false)} />
		</ThemeProvider>
	);
}
