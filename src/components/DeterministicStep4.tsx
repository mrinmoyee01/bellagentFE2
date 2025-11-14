import React from "react";
import {
	Avatar,
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Paper,
	Stack,
	Step,
	StepLabel,
	Stepper,
	Typography,
} from "@mui/material";

type Role = "agent" | "user";

interface ChatMessage {
	id: string;
	role: Role;
	author: string;
	timeLabel?: string;
	content: React.ReactNode;
}

const steps = ["1. Understand", "2. Qualifiers", "3. Questions", "4. Output", "5. Finalize"];

const messages: ChatMessage[] = [
	{
		id: "m1",
		role: "agent",
		author: "Bellagent",
		timeLabel: "Friday XX:XXpm",
		content: (
			<Box>
				<Typography variant="body2" mb={1}>
					Now that your qualification flow is defined, let&apos;s decide what should happen when a lead is
					marked as qualified.
				</Typography>
				<Typography variant="body2" mb={1}>
					Once your agent confirms a qualified lead, it can automatically:
				</Typography>
				<ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
					<li>
						<Typography variant="body2">Provide a meeting link for scheduling</Typography>
					</li>
					<li>
						<Typography variant="body2">Redirect to a contact form or storefront</Typography>
					</li>
					<li>
						<Typography variant="body2">Log the conversation with a note for internal follow-up</Typography>
					</li>
				</ul>
				<Typography variant="body2" mt={1}>
					Which option would you like to configure first?
				</Typography>
			</Box>
		),
	},
	{
		id: "m2",
		role: "user",
		author: "You",
		timeLabel: "Friday XX:XXpm",
		content: <Typography variant="body2">Let&apos;s start with a meeting link.</Typography>,
	},
	{
		id: "m3",
		role: "agent",
		author: "Bellagent",
		timeLabel: "Friday XX:XXpm",
		content: (
			<Typography variant="body2">
				Perfect. Please share your meeting or scheduling link — this can be a Calendly URL or any other booking
				URL your team uses.
			</Typography>
		),
	},
	{
		id: "m4",
		role: "user",
		author: "You",
		timeLabel: "Friday XX:XXpm",
		content: <Typography variant="body2">Let&apos;s start with a meeting link.</Typography>,
	},
	{
		id: "m5",
		role: "agent",
		author: "Bellagent",
		timeLabel: "Friday XX:XXpm",
		content: (
			<Box>
				<Typography variant="body2" mb={1}>
					Perfect. Please share your meeting link below — it can be a Calendly link or any other URL you use
					for scheduling.
				</Typography>
				<Typography variant="caption" sx={{ display: "block", opacity: 0.7, mt: 0.5 }}>
					(Example: https://calendly.com/yourname/intro-call)
				</Typography>
			</Box>
		),
	},
	{
		id: "m6",
		role: "user",
		author: "You",
		timeLabel: "Friday XX:XXpm",
		content: <Typography variant="body2">https://calendly.com/test-name/call</Typography>,
	},
	{
		id: "m7",
		role: "agent",
		author: "Bellagent",
		timeLabel: "Friday XX:XXpm",
		content: (
			<Box>
				<Typography variant="body2" mb={1}>
					Got it. That link will automatically appear whenever a lead is marked as qualified.
				</Typography>
				<Typography variant="body2" mb={1}>
					Would you like the agent to also generate a brief summary note for your records after each qualified
					chat?
				</Typography>
				<Typography variant="body2" mb={1}>
					The note can include:
				</Typography>
				<ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
					<li>
						<Typography variant="body2">Lead name and contact details</Typography>
					</li>
					<li>
						<Typography variant="body2">Qualification score and rule match</Typography>
					</li>
					<li>
						<Typography variant="body2">Short summary of their responses</Typography>
					</li>
				</ul>
			</Box>
		),
	},
	{
		id: "m8",
		role: "user",
		author: "You",
		timeLabel: "Friday XX:XXpm",
		content: <Typography variant="body2">Yes, please include that.</Typography>,
	},
	{
		id: "m9",
		role: "agent",
		author: "Bellagent",
		timeLabel: "Friday XX:XXpm",
		content: (
			<Box>
				<Typography variant="body2" mb={1}>
					Understood — I&apos;ll activate auto-generated notes for every qualified lead.
				</Typography>
				<Typography variant="body2" mb={1}>
					Each note will include relevant data and attach to the lead log for your team&apos;s review.
				</Typography>
				<Typography variant="body2" mb={1}>
					For compliance visibility, I can also attach the knowledge source reference used during the
					conversation.
				</Typography>
				<Typography variant="body2">Would you like to enable that?</Typography>
			</Box>
		),
	},
	{
		id: "m10",
		role: "user",
		author: "You",
		timeLabel: "Friday XX:XXpm",
		content: <Typography variant="body2">Yes, that would be helpful.</Typography>,
	},
	{
		id: "m11",
		role: "agent",
		author: "Bellagent",
		timeLabel: "Friday XX:XXpm",
		content: (
			<Typography variant="body2">
				Done. Your agent will now record the knowledge source used whenever it generates a note.
			</Typography>
		),
	},
];

interface LeadOutputModalProps {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	onSaveForLater?: () => void;
}

const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
	const isAgent = message.role === "agent";

	return (
		<Box mb={3}>
			<Stack
				direction="row"
				spacing={2}
				justifyContent={isAgent ? "flex-start" : "flex-end"}
				alignItems="flex-start"
			>
				{isAgent && (
					<Avatar
						sx={{
							bgcolor: "#ece7ff",
							color: "#5f2eea",
							fontSize: 14,
							width: 32,
							height: 32,
						}}
					>
						B
					</Avatar>
				)}

				<Box flex={1} maxWidth="80%">
					<Box display="flex" justifyContent={isAgent ? "space-between" : "flex-end"} mb={0.5}>
						{isAgent && (
							<Typography variant="caption" sx={{ fontWeight: 500 }}>
								{message.author}
							</Typography>
						)}
						<Typography variant="caption" sx={{ opacity: 0.6, ml: isAgent ? 1 : 0 }}>
							{message.timeLabel}
						</Typography>
						{!isAgent && (
							<Typography
								variant="caption"
								sx={{ fontWeight: 500, ml: 1, display: { xs: "none", sm: "inline" } }}
							>
								{message.author}
							</Typography>
						)}
					</Box>

					<Paper
						elevation={0}
						sx={{
							p: 2,
							borderRadius: 2,
							bgcolor: isAgent ? "#f5f2ff" : "#ffffff",
							border: isAgent ? "1px solid #e4ddff" : "1px solid #e5e7eb",
						}}
					>
						{message.content}
					</Paper>
				</Box>

				{!isAgent && (
					<Avatar
						sx={{
							bgcolor: "#e5e7eb",
							color: "#111827",
							fontSize: 14,
							width: 32,
							height: 32,
						}}
					>
						Y
					</Avatar>
				)}
			</Stack>
		</Box>
	);
};

export const DeterministicStep4: React.FC<LeadOutputModalProps> = ({ open, onClose, onNext, onSaveForLater }) => {
	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth="lg"
			PaperProps={{
				sx: {
					borderRadius: 3,
					overflow: "hidden",
				},
			}}
		>
			{/* Header */}
			<DialogTitle
				sx={{
					pb: 1,
					borderBottom: "1px solid",
					borderColor: "divider",
				}}
			>
				<Box display="flex" justifyContent="space-between" alignItems="center">
					<Box>
						<Typography variant="h6" fontWeight={600}>
							Set the lead for Determinist Conversations
						</Typography>
						<Typography variant="caption" sx={{ opacity: 0.7 }}>
							Follow the steps below to configure your agent
						</Typography>
					</Box>
					<Typography variant="caption" sx={{ opacity: 0.8 }}>
						Steps 2/6
					</Typography>
				</Box>

				<Box mt={2}>
					<Stepper activeStep={3} alternativeLabel>
						{steps.map((label) => (
							<Step key={label}>
								<StepLabel>
									<Typography variant="caption">{label}</Typography>
								</StepLabel>
							</Step>
						))}
					</Stepper>
				</Box>
			</DialogTitle>

			{/* Body */}
			<DialogContent
				sx={{
					pt: 3,
					pb: 1,
					backgroundColor: "#f9fafb",
					maxHeight: "70vh",
					overflowY: "auto",
				}}
			>
				<Box
					sx={{
						bgcolor: "#ffffff",
						borderRadius: 2,
						p: 3,
						mb: 3,
						boxShadow: "0 1px 3px rgba(15,23,42,0.08)",
					}}
				>
					{messages.map((m) => (
						<ChatBubble key={m.id} message={m} />
					))}
				</Box>

				<Box textAlign="center" mb={2}>
					<Typography variant="body2" sx={{ opacity: 0.8 }}>
						Output configured successfully. Continue to the next setup step.
					</Typography>
				</Box>
			</DialogContent>

			{/* Footer actions */}
			<DialogActions
				sx={{
					px: 3,
					py: 2,
					borderTop: "1px solid",
					borderColor: "divider",
					justifyContent: "space-between",
				}}
			>
				<Button variant="outlined" onClick={onSaveForLater} sx={{ borderRadius: 999, textTransform: "none" }}>
					Save for later
				</Button>
				<Box>
					<Button variant="text" onClick={onClose} sx={{ mr: 1, textTransform: "none" }}>
						Cancel
					</Button>
					<Button variant="contained" onClick={onNext} sx={{ borderRadius: 999, textTransform: "none" }}>
						Next step
					</Button>
				</Box>
			</DialogActions>
		</Dialog>
	);
};
