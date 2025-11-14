import * as React from "react";
import {
	Avatar,
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	Paper,
	Stack,
	Typography,
	useTheme,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import PanToolAltOutlinedIcon from "@mui/icons-material/PanToolAltOutlined";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";

type DeterministConversationModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep?: () => void;
	onSaveForLater?: () => void;
	onSaveAndComplete?: () => void;
};

type StepItem = {
	label: string;
	number: number;
	state: "done" | "current" | "upcoming";
};

const steps: StepItem[] = [
	{ number: 1, label: "Understand", state: "done" },
	{ number: 2, label: "Qualifiers", state: "done" },
	{ number: 3, label: "Questions", state: "done" },
	{ number: 4, label: "Output", state: "done" },
	{ number: 5, label: "Finalize", state: "current" },
];

type ChatBubbleProps = {
	author: "Bellagent" | "You";
	timestamp?: string;
	variant?: "bot" | "user";
	children: React.ReactNode;
};

const ChatBubble: React.FC<ChatBubbleProps> = ({ author, timestamp = "Friday XX:XXpm", variant = "bot", children }) => {
	const isUser = variant === "user";

	return (
		<Box sx={{ display: "flex", mb: 2.5 }}>
			{!isUser && (
				<Avatar
					sx={{
						mr: 1.5,
						mt: 0.5,
						width: 32,
						height: 32,
						fontSize: 14,
						bgcolor: "#eef0ff",
					}}
				>
					B
				</Avatar>
			)}

			<Box sx={{ flex: 1 }}>
				<Box
					sx={{
						display: "flex",
						justifyContent: "space-between",
						mb: 0.5,
					}}
				>
					<Typography variant="caption" color="text.secondary">
						{author}
					</Typography>
					<Typography variant="caption" color="text.secondary">
						{timestamp}
					</Typography>
				</Box>

				<Paper
					variant={isUser ? "outlined" : "elevation"}
					sx={{
						p: 2,
						borderRadius: 2,
						bgcolor: isUser ? "background.paper" : "#f5f1ff",
						boxShadow: isUser ? "none" : 1,
					}}
				>
					{children}
				</Paper>
			</Box>
		</Box>
	);
};

export const DeterministicStep5: React.FC<DeterministConversationModalProps> = ({
	open,
	onClose,
	onNextStep,
	onSaveForLater,
	onSaveAndComplete,
}) => {
	const theme = useTheme();

	const handleNextStep = () => {
		onNextStep?.();
	};

	const handleSaveForLater = () => {
		onSaveForLater?.();
	};

	const handleSaveAndComplete = () => {
		onSaveAndComplete?.();
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="lg"
			fullWidth
			scroll="paper"
			PaperProps={{
				sx: {
					borderRadius: 3,
					overflow: "hidden",
					bgcolor: "#f6f7fb",
				},
			}}
		>
			{/* HEADER */}
			<DialogTitle
				sx={{
					px: 3,
					pt: 3,
					pb: 2,
					borderBottom: `1px solid ${theme.palette.divider}`,
				}}
			>
				<Box
					sx={{
						display: "flex",
						alignItems: "flex-start",
						justifyContent: "space-between",
					}}
				>
					<Box>
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							Set the lead for Determinist Conversations
						</Typography>
						<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
							Follow the steps below to configure your agent
						</Typography>
					</Box>

					<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
						Steps 2/6
					</Typography>
				</Box>

				{/* STEPS ROW */}
				<Stack direction="row" spacing={1.5} sx={{ mt: 2.5, overflowX: "auto", pb: 0.5 }}>
					{steps.map((step) => {
						const isCurrent = step.state === "current";
						const isDone = step.state === "done";

						return (
							<Box
								key={step.number}
								sx={{
									display: "flex",
									alignItems: "center",
									px: 1.75,
									py: 0.75,
									borderRadius: 999,
									bgcolor: isCurrent ? "#ede7ff" : isDone ? "#f5f7fb" : "transparent",
									border: isCurrent ? "1px solid #a180ff" : "1px solid transparent",
									boxShadow: isCurrent ? 1 : "none",
									whiteSpace: "nowrap",
								}}
							>
								<CheckCircleOutlineIcon
									sx={{
										fontSize: 18,
										mr: 1,
										color: isCurrent ? "#6b4bff" : "#22a06b",
									}}
								/>
								<Typography variant="body2" sx={{ fontWeight: isCurrent ? 600 : 500 }}>
									{step.number}. {step.label}
								</Typography>
							</Box>
						);
					})}
				</Stack>
			</DialogTitle>

			{/* BODY */}
			<DialogContent
				dividers
				sx={{
					px: 3,
					pt: 3,
					pb: 6,
					position: "relative",
					bgcolor: "#f6f7fb",
				}}
			>
				<Paper
					elevation={0}
					sx={{
						p: 3,
						bgcolor: theme.palette.background.paper,
						borderRadius: 2.5,
					}}
				>
					{/* Conversation list */}
					<ChatBubble author="Bellagent" variant="bot">
						<Typography variant="body2" gutterBottom>
							We&apos;re almost done — let&apos;s review your setup before we go live.
						</Typography>

						<Typography variant="body2" gutterBottom sx={{ mt: 1 }}>
							Here&apos;s a quick summary of your qualification flow:
						</Typography>

						<Typography
							variant="body2"
							component="div"
							sx={{
								fontWeight: 600,
								mt: 1,
								mb: 1.5,
								whiteSpace: "pre-line",
							}}
						>
							{`What’s your role at your organization?
How many people are on your team?
Do you have a budget set aside for this project?`}
						</Typography>

						<Typography variant="body2">
							These questions will always be asked in this exact order to ensure accuracy and consistency.
						</Typography>
					</ChatBubble>

					<ChatBubble author="Bellagent" variant="bot">
						<Typography variant="body2" gutterBottom>
							Every lead your agent interacts with will be scored automatically based on their responses.
						</Typography>

						<Typography variant="body2" sx={{ fontWeight: 600, mt: 1, mb: 1 }}>
							Leads scoring above your threshold (for example, 70%) will be tagged as Qualified.
						</Typography>

						<Typography variant="body2">
							That score, along with each lead&apos;s responses, note summary, and conversation log, will
							be securely stored in Bellagent — and can also be sent directly to your connected database
							or customer platform.
						</Typography>
					</ChatBubble>

					<ChatBubble author="Bellagent" variant="bot">
						<Typography variant="body2" gutterBottom>
							To keep your system clean, you can choose how you want to handle data storage:
						</Typography>

						<Box component="ul" sx={{ pl: 3, mt: 1, mb: 1.5 }}>
							<li>
								<Typography variant="body2">
									<strong>Store All Leads</strong> — Keep a record of every interaction for full
									traceability.
								</Typography>
							</li>
							<li>
								<Typography variant="body2">
									<strong>Store Qualified Leads Only</strong> — Log just high-quality leads to reduce
									noise and clutter.
								</Typography>
							</li>
						</Box>

						<Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
							Which would you like to select?
						</Typography>
					</ChatBubble>

					<ChatBubble author="You" variant="user">
						<Typography variant="body2">Let&apos;s store only qualified leads.</Typography>
					</ChatBubble>

					<ChatBubble author="Bellagent" variant="bot">
						<Typography variant="body2" gutterBottom>
							Excellent choice — that&apos;ll help your data stay clean and focused.
						</Typography>
						<Typography variant="body2">
							Only qualified leads and their summaries will be logged and synced automatically.
						</Typography>
					</ChatBubble>

					<Divider sx={{ my: 3 }} />

					<Box sx={{ textAlign: "center", mb: 1 }}>
						<Typography variant="body2" sx={{ mb: 2 }}>
							Setup complete!
						</Typography>

						<Button
							fullWidth
							variant="contained"
							onClick={handleSaveAndComplete}
							sx={{
								textTransform: "none",
								fontWeight: 600,
								borderRadius: 999,
								py: 1.25,
								bgcolor: "#6b4bff",
								"&:hover": {
									bgcolor: "#5b3dd9",
								},
							}}
						>
							Save and complete step
						</Button>
					</Box>
				</Paper>

				{/* Floating preview toolbar */}
				<Box
					sx={{
						position: "sticky",
						bottom: 24,
						display: "flex",
						justifyContent: "center",
						mt: 4,
					}}
				>
					<Paper
						elevation={6}
						sx={{
							display: "flex",
							alignItems: "center",
							px: 1.5,
							py: 1,
							borderRadius: 999,
							bgcolor: "#15151a",
							gap: 1,
						}}
					>
						<Button
							size="small"
							variant="text"
							sx={{
								minWidth: 0,
								color: "#ffffff",
								px: 1,
							}}
						>
							<ArrowBackIosNewIcon sx={{ fontSize: 18 }} />
						</Button>

						<Button
							size="small"
							variant="text"
							sx={{
								minWidth: 0,
								color: "#ffffff",
								px: 1,
							}}
						>
							<PanToolAltOutlinedIcon sx={{ fontSize: 18 }} />
						</Button>

						<Button
							variant="contained"
							sx={{
								mx: 0.5,
								borderRadius: 999,
								textTransform: "none",
								fontWeight: 600,
								bgcolor: "#1e8fff",
								"&:hover": { bgcolor: "#1676d3" },
							}}
						>
							Start editing
						</Button>

						<Button
							size="small"
							variant="text"
							sx={{
								minWidth: 0,
								color: "#ffffff",
								px: 1,
							}}
						>
							<CodeOutlinedIcon sx={{ fontSize: 18 }} />
						</Button>
					</Paper>
				</Box>
			</DialogContent>

			{/* FOOTER */}
			<DialogActions
				sx={{
					px: 3,
					py: 2,
					borderTop: `1px solid ${theme.palette.divider}`,
					bgcolor: theme.palette.background.paper,
				}}
			>
				<Button onClick={handleSaveForLater} sx={{ textTransform: "none", mr: "auto" }}>
					Save for later
				</Button>

				<Button
					variant="contained"
					onClick={handleNextStep}
					sx={{
						textTransform: "none",
						borderRadius: 999,
						bgcolor: "#6b4bff",
						"&:hover": { bgcolor: "#5b3dd9" },
					}}
				>
					Next step
				</Button>
			</DialogActions>
		</Dialog>
	);
};
