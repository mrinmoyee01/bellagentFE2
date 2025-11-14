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
	TextField,
	IconButton,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import SendIcon from "@mui/icons-material/Send";
import SaveIcon from "@mui/icons-material/Save";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useFinalizeFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

type Message = { id: string; from: "assistant" | "user"; text: string; time?: string };

const initialBot: Message[] = [
	{
		id: "f0",
		from: "assistant",
		text:
			"Final step — let’s **Finalize** the flow.\n" +
			"Confirm any last rules, exceptions, or handoff criteria. When you’re done, say “done”.",
		time: "Now",
	},
];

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
}) => {
	const theme = useTheme();

	const { id } = useParams<{ id: string }>();
	const [finalizeFlow] = useFinalizeFlowMutation();

	const [messages, setMessages] = React.useState<Message[]>(initialBot);
	const [input, setInput] = React.useState("");
	const [sending, setSending] = React.useState(false);
	const [chatEnd, setChatEnd] = React.useState(false);

	React.useEffect(() => {
		if (!open) {
			setMessages(initialBot);
			setInput("");
			setSending(false);
			setChatEnd(false);
		}
	}, [open]);

	// Convert UI messages -> API `converstation` array (same builder as Step-2/4)
	const buildPayload = (all: Message[]) => {
		const turns: ConversationFlowTurn[] = [];
		let cur: ConversationFlowTurn | undefined;
		all.forEach((m) => {
			if (m.from === "assistant") {
				if (cur && (cur.system_msg || cur.user_msg)) turns.push(cur);
				cur = { system_msg: m.text };
			} else {
				if (!cur) cur = {};
				if (cur.user_msg) {
					turns.push(cur);
					cur = { user_msg: m.text };
				} else {
					cur.user_msg = m.text;
				}
			}
		});
		if (cur && (cur.system_msg || cur.user_msg)) turns.push(cur);
		return {
			agent_id: id!,
			flow_nodes_catalog: "inbound_lead_qualifier_ai_instruction",
			converstation: turns, // NOTE: server expects this exact (misspelled) key
		};
	};

	const handleSend = async () => {
		const text = input.trim();
		if (!text || sending) return;
		try {
			setSending(true);
			const userMsg: Message = { id: crypto.randomUUID(), from: "user", text };
			const next = [...messages, userMsg];
			setMessages(next);
			setInput("");

			const payload = buildPayload(next);
			const res = await finalizeFlow(payload).unwrap();

			// server may return: data.message / data.response / data.reply
			const replyText =
				res?.data?.message ?? res?.data?.response ?? res?.data?.reply ?? res?.message ?? "Okay, noted.";

			const botMsg: Message = { id: crypto.randomUUID(), from: "assistant", text: String(replyText) };
			setMessages((cur) => [...cur, botMsg]);

			const shouldStop = !!(res?.data?.chat_end || res?.data?.endOfStep);
			if (shouldStop) setChatEnd(true);
		} catch (e: any) {
			console.error(e);
			toast.error(e?.data?.message || "Failed to send. Please try again.");
		} finally {
			setSending(false);
		}
	};

	const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	const handleNext = () => {
		onNextStep?.();
	};

	const handleSaveLater = () => {
		onSaveForLater?.();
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
					{messages.map((m) => (
						<ChatBubble
							key={m.id}
							author={m.from === "assistant" ? "Bellagent" : "You"}
							variant={m.from === "assistant" ? "bot" : "user"}
						>
							<Typography variant="body2" whiteSpace="pre-wrap">
								{m.text}
							</Typography>
						</ChatBubble>
					))}

					{chatEnd && (
						<>
							<Divider sx={{ my: 3 }} />
							<Stack alignItems="center" spacing={1}>
								<CheckCircleOutlineIcon color="success" />
								<Typography variant="body2">Setup complete! You can save & continue.</Typography>
								<Button
									variant="contained"
									startIcon={<SaveIcon />}
									onClick={handleNext}
									sx={{ textTransform: "none" }}
								>
									Save & Next
								</Button>
							</Stack>
						</>
					)}
				</Paper>

				{/* INPUT */}
				{!chatEnd && (
					<Stack direction="row" spacing={1} sx={{ mt: 2 }}>
						<TextField
							fullWidth
							placeholder="Type your finalization instruction..."
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onKeyDown={handleKeyDown}
							disabled={sending}
							size="small"
						/>
						<IconButton
							color="primary"
							onClick={handleSend}
							disabled={sending || !input.trim()}
							aria-label="Send"
						>
							<SendIcon />
						</IconButton>
					</Stack>
				)}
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
				<Button onClick={handleSaveLater} sx={{ textTransform: "none", mr: "auto" }}>
					Save for later
				</Button>

				<Button
					variant="contained"
					onClick={handleNext}
					disabled={!chatEnd}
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
