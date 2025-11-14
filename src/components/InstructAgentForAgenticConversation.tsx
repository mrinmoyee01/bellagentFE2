import { useConversationFlowMutation } from "@/store/api/aiApisViaBackend";
import { type FC, useState } from "react";
import {
	Avatar,
	Box,
	Button,
	Dialog,
	DialogContent,
	Divider,
	IconButton,
	Paper,
	Stack,
	Step,
	StepLabel,
	Stepper,
	TextField,
	Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import SaveIcon from "@mui/icons-material/Save";
import { useParams } from "react-router-dom";

/**
 * InstructAgentForAgenticConversation
 *
 * A modal that mimics the "Instruct Agent for Agentic Conversations" UI.
 * - Uses MUI components and sx styling.
 * - TypeScript types for messages and props.
 */

/* Types */
type Sender = "assistant" | "user";
type Message = {
	id: string;
	sender: Sender;
	text: string;
	time?: string;
};

interface AgentSetupModalProps {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
}

/* Sample steps */
const steps = ["Understand", "Qualifiers", "Questions", "Output", "Finalize"];

const sampleMessages: Message[] = [
	{
		id: Date.now().toString(),
		sender: "assistant",
		text: "Hey — Sounds like you're not sure which setup fits best — that's totally fine. I can help figure that out with a few quick questions.\n\nTo start, what kind of conversations do you want your agent to handle?\n\n• Strict, rule-based ones (where every step follows a set process)\n• Open, natural ones (where the AI adapts to context)\n• Not sure yet — I'd like your recommendation",
		time: "Friday X:XXpm",
	},
];

const InstructAgentForAgenticConversation: FC<AgentSetupModalProps> = ({ open, onClose, onNext }) => {
	const { id } = useParams<{ id: string }>();
	const [messages, setMessages] = useState<Message[]>(sampleMessages);
	const [input, setInput] = useState("");
	const [chatEnd, setChatEnd] = useState(false);
	const [, setTyping] = useState(false);

	const [conversationFlow] = useConversationFlowMutation();

	// UI messages -> API payload turns
	const buildPayload = (allMsgs: Message[]) => {
		type Turn = { system_msg?: string; user_msg?: string };

		const turns: Turn[] = [];
		let currentTurn: Turn | undefined;

		allMsgs.forEach((msg) => {
			if (msg.sender === "assistant") {
				if (currentTurn && (currentTurn.system_msg || currentTurn.user_msg)) {
					turns.push(currentTurn);
				}
				currentTurn = { system_msg: msg.text };
			} else {
				if (!currentTurn) {
					currentTurn = {};
				}

				if (currentTurn.user_msg) {
					turns.push(currentTurn);
					currentTurn = { user_msg: msg.text };
				} else {
					currentTurn.user_msg = msg.text;
				}
			}
		});

		if (currentTurn && (currentTurn.system_msg || currentTurn.user_msg)) {
			turns.push(currentTurn);
		}

		return {
			agent_id: id!,
			flow_nodes_catalog: "inbound_lead_qualifier_ai_instruction",
			converstation: turns,
		};
	};

	const handleSend = async () => {
		const userText = input.trim();
		if (!userText) return;

		const userMsg: Message = {
			id: `${Date.now()}`,
			sender: "user",
			text: userText,
			time: "Now",
		};
		const nextMsgs = [...messages, userMsg];
		setMessages(nextMsgs);
		setInput("");
		setTyping(true);

		try {
			const payload = buildPayload(nextMsgs);
			const res = await conversationFlow(payload).unwrap();

			const botMsg: Message = {
				id: `${Date.now() + 1}`,
				sender: "assistant",
				text: res.data.msg || "Sorry — I couldn't complete that right now. Please try again.",
				time: "Now",
			};
			setMessages((prev) => [...prev, botMsg]);

			if (typeof res.data.continue_chat !== "undefined") {
				setChatEnd(res.data.continue_chat === 0);
			}
		} catch (e) {
			const errMsg: Message = {
				id: `${Date.now() + 2}`,
				sender: "assistant",
				text: "Something went wrong. Please try again.",
				time: "Now",
			};
			setMessages((prev) => [...prev, errMsg]);
		} finally {
			setTyping(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="md" aria-labelledby="agent-setup-title">
			<Box sx={{ display: "flex", alignItems: "center", px: 3, py: 2 }}>
				<Box sx={{ flex: 1 }}>
					<Typography id="agent-setup-title" variant="h6">
						Instruct Agent for Agentic Conversations
					</Typography>
					<Typography variant="body2" color="text.secondary">
						Steps 2/6
					</Typography>
				</Box>
				<IconButton aria-label="close" onClick={onClose}>
					<CloseIcon />
				</IconButton>
			</Box>

			<Divider />

			<DialogContent sx={{ pt: 2, pb: 1 }}>
				{/* Step pills / stepper */}
				<Box sx={{ mb: 2 }}>
					<Stepper activeStep={0} alternativeLabel>
						{steps.map((label) => (
							<Step key={label}>
								<StepLabel>
									<Typography variant="caption">{label}</Typography>
								</StepLabel>
							</Step>
						))}
					</Stepper>
				</Box>

				<Paper
					elevation={0}
					sx={{
						border: "1px solid",
						borderColor: "divider",
						borderRadius: 2,
						p: 3,
						height: { xs: "60vh", md: "58vh" },
						display: "flex",
						flexDirection: "column",
					}}
				>
					{/* Chat area */}
					<Box
						sx={{
							overflowY: "auto",
							flex: 1,
							pr: 1,
							mb: 2,
						}}
						id="chat-scroll"
					>
						<Stack spacing={2}>
							{messages.map((msg) => {
								const isAssistant = msg.sender === "assistant";
								return (
									<Box
										key={msg.id}
										sx={{
											display: "flex",
											gap: 2,
											alignItems: "flex-start",
											flexDirection: isAssistant ? "row" : "row-reverse",
										}}
									>
										{/* Avatar */}
										<Avatar sx={{ width: 36, height: 36 }}>{isAssistant ? "B" : "Y"}</Avatar>

										{/* Bubble */}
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
														? "rgba(99, 102, 241, 0.08)" // soft purple
														: "background.paper",
													border: isAssistant === false ? "1px solid" : "none",
													borderColor: "divider",
												}}
											>
												<Typography variant="body2">{msg.text}</Typography>
											</Paper>

											<Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
												{msg.time}
											</Typography>
										</Box>
									</Box>
								);
							})}
						</Stack>
					</Box>

					{/* Input area */}
					<Box
						component="form"
						onSubmit={(e) => {
							e.preventDefault();
							handleSend();
						}}
					>
						<Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
							<TextField
								placeholder="Send a message"
								value={input}
								onChange={(e) => setInput(e.target.value)}
								fullWidth
								size="small"
								variant="outlined"
								inputProps={{ "aria-label": "Message input" }}
							/>
							<Button
								variant="contained"
								endIcon={<SendIcon />}
								onClick={handleSend}
								type="submit"
								disabled={chatEnd}
								sx={{ whiteSpace: "nowrap" }}
							>
								Send
							</Button>
						</Stack>
					</Box>
				</Paper>

				{/* Footer actions */}
				<Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end", gap: 2 }}>
					<Button startIcon={<SaveIcon />} variant="outlined">
						Save for later
					</Button>
					<Button onClick={() => onNext()} type="button" disabled={!chatEnd} variant="contained">
						Next step
					</Button>
				</Box>
			</DialogContent>
		</Dialog>
	);
};

export default InstructAgentForAgenticConversation;
