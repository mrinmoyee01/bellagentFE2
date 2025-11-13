import React from "react";
import {
	Avatar,
	Box,
	Button,
	Dialog,
	DialogContent,
	DialogTitle,
	Divider,
	Paper,
	Stack,
	Step,
	StepLabel,
	Stepper,
	Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PersonIcon from "@mui/icons-material/Person";
import SmartToyIcon from "@mui/icons-material/SmartToy";

type Message = {
	id: string;
	from: "assistant" | "user";
	text: string;
	time?: string;
};

const steps = ["Understand", "Qualifiers", "Questions", "Output", "Finalize"];

const mockMessages: Message[] = [
	{
		id: "m1",
		from: "assistant",
		text: "Welcome — let's start by defining your agent's focus.\nTo build clear and compliant workflows, I'll need to understand your industry and the type of customers your agent will engage with.\n\nWhat industry do you primarily operate in?",
		time: "Friday X:XXpm",
	},
	{
		id: "m2",
		from: "user",
		text: "We're in healthcare technology.",
		time: "Friday X:XXpm",
	},
	{
		id: "m3",
		from: "assistant",
		text: "Thanks. Healthcare technology — understood.\n\nNext, which audience does your agent usually interact with?\n\nFor example:\n• Hospitals or clinics\n• Insurance providers\n• Patients or end users",
		time: "Friday X:XXpm",
	},
	{
		id: "m4",
		from: "user",
		text: "Hospitals and clinic administrators.",
		time: "Friday X:XXpm",
	},
	{
		id: "m5",
		from: "assistant",
		text: "Got it. Your agent will be configured to communicate with hospital and clinic administrators in the healthcare technology sector.\n\nTo confirm:\n\nIndustry: Healthcare Technology\nPrimary Audience: Hospital & Clinic Administrators\n\nIs that correct?",
		time: "Friday X:XXpm",
	},
	{
		id: "m6",
		from: "user",
		text: "Yes, that's correct.",
		time: "Friday X:XXpm",
	},
	{
		id: "m7",
		from: "assistant",
		text: "Perfect. I'll use that information to align your agent's tone, vocabulary, and data fields for this workflow.\n\nYour agent's ICP is defined and ready. Continue to the next setup step.",
		time: "Friday X:XXpm",
	},
];

export default function LeadSetupModal({
	open,
	onClose,
	initialStep = 0,
}: {
	open: boolean;
	onClose: () => void;
	initialStep?: number;
}) {
	const [activeStep, setActiveStep] = React.useState<number>(initialStep);

	React.useEffect(() => {
		setActiveStep(initialStep);
	}, [initialStep, open]);

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="md" aria-labelledby="lead-setup-title">
			<DialogTitle
				id="lead-setup-title"
				sx={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					gap: 2,
				}}
			>
				<Box>
					<Typography variant="h6">Set the lead for Determinist Conversations</Typography>
					<Typography variant="caption" color="text.secondary">
						Steps {activeStep + 1}/6
					</Typography>
				</Box>

				<Button onClick={onClose} startIcon={<CloseIcon />}>
					Close
				</Button>
			</DialogTitle>

			<DialogContent>
				{/* Stepper */}
				<Box sx={{ mb: 2 }}>
					<Stepper activeStep={activeStep} alternativeLabel>
						{steps.map((label, idx) => (
							<Step key={label}>
								<StepLabel>
									<Typography variant="caption" sx={{ fontWeight: idx === 0 ? 700 : 500 }}>
										{label}
									</Typography>
								</StepLabel>
							</Step>
						))}
					</Stepper>
				</Box>

				<Stack direction={{ xs: "column", md: "row" }} spacing={2}>
					{/* Left: Chat area (takes more space) */}
					<Box sx={{ flex: 1 }}>
						<Paper
							variant="outlined"
							sx={{
								p: 3,
								minHeight: 420,
								maxHeight: 520,
								overflow: "auto",
								bgcolor: "background.paper",
							}}
						>
							<Stack spacing={2}>
								{mockMessages.map((m) =>
									m.from === "assistant" ? (
										<Box key={m.id} sx={{ display: "flex", gap: 2 }}>
											<Avatar sx={{ bgcolor: "secondary.main" }}>
												<SmartToyIcon />
											</Avatar>

											<Box sx={{ flex: 1 }}>
												<Paper
													elevation={0}
													sx={{
														p: 2,
														bgcolor: (theme) => theme.palette.action.hover,
													}}
												>
													<Typography variant="body2" style={{ whiteSpace: "pre-wrap" }}>
														{m.text}
													</Typography>
												</Paper>
												<Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
													{m.time}
												</Typography>
											</Box>
										</Box>
									) : (
										<Box
											key={m.id}
											sx={{
												display: "flex",
												gap: 2,
												justifyContent: "flex-end",
											}}
										>
											<Box sx={{ maxWidth: "75%" }}>
												<Paper
													elevation={0}
													sx={{
														p: 1.5,
														bgcolor: "primary.main",
														color: "primary.contrastText",
														textAlign: "left",
													}}
												>
													<Typography variant="body2" style={{ whiteSpace: "pre-wrap" }}>
														{m.text}
													</Typography>
												</Paper>
												<Typography
													variant="caption"
													color="text.secondary"
													sx={{ mt: 0.5, display: "block", textAlign: "right" }}
												>
													{m.time}
												</Typography>
											</Box>

											<Avatar sx={{ bgcolor: "grey.400" }}>
												<PersonIcon />
											</Avatar>
										</Box>
									)
								)}
							</Stack>
						</Paper>

						{/* Full-width "Continue to Step 2 - Qualifiers" button (like the screenshot) */}
						<Button variant="outlined" fullWidth sx={{ mt: 2, borderRadius: 1, textTransform: "none" }}>
							Continue to Step 2 - Qualifiers
						</Button>
					</Box>

					{/* Right: Summary / small panel */}
					<Box sx={{ width: { xs: "100%", md: 320 } }}>
						<Paper variant="outlined" sx={{ p: 2, minHeight: 300 }}>
							<Typography variant="subtitle2" sx={{ mb: 1 }}>
								Summary
							</Typography>
							<Divider sx={{ mb: 1 }} />
							<Typography variant="body2" sx={{ fontWeight: 600 }}>
								Industry:
							</Typography>
							<Typography variant="body2" color="text.secondary">
								Healthcare Technology
							</Typography>

							<Box sx={{ mt: 2 }}>
								<Typography variant="body2" sx={{ fontWeight: 600 }}>
									Primary Audience:
								</Typography>
								<Typography variant="body2" color="text.secondary">
									Hospital & Clinic Administrators
								</Typography>
							</Box>

							<Box sx={{ mt: 3 }}>
								<Typography variant="caption" color="text.secondary">
									Your agent's ICP is defined and ready. Continue to the next setup step.
								</Typography>
							</Box>
						</Paper>

						{/* action buttons */}
						<Stack direction="row" spacing={1} sx={{ mt: 2 }}>
							<Button fullWidth variant="text" onClick={onClose}>
								Save for later
							</Button>
							<Button
								fullWidth
								variant="contained"
								onClick={() => setActiveStep((s) => Math.min(s + 1, steps.length - 1))}
								sx={{ textTransform: "none" }}
							>
								Next step
							</Button>
						</Stack>
					</Box>
				</Stack>
			</DialogContent>
		</Dialog>
	);
}
