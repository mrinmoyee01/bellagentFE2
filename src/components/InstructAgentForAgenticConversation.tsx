import { type FC, useEffect, useState } from "react";
import { Avatar, Dialog, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useParams } from "react-router-dom";

import { useConversationFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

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
	initialConversation: ConversationFlowTurn[];
}

const sampleMessages: Message[] = [
	{
		id: Date.now().toString(),
		sender: "assistant",
		text: "Hey — Sounds like you're not sure which setup fits best — that's totally fine. I can help figure that out with a few quick questions.\n\nTo start, what kind of conversations do you want your agent to handle?\n\n• Strict, rule-based ones (where every step follows a set process)\n• Open, natural ones (where the AI adapts to context)\n• Not sure yet — I'd like your recommendation",
		time: "Friday X:XXpm",
	},
];

const InstructAgentForAgenticConversation: FC<AgentSetupModalProps> = ({
	open,
	onClose,
	onNext,
	initialConversation = [],
}) => {
	const { id } = useParams<{ id: string }>();
	const [messages, setMessages] = useState<Message[]>(sampleMessages);
	const [input, setInput] = useState("");
	const [chatEnd, setChatEnd] = useState(false);
	const [, setTyping] = useState(false);

	const [conversationFlow, { isLoading }] = useConversationFlowMutation();

	const turnsToMessages = (turns: ConversationFlowTurn[]): Message[] => {
		const acc: Message[] = [];
		turns.forEach((t, i) => {
			if (t.system_msg) {
				acc.push({
					id: `t${i}-a`,
					sender: "assistant",
					text: t.system_msg,
					time: "Now",
				});
			}
			if (t.user_msg) {
				acc.push({
					id: `t${i}-u`,
					sender: "user",
					text: t.user_msg,
					time: "Now",
				});
			}
		});
		return acc.length ? acc : sampleMessages.slice();
	};

	useEffect(() => {
		if (!open) return;
		setMessages(turnsToMessages(initialConversation));
		setChatEnd(false);
		setInput("");
	}, [open, initialConversation]);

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

			if (res?.data?.chat_end) setChatEnd(true);
		} catch (e) {
			console.log(e);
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
		<Dialog
			open={open}
			onClose={onClose}
			// fullWidth
			// maxWidth="md"
			aria-labelledby="agent-setup-title"
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2">
				Instruct Agent for Agentic Conversations <span className="step-text">Steps 2/6</span>
			</DialogTitle>
			<DialogContent>
				{/* Step pills / stepper */}
				{/* <Box sx={{ mb: 2 }}>
					<Stepper activeStep={0} alternativeLabel>
						{steps.map((label) => (
							<Step key={label}>
								<StepLabel>
									<Typography variant="caption">{label}</Typography>
								</StepLabel>
							</Step>
						))}
					</Stepper>
				</Box> */}
				<span>Follow the steps below to configure your agent</span>
				<div className="agentCreate-steps mt-4 !mb-0">
					{["1. Understand", "2. Qualifiers", "3. Questions", "4. Review", "5. Finalize"].map(
						(step, index) => (
							<div key={index} className="step-btnset">
								<span className={`step-btn ${index === 0 ? "active" : ""}`}>
									{index < 0 && (
										<img src="/images/icons/check-circle.svg" alt="" className="step-check" />
									)}
									{step}
								</span>
								{index < 4 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
							</div>
						)
					)}
				</div>

				<div className="n-border-box">
					{/* Chat area */}
					<div
						// sx={{
						// 	overflowY: "auto",
						// 	flex: 1,
						// 	pr: 1,
						// 	mb: 2,
						// }}
						className="flex flex-col w-full gap-6"
						id="chat-scroll"
					>
						{/* <Stack spacing={2}> */}
						{messages.map((msg) => {
							const isAssistant = msg.sender === "assistant";
							return (
								<div
									key={msg.id}
									// sx={{
									// 	display: "flex",
									// 	gap: 2,
									// 	alignItems: "flex-start",
									// 	flexDirection: isAssistant ? "row" : "row-reverse",
									// }}
									className={`flex w-full relative min-h-10 ${isAssistant ? "justify-start pl-14" : "justify-end"}`}
								>
									{/* Avatar */}
									{isAssistant && (
										<Avatar
											src="/images/bellagent-logo-icon2.svg"
											sx={{ width: 40, height: 40 }}
											className={`!absolute top-0 !object-contain !object-center border border-gray-300 ${isAssistant ? "left-0" : ""}`}
										>
											{isAssistant ? "B" : "Y"}
										</Avatar>
									)}

									<div className="inline-flex flex-col gap-2 w-[622px] max-w-full">
										<div className="flex flex-wrap items-center justify-between gap-3">
											<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
												{isAssistant ? "Bellagent" : "You"}
											</span>
											<span className="text-gray-600 dark:text-gray-300 text-[12px] leading-[16px]">
												{msg.time}
											</span>
										</div>
										<div
											className={`text-gray-900 dark:text-white text-[16px] leading-[24px]  border border-gray-200 px-4 py-3 rounded-[8px] text-left ${isAssistant ? "bg-[var(--brand-100)] whitespace-pre-wrap wrap-break-word" : ""}`}
										>
											{msg.text}
										</div>
									</div>
								</div>
							);
						})}
						{/* </Stack> */}
					</div>

					{/* Input area */}
					<form
						// component="form"
						onSubmit={(e) => {
							e.preventDefault();
							handleSend();
						}}
						className="w-full relative mt-8"
					>
						{/* <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center"> */}
						<TextField
							placeholder="Send a message"
							value={input}
							onChange={(e) => setInput(e.target.value)}
							fullWidth
							multiline
							minRows={3}
							size="small"
							variant="outlined"
							inputProps={{ "aria-label": "Message input" }}
							className="[&>.MuiInputBase-root]:!pb-13.5"
						/>
						<button
							// variant="contained"
							// endIcon={<SendIcon />}
							onClick={handleSend}
							type="submit"
							disabled={chatEnd || isLoading}
							// sx={{ whiteSpace: "nowrap" }}
							className="site-btn absolute bottom-2 right-2"
						>
							Send
						</button>
						{/* </Stack> */}
					</form>
				</div>

				{/* Footer actions */}
				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2">
						Save for later
					</button>
					<button disabled={!chatEnd} type="button" className="site-btn" onClick={() => onNext()}>
						Next step
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default InstructAgentForAgenticConversation;
