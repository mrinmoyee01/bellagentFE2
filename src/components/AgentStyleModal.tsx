import React from "react";
import {
	Dialog,
	DialogContent,
	DialogActions,
	Box,
	Typography,
	Button,
	Paper,
	Stack,
	useMediaQuery,
	useTheme,
} from "@mui/material";

type AgentResponseStyleModalProps = {
	open: boolean;
	onClose: () => void;
	onGetStarted: () => void;
	onSetAgentic: () => void;
	onSetDeterministic: () => void;
};

const AgentStyleModal: React.FC<AgentResponseStyleModalProps> = ({
	open,
	onClose,
	onGetStarted,
	onSetAgentic,
	onSetDeterministic,
}) => {
	const theme = useTheme();
	const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

	// Accessibility: link Dialog with the heading via aria-labelledby
	const titleId = "setup-agent-title";

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="md"
			fullWidth
			aria-labelledby={titleId}
			PaperProps={{
				sx: {
					borderRadius: 3,
					p: 2,
				},
			}}
		>
			{/* Header - use Box instead of DialogTitle to avoid typing mismatch */}
			<Box
				component="div"
				sx={{
					pb: 1,
					display: "flex",
					alignItems: "baseline",
					justifyContent: "space-between",
					gap: 2,
				}}
			>
				{/* primary heading (h6) */}
				<Typography id={titleId} variant="h6" fontWeight={600}>
					Set Your Agent’s Response Style
				</Typography>

				{/* step indicator */}
				<Typography variant="body2" color="text.secondary">
					Steps 1/6
				</Typography>
			</Box>

			<DialogContent sx={{ pt: 1 }}>
				<Typography variant="body2" color="text.secondary" mb={3}>
					Choose how your AI agent should interact with leads, either respond freely in a natural,
					conversational way or stick to specific questions you define.
				</Typography>

				{/* Big primary card */}
				<Paper
					variant="outlined"
					sx={{
						borderRadius: 3,
						px: 4,
						py: 3,
						mb: 4,
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						textAlign: "center",
					}}
				>
					<Typography variant="h6" fontWeight={600} mb={1}>
						Let’s Set Up Your Agent
					</Typography>
					<Typography variant="body2" color="text.secondary" maxWidth={380} mb={3}>
						Start with a quick guided setup, or jump straight to a specific style if you already know your
						approach.
					</Typography>
					<Button
						variant="contained"
						onClick={onGetStarted}
						sx={{ borderRadius: 999, px: 4, textTransform: "none" }}
					>
						Get Started
					</Button>
				</Paper>

				<Typography align="center" variant="body2" color="text.secondary" mb={3}>
					Or choose your specific style
				</Typography>

				{/* Two option cards */}
				<Stack direction={isSmDown ? "column" : "row"} spacing={3} alignItems="stretch">
					{/* Agentic card */}
					<Paper
						variant="outlined"
						sx={{
							flex: 1,
							borderRadius: 3,
							px: 3,
							py: 3,
							display: "flex",
							flexDirection: "column",
							justifyContent: "space-between",
						}}
					>
						<Box>
							<Typography variant="subtitle1" fontWeight={600} mb={1}>
								Agentic
							</Typography>
							<Typography variant="body2" color="text.secondary" mb={2}>
								An adaptive, context-aware approach that lets your agent adjust naturally to each lead.
							</Typography>
							<Box
								sx={{
									display: "inline-flex",
									borderRadius: 999,
									px: 1.5,
									py: 0.5,
									border: "1px solid",
									borderColor: "divider",
									mb: 3,
								}}
							>
								<Typography variant="caption" color="text.secondary">
									Ideal for exploratory or open-ended conversations
								</Typography>
							</Box>
						</Box>

						<Button
							variant="outlined"
							onClick={onSetAgentic}
							sx={{ mt: "auto", textTransform: "none", borderRadius: 999 }}
						>
							Set as Agentic
						</Button>
					</Paper>

					{/* Deterministic card */}
					<Paper
						variant="outlined"
						sx={{
							flex: 1,
							borderRadius: 3,
							px: 3,
							py: 3,
							display: "flex",
							flexDirection: "column",
							justifyContent: "space-between",
						}}
					>
						<Box>
							<Typography variant="subtitle1" fontWeight={600} mb={1}>
								Deterministic
							</Typography>
							<Typography variant="body2" color="text.secondary" mb={2}>
								A structured, rule-based approach for predictable conversations.
							</Typography>
							<Box
								sx={{
									display: "inline-flex",
									borderRadius: 999,
									px: 1.5,
									py: 0.5,
									border: "1px solid",
									borderColor: "divider",
									mb: 3,
								}}
							>
								<Typography variant="caption" color="text.secondary">
									Ideal for regulated or compliance-sensitive workflows
								</Typography>
							</Box>
						</Box>

						<Button
							variant="outlined"
							onClick={onSetDeterministic}
							sx={{ mt: "auto", textTransform: "none", borderRadius: 999 }}
						>
							Set as Deterministic
						</Button>
					</Paper>
				</Stack>
			</DialogContent>

			{/* Footer with Cancel button */}
			<DialogActions sx={{ pr: 3, pb: 2 }}>
				<Box flexGrow={1} />
				<Button onClick={onClose} sx={{ textTransform: "none" }}>
					Cancel
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default AgentStyleModal;
