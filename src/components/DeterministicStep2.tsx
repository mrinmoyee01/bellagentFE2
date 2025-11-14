import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
	Avatar,
	Box,
	Button,
	Dialog,
	DialogTitle,
	DialogContent,
	Divider,
	Paper,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import { toast } from "react-toastify";
import { useQualifiersFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

type Message = {
	id: string;
	from: "assistant" | "user";
	text: string;
	time?: string;
};

const initialBot: Message[] = [
	{
		id: "q0",
		from: "assistant",
		text:
			"Great — now let’s define your **lead qualifiers**.\n" +
			"Which criteria should the agent verify before marking a lead as qualified?\n\n" +
			"Examples:\n• Budget range\n• Decision-maker role\n• Company size / region\n• Timeline / urgency\n\n" +
			"Tell me one to start.",
		time: "Now",
	},
];

export function DeterministicStep2({
	open,
	onClose,
	onNextStep,
}: {
	open: boolean;
	onClose: () => void;
	onNextStep: () => void;
}) {
	const { id } = useParams<{ id: string }>();
	const [messages, setMessages] = useState<Message[]>(initialBot);
	const [input, setInput] = useState("");
	const [sending, setSending] = useState(false);
	const [chatEnd, setChatEnd] = useState(false);

	const [qualifiersFlow] = useQualifiersFlowMutation();

	useEffect(() => {
		if (!open) {
			// reset state whenever dialog is closed
			setMessages(initialBot);
			setInput("");
			setSending(false);
			setChatEnd(false);
		}
	}, [open]);

	// Map UI messages -> API payload `converstation` turns
	const buildPayload = (allMsgs: Message[]) => {
		const turns: ConversationFlowTurn[] = [];
		let current: ConversationFlowTurn | undefined;

		allMsgs.forEach((m) => {
			if (m.from === "assistant") {
				if (current && (current.system_msg || current.user_msg)) turns.push(current);
				current = { system_msg: m.text };
			} else {
				if (!current) current = {};
				if (current.user_msg) {
					turns.push(current);
					current = { user_msg: m.text };
				} else {
					current.user_msg = m.text;
				}
			}
		});

		if (current && (current.system_msg || current.user_msg)) turns.push(current);

		return {
			agent_id: id!,
			flow_nodes_catalog: "inbound_lead_qualifier_ai_instruction",
			converstation: turns,
		};
	};

	const handleSend = async () => {
		const userText = input.trim();
		if (!userText || sending) return;
		const userMsg: Message = { id: `${Date.now()}`, from: "user", text: userText, time: "Now" };

		const next = [...messages, userMsg];
		setMessages(next);
		setInput("");
		setSending(true);

		try {
			const payload = buildPayload(next);
			const res = await qualifiersFlow(payload).unwrap(); // ApiResponse<ConversationFlowResponse>

			const botText = res?.data?.msg || "Sorry — I couldn't complete that right now. Please try again.";
			const botMsg: Message = { id: `${Date.now() + 1}`, from: "assistant", text: botText, time: "Now" };
			setMessages((prev) => [...prev, botMsg]);

			// continue_chat: 1 means the model decided to stop and proceed
			if (res?.data?.continue_chat === 1) setChatEnd(true);
		} catch (e: any) {
			toast.error(e?.message || "Failed to talk to AI.");
		} finally {
			setSending(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
			<DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1 }}>
				<Typography variant="h6">Qualifiers — Deterministic Step 2</Typography>
				<Button onClick={onClose} size="small" startIcon={<CloseIcon />}>
					Close
				</Button>
			</DialogTitle>
			<DialogContent dividers>
				<Stack spacing={2}>
					<Paper variant="outlined" sx={{ p: 2, maxHeight: 420, overflowY: "auto" }}>
						<Stack spacing={2}>
							{messages.map((m) => (
								<Stack
									key={m.id}
									direction="row"
									spacing={2}
									alignItems="flex-start"
									sx={{ justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}
								>
									{m.from === "assistant" && <Avatar sx={{ width: 28, height: 28 }}>A</Avatar>}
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
								placeholder="Type your qualifier or reply…"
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
								<Button variant="contained" startIcon={<SaveIcon />} onClick={onNextStep}>
									Save & Next
								</Button>
							</Stack>
						</>
					)}
				</Stack>
			</DialogContent>
		</Dialog>
	);
}

export default DeterministicStep2;
