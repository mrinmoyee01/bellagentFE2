import React from "react";
import {
	Avatar,
	Box,
	Button,
	Card,
	CardContent,
	Dialog,
	DialogContent,
	Divider,
	LinearProgress,
	Stack,
	Step,
	StepLabel,
	Stepper,
	Typography,
	IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CodeIcon from "@mui/icons-material/Code";
import PanToolAltOutlinedIcon from "@mui/icons-material/PanToolAltOutlined";

type QuestionsModalProps = {
	open: boolean;
	onClose: () => void;
};

type ChatMessageProps = {
	from: "agent" | "user";
	children: React.ReactNode;
	timestamp?: string;
};

const ChatMessage: React.FC<ChatMessageProps> = ({ from, children, timestamp = "Friday XX:0Xpm" }) => {
	const isAgent = from === "agent";

	return (
		<Box display="flex" justifyContent={isAgent ? "flex-start" : "flex-end"} mb={2.5}>
			<Box maxWidth="720px" width="100%">
				<Stack
					direction="row"
					spacing={1.5}
					justifyContent={isAgent ? "flex-start" : "flex-end"}
					alignItems="flex-start"
				>
					{isAgent && (
						<Avatar
							sx={{
								width: 32,
								height: 32,
								bgcolor: "#f4ecff",
								color: "#5b3fd4",
								fontSize: 14,
								fontWeight: 600,
							}}
						>
							B
						</Avatar>
					)}

					<Card
						elevation={0}
						sx={{
							flex: 1,
							bgcolor: isAgent ? "#f4f0ff" : "#ffffff",
							borderRadius: 2,
							border: isAgent ? "1px solid #e4ddff" : "1px solid #e0e3eb",
						}}
					>
						<CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
							<Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
								<Typography variant="subtitle2" fontWeight={600} color="text.primary">
									{isAgent ? "Bellagent" : "You"}
								</Typography>
								<Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
									{timestamp}
								</Typography>
							</Stack>
							<Box>{children}</Box>
						</CardContent>
					</Card>

					{!isAgent && (
						<Avatar
							sx={{
								width: 32,
								height: 32,
								bgcolor: "#ebf0ff",
								color: "#1b3aa9",
								fontSize: 14,
								fontWeight: 600,
							}}
						>
							Y
						</Avatar>
					)}
				</Stack>
			</Box>
		</Box>
	);
};

const FileUploadCard: React.FC = () => {
	return (
		<Box display="flex" justifyContent="center" mb={3}>
			<Card
				elevation={0}
				sx={{
					maxWidth: 720,
					width: "100%",
					borderRadius: 2,
					border: "1px solid #e0e3eb",
				}}
			>
				<CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
					<Stack spacing={1}>
						<Stack direction="row" justifyContent="space-between" alignItems="center">
							<Typography variant="body2" fontWeight={500}>
								Tech design requirements.pdf
							</Typography>
							<Typography variant="caption" color="text.secondary">
								200 KB of 200 KB
							</Typography>
						</Stack>
						<Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
							<Box flex={1}>
								<LinearProgress
									variant="determinate"
									value={100}
									sx={{
										height: 6,
										borderRadius: 999,
										backgroundColor: "#ebe7ff",
										"& .MuiLinearProgress-bar": {
											borderRadius: 999,
											background: "linear-gradient(90deg, #5b3fd4 0%, #9b5fd6 100%)",
										},
									}}
								/>
							</Box>
							<Typography
								variant="caption"
								color="success.main"
								fontWeight={600}
								sx={{ whiteSpace: "nowrap" }}
							>
								Complete
							</Typography>
						</Stack>
					</Stack>
				</CardContent>
			</Card>
		</Box>
	);
};

const DeterministicStep3: React.FC<QuestionsModalProps> = ({ open, onClose }) => {
	const steps = ["Understand", "Qualifiers", "Questions", "Output", "Finalize"];
	const activeStep = 2; // 0-based index -> "Questions"

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullScreen
			PaperProps={{
				sx: {
					bgcolor: "#f5f6fb",
				},
			}}
		>
			<Box display="flex" flexDirection="column" height="100%">
				{/* Header */}
				<Box
					sx={{
						px: 4,
						pt: 3,
						pb: 2,
						borderBottom: "1px solid",
						borderColor: "divider",
						bgcolor: "background.paper",
					}}
				>
					<Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
						<Box>
							<Typography variant="h6" fontWeight={600} gutterBottom>
								Set the lead for Determinist Conversations
							</Typography>
							<Typography variant="body2" color="text.secondary">
								Steps 2/6
							</Typography>
							<Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
								Follow the steps below to configure your agent
							</Typography>
						</Box>
						<IconButton edge="end" onClick={onClose}>
							<CloseIcon />
						</IconButton>
					</Stack>

					{/* Stepper */}
					<Box mt={3}>
						<Stepper activeStep={activeStep} alternativeLabel>
							{steps.map((label, index) => (
								<Step key={label}>
									<StepLabel
										StepIconProps={{
											sx: {
												"&.Mui-active": {
													color: "#5b3fd4",
												},
												"&.Mui-completed": {
													color: "#22c55e",
												},
											},
										}}
									>
										<Typography variant="caption">
											{index + 1}. {label}
										</Typography>
									</StepLabel>
								</Step>
							))}
						</Stepper>
					</Box>
				</Box>

				{/* Content */}
				<DialogContent
					sx={{
						flex: 1,
						py: 3,
						px: 0,
						overflowY: "auto",
					}}
				>
					<Box maxWidth={840} mx="auto" px={3} pb={8}>
						{/* Agent intro */}
						<ChatMessage from="agent">
							<Typography variant="body2" mb={1.5}>
								Next, let’s define the exact questions your agent will ask when qualifying a lead. These
								will follow a fixed order and only branch based on your defined rules — ensuring every
								conversation stays consistent, accurate, and compliant.
							</Typography>
							<Typography variant="body2" mb={1.5}>
								Before we begin, do you have any <strong>reference materials or documents</strong> that
								could help your agent give informed, approved responses?
							</Typography>
							<Typography variant="body2" mb={0.75}>
								You can upload files like FAQs, product sheets, or compliance guidelines.
							</Typography>
							<Typography variant="body2" color="text.secondary">
								Supported formats: <strong>PDF</strong> or <strong>DOCX</strong>
								<br />
								Max size: <strong>5 MB per file</strong>
							</Typography>
							<Typography variant="body2" mt={1.5}>
								This information helps your agent stay factual and aligned with your messaging.
							</Typography>
						</ChatMessage>

						{/* File upload */}
						<FileUploadCard />

						{/* Second agent message */}
						<ChatMessage from="agent">
							<Typography variant="body2" mb={1.5}>
								Excellent — your documents are uploaded and will be used to guide your agent’s responses
								within approved boundaries.
							</Typography>
							<Typography variant="body2" mb={1.5}>
								Now, let’s define your question flow.
							</Typography>
							<Typography variant="body2">
								<strong>What’s the first question your agent should ask a new lead?</strong>
							</Typography>
						</ChatMessage>

						{/* User answer 1 */}
						<ChatMessage from="user">
							<Typography variant="body2">“What’s your role at your organization?”</Typography>
						</ChatMessage>

						{/* Agent message 3 */}
						<ChatMessage from="agent">
							<Typography variant="body2" mb={1.5}>
								Got it — that will be the first step in your qualification flow.
							</Typography>
							<Typography variant="body2" mb={1.5}>
								If the user’s answer matches one of your qualified titles (Administrator or Operations
								Manager), I’ll continue to the next question.
							</Typography>
							<Typography variant="body2" mb={1.5}>
								If not, I’ll trigger your unqualified path.
							</Typography>
							<Typography variant="body2">
								<strong>What’s the next question you’d like to include?</strong>
							</Typography>
						</ChatMessage>

						{/* User answer 2 */}
						<ChatMessage from="user">
							<Typography variant="body2">“How many people are on your team?”</Typography>
						</ChatMessage>

						{/* Agent message 4 */}
						<ChatMessage from="agent">
							<Typography variant="body2" mb={1.5}>
								Perfect. That will be question two.
							</Typography>
							<Typography variant="body2" mb={1.5}>
								If the response indicates fewer than 10 staff, the agent will flag the lead as
								unqualified and end politely.
							</Typography>
							<Typography variant="body2">
								<strong>
									Would you like to include a budget or timing question before we finalize this
									sequence?
								</strong>
							</Typography>
						</ChatMessage>

						{/* User answer 3 */}
						<ChatMessage from="user">
							<Typography variant="body2">
								Yes — “Do you have a budget set aside for this project?”
							</Typography>
						</ChatMessage>

						{/* Agent message 5 */}
						<ChatMessage from="agent">
							<Typography variant="body2" mb={1.5}>
								Excellent. That’ll be the third and final step in your sequence.
							</Typography>
							<Typography variant="body2" mb={1.5}>
								If the answer indicates readiness or available budget, your agent will tag the lead as
								Qualified and move to the next stage.
							</Typography>
							<Typography variant="body2" mb={1.5}>
								Here’s your defined flow:
							</Typography>
							<Typography variant="body2" component="div">
								<strong>What’s your role at your organization?</strong>
								<br />
								<strong>How many people are on your team?</strong>
								<br />
								<strong>Do you have a budget set aside for this project?</strong>
							</Typography>
						</ChatMessage>

						{/* Agent message 6 */}
						<ChatMessage from="agent">
							<Typography variant="body2" mb={1.5}>
								These questions are fixed and follow the same order every time.
							</Typography>
							<Typography variant="body2" mb={1.5}>
								We can later adjust tone or reword phrasing for clarity, but the sequence itself will
								remain consistent for data accuracy.
							</Typography>
						</ChatMessage>

						{/* Info text */}
						<Box textAlign="center" mt={3} mb={2}>
							<Typography variant="body2" color="text.secondary">
								Qualifiers configured successfully. Continue to the next setup step.
							</Typography>
						</Box>

						{/* Continue pill */}
						<Box display="flex" justifyContent="center" mb={4}>
							<Card
								elevation={0}
								sx={{
									px: 3,
									py: 1.25,
									borderRadius: 999,
									border: "1px solid #e0e3eb",
									bgcolor: "#ffffff",
								}}
							>
								<Typography variant="body2" color="text.secondary" fontWeight={500}>
									Continue to Step 2 · Qualifiers
								</Typography>
							</Card>
						</Box>
					</Box>
				</DialogContent>

				{/* Footer */}
				<Box
					sx={{
						borderTop: "1px solid",
						borderColor: "divider",
						bgcolor: "background.paper",
						py: 1.5,
						px: 4,
						position: "relative",
					}}
				>
					<Stack direction="row" justifyContent="flex-end" spacing={1.5}>
						<Button variant="text" color="inherit">
							Save for later
						</Button>
						<Button variant="contained" sx={{ borderRadius: 999 }}>
							Next step
						</Button>
					</Stack>
				</Box>

				{/* Floating "Start editing" button */}
				<Box
					sx={{
						position: "fixed",
						left: 24,
						bottom: 24,
						zIndex: (theme) => theme.zIndex.modal + 1,
					}}
				>
					<Card
						sx={{
							bgcolor: "#111827",
							color: "#f9fafb",
							borderRadius: 999,
							boxShadow: 4,
						}}
					>
						<Stack direction="row" alignItems="center" spacing={1} px={2.5} py={1}>
							<IconButton size="small" sx={{ color: "inherit" }}>
								<PanToolAltOutlinedIcon fontSize="small" />
							</IconButton>
							<Divider orientation="vertical" flexItem sx={{ borderColor: "#374151" }} />
							<Typography variant="body2" fontWeight={500}>
								Start editing
							</Typography>
							<IconButton size="small" sx={{ color: "inherit" }}>
								<CodeIcon fontSize="small" />
							</IconButton>
						</Stack>
					</Card>
				</Box>
			</Box>
		</Dialog>
	);
};

export default DeterministicStep3;
