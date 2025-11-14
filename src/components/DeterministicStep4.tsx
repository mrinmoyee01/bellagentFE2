import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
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
	TextField,
	Typography,
	IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import SaveIcon from "@mui/icons-material/Save";
import { toast } from "react-toastify";
import { useOutputFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

type OutputStepProps = {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	onSaveForLater?: () => void;
};

type Message = { id: string; from: "assistant" | "user"; text: string; time?: string };

const initialBot: Message[] = [
	{
		id: "o0",
		from: "assistant",
		text:
			"Finally, let’s define your **Output**.\n" +
			"After a lead is qualified, what should the agent produce?\n\n" +
			"Examples:\n• A structured summary note (who, what, qualification scores)\n" +
			"• Next steps / sharing meeting link\n• CRM field updates\n• Escalation message draft\n\n" +
			"Tell me one expected output to start.",
		time: "Now",
	},
];

export const DeterministicStep4: React.FC<OutputStepProps> = ({ open, onClose, onNext, onSaveForLater }) => {
	const { id } = useParams<{ id: string }>();
	const [messages, setMessages] = useState<Message[]>(initialBot);
	const [input, setInput] = useState("");
	const [sending, setSending] = useState(false);
	const [chatEnd, setChatEnd] = useState(false);

	const [outputFlow] = useOutputFlowMutation();

	useEffect(() => {
		if (!open) {
			setMessages(initialBot);
			setInput("");
			setSending(false);
			setChatEnd(false);
		}
	}, [open]);

	// Convert UI messages -> API `converstation` turns (same as Step-2/LeadSetup)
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
			converstation: turns,
		};
	};

	const handleSend = async () => {
		const userText = input.trim();
		if (!userText || sending) return;
		if (!id) {
			toast.error("Agent id missing in URL");
			return;
		}

		const userMsg: Message = { id: `${Date.now()}`, from: "user", text: userText, time: "Now" };
		const nextMsgs = [...messages, userMsg];
		setMessages(nextMsgs);
		setInput("");
		setSending(true);
		try {
			const payload = buildPayload(nextMsgs);
			// POST /api/ai-api/output-flow
			const res = await outputFlow(payload).unwrap();
			const botText: string =
				res?.data?.msg ?? "Thanks — noted. Share any other output formatting/rules, or confirm to proceed.";
			setMessages((prev) => [
				...prev,
				{ id: `${Date.now()}-bot`, from: "assistant", text: botText, time: "Now" },
			]);
			const shouldStop = (res?.data?.chat_end ?? res?.data?.continue_chat) === 1;
			if (shouldStop) setChatEnd(true);
		} catch (err: any) {
			toast.error(err?.message ?? "Failed to send message");
		} finally {
			setSending(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
			<DialogTitle
				sx={{ fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "space-between" }}
			>
				Output
				<IconButton onClick={onClose} size="small">
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<DialogContent>
				<Stack spacing={2}>
					{/* Chat area */}
					<Paper variant="outlined" sx={{ p: 2 }}>
						<Stack spacing={1.5}>
							{messages.map((m) => (
								<Stack key={m.id} direction="row" spacing={1.5} alignItems="flex-start">
									{m.from === "assistant" && (
										<Avatar sx={{ width: 32, height: 32, bgcolor: "#eef0ff", fontSize: 14 }}>
											B
										</Avatar>
									)}
									<Box
										sx={{
											whiteSpace: "pre-wrap",
											bgcolor: m.from === "assistant" ? "grey.100" : "primary.main",
											color: m.from === "assistant" ? "text.primary" : "primary.contrastText",
											px: 2,
											py: 1,
											borderRadius: 2,
											maxWidth: "80%",
										}}
									>
										{m.text}
									</Box>
								</Stack>
							))}
						</Stack>
					</Paper>

					{!chatEnd ? (
						<Stack direction="row" spacing={1} alignItems="center">
							<TextField
								fullWidth
								placeholder="Describe the output you want…"
								value={input}
								onChange={(e) => setInput(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter" && !e.shiftKey) {
										e.preventDefault();
										handleSend();
									}
								}}
								disabled={sending}
							/>
							<Button
								variant="contained"
								startIcon={<SendIcon />}
								onClick={handleSend}
								disabled={sending}
							>
								Send
							</Button>
						</Stack>
					) : (
						<>
							<Divider />
							<Stack direction="row" justifyContent="space-between" alignItems="center">
								<Typography color="success.main">Looks good. You can save & continue.</Typography>
								<Button variant="contained" startIcon={<SaveIcon />} onClick={onNext}>
									Save & Next
								</Button>
							</Stack>
						</>
					)}
				</Stack>
			</DialogContent>
			<DialogActions sx={{ px: 3, py: 2 }}>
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
