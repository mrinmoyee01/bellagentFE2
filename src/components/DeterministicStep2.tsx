import React from "react";
import {
	Box,
	Button,
	Dialog,
	DialogContent,
	IconButton,
	Step,
	StepLabel,
	Stepper,
	Typography,
	Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

type DeterministConversationModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep?: () => void;
	onSaveForLater?: () => void;
};

const steps = ["Understand", "Qualifiers", "Questions", "Output", "Finalize"];

type Sender = "agent" | "user";

interface ChatMessageProps {
	sender: Sender;
	name: string;
	timeLabel?: string;
	children: React.ReactNode;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ sender, name, timeLabel = "Friday X:XXpm", children }) => {
	const isAgent = sender === "agent";

	return (
		<Box sx={{ mb: 3 }}>
			<Box
				sx={{
					display: "flex",
					justifyContent: "space-between",
					mb: 0.5,
				}}
			>
				<Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
					{name}
				</Typography>
				<Typography variant="caption" color="text.secondary">
					{timeLabel}
				</Typography>
			</Box>

			{isAgent ? (
				<Paper
					sx={{
						p: 2,
						bgcolor: "primary.50",
						borderRadius: 2,
					}}
					elevation={0}
				>
					{/* FIX: use component="div" so <ul> is not inside a <p> */}
					<Typography variant="body2" component="div" sx={{ whiteSpace: "pre-line" }}>
						{children}
					</Typography>
				</Paper>
			) : (
				<Paper
					sx={{
						p: 1.5,
						borderRadius: 2,
						border: 1,
						borderColor: "divider",
					}}
					elevation={0}
				>
					{/* Same fix here for consistency */}
					<Typography variant="body2" component="div">
						{children}
					</Typography>
				</Paper>
			)}
		</Box>
	);
};

export const DeterministicStep2: React.FC<DeterministConversationModalProps> = ({
	open,
	onClose,
	onNextStep,
	onSaveForLater,
}) => {
	const handleNext = () => {
		if (onNextStep) onNextStep();
	};

	const handleSaveForLater = () => {
		if (onSaveForLater) onSaveForLater();
	};

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
			{/* Header */}
			<Box
				sx={{
					px: 3,
					pt: 2,
					pb: 1,
					borderBottom: 1,
					borderColor: "divider",
					display: "flex",
					alignItems: "flex-start",
					justifyContent: "space-between",
					gap: 2,
				}}
			>
				<Box>
					<Typography variant="h6">Set the lead for Determinist Conversations</Typography>
					<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
						Follow the steps below to configure your agent
					</Typography>
				</Box>

				<Box sx={{ textAlign: "right", minWidth: 80 }}>
					<Typography variant="caption" color="text.secondary">
						Steps 2/6
					</Typography>
					<IconButton size="small" onClick={onClose} sx={{ ml: 1, mt: 0.5 }}>
						<CloseIcon fontSize="small" />
					</IconButton>
				</Box>
			</Box>

			{/* Stepper */}
			<Box sx={{ px: 3, pt: 2 }}>
				<Stepper activeStep={0} alternativeLabel>
					{steps.map((label) => (
						<Step key={label}>
							<StepLabel>{label}</StepLabel>
						</Step>
					))}
				</Stepper>
			</Box>

			{/* Content */}
			<DialogContent sx={{ pt: 2, pb: 1 }}>
				<Box
					sx={{
						border: 1,
						borderColor: "divider",
						borderRadius: 2,
						mt: 2,
						p: 2,
						maxHeight: 480,
						overflow: "auto",
					}}
				>
					{/* Agent message 1 */}
					<ChatMessage sender="agent" name="Bellagent">
						<>
							Welcome — let&apos;s start by defining your agent&apos;s focus.
							<br />
							To build clear and compliant workflows, I&apos;ll need to understand your industry and the
							type of customers your agent will engage with.
							<br />
							<br />
							<strong>What industry do you primarily operate in?</strong>
						</>
					</ChatMessage>

					{/* User message 1 */}
					<ChatMessage sender="user" name="You">
						We&apos;re in healthcare technology.
					</ChatMessage>

					{/* Agent message 2 */}
					<ChatMessage sender="agent" name="Bellagent">
						<>
							Thanks. Healthcare technology — understood.
							<br />
							<br />
							<strong>Next, which audience does your agent usually interact with?</strong>
							<br />
							<br />
							For example:
							<br />
							<ul style={{ marginTop: 4, paddingLeft: 24 }}>
								<li>Hospitals or clinics</li>
								<li>Insurance providers</li>
								<li>Patients or end users</li>
							</ul>
						</>
					</ChatMessage>

					{/* User message 2 */}
					<ChatMessage sender="user" name="You">
						Hospitals and clinic administrators.
					</ChatMessage>

					{/* Agent message 3 (summary + confirmation) */}
					<ChatMessage sender="agent" name="Bellagent">
						<>
							Got it. Your agent will be configured to communicate with{" "}
							<strong>hospital and clinic</strong> administrators in the healthcare technology sector.
							<br />
							<br />
							<strong>To confirm:</strong>
							<br />
							<br />
							<strong>Industry:</strong> Healthcare Technology
							<br />
							<strong>Primary Audience:</strong> Hospital &amp; Clinic Administrators
							<br />
							<br />
							Is that correct?
						</>
					</ChatMessage>

					{/* User message 3 */}
					<ChatMessage sender="user" name="You">
						Yes, that&apos;s correct.
					</ChatMessage>

					{/* Agent final message */}
					<ChatMessage sender="agent" name="Bellagent">
						Perfect. I&apos;ll use that information to align your agent&apos;s tone, vocabulary, and data
						fields for this workflow.
					</ChatMessage>

					{/* Info text + internal button */}
					<Box sx={{ mt: 3, textAlign: "center" }}>
						<Typography variant="body2" sx={{ fontStyle: "italic", mb: 2 }} color="text.secondary">
							Your agent&apos;s ICP is defined and ready. Continue to the next setup step.
						</Typography>

						<Button variant="outlined" fullWidth sx={{ borderRadius: 999 }} onClick={handleNext}>
							Continue to Step 2 - Qualifiers
						</Button>
					</Box>
				</Box>
			</DialogContent>

			{/* Footer actions (wizard-level) */}
			<Box
				sx={{
					px: 3,
					py: 2,
					display: "flex",
					justifyContent: "flex-end",
					gap: 1.5,
					borderTop: 1,
					borderColor: "divider",
				}}
			>
				<Button variant="outlined" onClick={handleSaveForLater}>
					Save for later
				</Button>
				<Button variant="contained" onClick={handleNext}>
					Next step
				</Button>
			</Box>
		</Dialog>
	);
};
