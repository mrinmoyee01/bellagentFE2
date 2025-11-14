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
import { useUnderstandFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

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
];

export default function LeadSetupModal({
	open,
	onClose,
	onNext,
	initialStep = 0,
}: {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	initialStep?: number;
}) {
	const { id } = useParams<{ id: string }>();
	const [messages, setMessages] = useState<Message[]>(mockMessages);
	const [input, setInput] = useState("");
	const [sending, setSending] = useState(false);

	const [understandFlow] = useUnderstandFlowMutation();

	const [activeStep, setActiveStep] = useState<number>(initialStep);
	const [chatEnd, setChatEnd] = useState(false);

	useEffect(() => {
		setActiveStep(initialStep);
	}, [initialStep, open]);

	// UI messages -> API payload "converstation" turns
	const buildPayload = (allMsgs: Message[]) => {
		const turns: ConversationFlowTurn[] = [];
		let current: ConversationFlowTurn | undefined;

		allMsgs.forEach((m) => {
			if (m.from === "assistant") {
				if (current && (current.system_msg || current.user_msg)) {
					turns.push(current);
				}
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

		if (current && (current.system_msg || current.user_msg)) {
			turns.push(current);
		}

		return {
			agent_id: id!,
			flow_nodes_catalog: "inbound_lead_qualifier_ai_instruction",
			converstation: turns,
		};
	};

	const handleSend = async () => {
		const text = input.trim();
		if (!text) return;
		if (!id) {
			toast.error("Agent id missing in URL");
			return;
		}

		const userMsg: Message = { id: `${Date.now()}`, from: "user", text };
		const nextMsgs = [...messages, userMsg];
		setMessages(nextMsgs);
		setInput("");
		setSending(true);
		try {
			const payload = buildPayload(nextMsgs); // same shape used by conversationFlow
			const res = await understandFlow(payload).unwrap();
			const reply = res?.data?.msg ?? "";
			const shouldStop = (res?.data?.continue_chat ?? 0) === 1;
			if (reply) {
				setMessages((prev) => [...prev, { id: `${Date.now() + 1}`, from: "assistant", text: reply }]);
			}
			setChatEnd(shouldStop);
		} catch (err: any) {
			toast.error(err?.message ?? "Failed to send message");
		} finally {
			setSending(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
			<DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				Lead setup — Understand flow
				<Button onClick={onClose} size="small" startIcon={<CloseIcon />}>
					Close
				</Button>
			</DialogTitle>
			<DialogContent dividers sx={{ bgcolor: "background.default" }}>
				<Paper variant="outlined" sx={{ p: 2 }}>
					{/* messages */}
					<Box sx={{ maxHeight: 440, overflow: "auto", pr: 1, mb: 2 }}>
						<Stack spacing={2}>
							{messages.map((msg) => {
								const isAssistant = msg.from === "assistant";
								return (
									<Box
										key={msg.id}
										sx={{
											display: "flex",
											gap: 1.5,
											flexDirection: isAssistant ? "row" : "row-reverse",
										}}
									>
										<Avatar sx={{ width: 36, height: 36 }}>{isAssistant ? "B" : "Y"}</Avatar>
										<Box
											sx={{
												maxWidth: "78%",
												display: "flex",
												flexDirection: "column",
												alignItems: isAssistant ? "flex-start" : "flex-end",
											}}
										>
											<Paper
												elevation={0}
												sx={{
													px: 2,
													py: 1.5,
													whiteSpace: "pre-wrap",
													borderRadius: 2,
													backgroundColor: isAssistant
														? "rgba(99, 102, 241, 0.08)"
														: "background.paper",
													border: isAssistant ? "none" : "1px solid",
													borderColor: "divider",
												}}
											>
												<Typography variant="body2">{msg.text}</Typography>
											</Paper>
										</Box>
									</Box>
								);
							})}
						</Stack>
					</Box>

					<Divider sx={{ mb: 2 }} />

					{/* input */}
					<Box
						component="form"
						onSubmit={(e) => {
							e.preventDefault();
							if (!sending) handleSend();
						}}
					>
						<Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
							<TextField
								placeholder="Send a message"
								value={input}
								onChange={(e) => setInput(e.target.value)}
								fullWidth
								size="small"
							/>
							<Button
								variant="contained"
								endIcon={<SendIcon />}
								type="submit"
								disabled={sending || chatEnd}
								sx={{ whiteSpace: "nowrap" }}
							>
								{sending ? "Sending…" : "Send"}
							</Button>
						</Stack>
					</Box>
				</Paper>

				{/* footer */}
				<Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end", gap: 2 }}>
					<Button startIcon={<SaveIcon />} variant="outlined">
						Save for later
					</Button>
					<Button onClick={onNext} type="button" disabled={!chatEnd} variant="contained">
						Next step
					</Button>
				</Box>
			</DialogContent>
		</Dialog>
	);
}
