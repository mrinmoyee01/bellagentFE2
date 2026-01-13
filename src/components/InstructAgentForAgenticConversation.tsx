import { type FC, useEffect, useRef, useState } from "react";
import { Avatar, Dialog, DialogContent, DialogTitle, IconButton, MenuItem, TextField } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import WorkflowStepper from "./WorkflowStepper";

import { useConversationFlowMutation } from "@/store/api/aiApisViaBackend";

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
};

interface AgentSetupModalProps {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	previousConversation?: {
		chat_end: number;
		converstation: (
			| {
					user_msg: string;
					system_msg: string;
			  }
			| {
					system_msg: string;
					user_msg?: undefined;
			  }
		)[];
	};
	stepLabels?: string[];
	currentStepIndex?: number;
}

const sampleMessages: Message[] = [
	{
		id: Date.now().toString(),
		sender: "assistant",
		text: `Hi — I’ll help you set up an inbound lead qualifier that follows your rules while adapting naturally to real conversations.

To get started, choose how much judgment and flexibility your agent should apply when answering questions and engaging inbound leads.

**We recommend setting this to High for most teams. This controls how adaptive your agent is, not whether it follows your rules, and you can change it at any time.**

**Set as High** - The agent can take assertive actions to maximize conversations of highly qualified leads..

**Set as Medium**  - The agent balances performance with situational judgment, taking a conservative approach when needed to remain compliant.

**Set as Low** - The agent prioritizes compliance and consistency at all times to meet regulatory standards during lead engagement.

**Please select one of the options below to continue.**`,
	},
];

const InstructAgentForAgenticConversation: FC<AgentSetupModalProps> = ({
	open,
	onClose,
	onNext,
	previousConversation,
	stepLabels = ["1. Instruct", "2. Industry", "3. Customer", "4. Qualifications", "5. Knowledge"],
	currentStepIndex = 0,
}) => {
	const { id } = useParams<{ id: string }>();
	const [messages, setMessages] = useState<Message[]>(sampleMessages);
	const [input, setInput] = useState("");
	const [errorText, setErrorText] = useState("");
	const [chatEnd, setChatEnd] = useState(false);
	const [, setTyping] = useState(false);

	const messagesEndRef = useRef<HTMLDivElement>(null);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	const [conversationFlow, { isLoading }] = useConversationFlowMutation();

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
		if (!userText || isLoading) return;
		setErrorText("");

		const userMsg: Message = {
			id: `${Date.now()}`,
			sender: "user",
			text: userText,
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
			};
			setMessages((prev) => [...prev, botMsg]);

			if (res?.data?.chat_end) setChatEnd(true);
		} catch (e) {
			console.log(e);
			const errMsg = "Something went wrong. Please try again.";
			setErrorText(errMsg);
			// Optional: we might not want to add the error as a chat message if we show it below input,
			// but keeping existing behavior mixed with new UI is safer unless requested to remove.
			// Let's rely on the new separate errorText for UI feedback as per reference.
		} finally {
			setTyping(false);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	function convertConversationToMessages(data: {
		converstation: Array<{
			user_msg?: string;
			system_msg?: string;
		}>;
	}): Message[] {
		const messages: Message[] = [];
		let idCounter = 0;

		for (const item of data.converstation) {
			// ✅ system message first
			if (item.system_msg) {
				messages.push({
					id: `msg-${idCounter++}`,
					sender: "assistant",
					text: item.system_msg,
				});
			}

			// ✅ then user message
			if (item.user_msg) {
				messages.push({
					id: `msg-${idCounter++}`,
					sender: "user",
					text: item.user_msg,
				});
			}
		}

		return messages;
	}

	useEffect(() => {
		if (open && previousConversation) {
			setMessages(convertConversationToMessages(previousConversation));
			setChatEnd(previousConversation.chat_end === 1);
		}
	}, [previousConversation, open]);

	return (
		<Dialog
			open={open}
			onClose={(_, reason) => {
				if (reason === "backdropClick" || reason === "escapeKeyDown") {
					return;
				}
				onClose();
			}}
			disableEscapeKeyDown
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
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2 relative pr-12">
				Instruct Agent for Agentic Conversations
				<IconButton
					aria-label="close"
					onClick={onClose}
					sx={{
						position: "absolute",
						right: 8,
						top: 8,
						color: (theme) => theme.palette.grey[500],
					}}
				>
					<CloseIcon />
				</IconButton>
				{/* <span className="step-text">Steps 2/6</span> */}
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
					<WorkflowStepper steps={stepLabels} currentStepIndex={currentStepIndex} />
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
						className="ai-chat-container"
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
									className={`chat-list ${isAssistant ? "justify-start pl-14" : "justify-end"}`}
								>
									{/* Avatar */}
									{isAssistant && (
										<Avatar
											src="/images/bellagent-logo-icon2.svg"
											sx={{ width: 40, height: 40 }}
											className={`chat-avatar ${isAssistant ? "left-0" : ""}`}
										>
											{isAssistant ? "B" : "Y"}
										</Avatar>
									)}

									<div className="message-area">
										<div className="message-top">
											<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
												{isAssistant ? "Bellagent" : "You"}
											</span>
										</div>
										<div className={`message-box ${isAssistant ? "ai" : ""}`}>
											<ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
											<div className="mt-2 w-[128px] max-w-full">
												<TextField
													select
													size="small"
													fullWidth
													className="field"
													value="Medium"
												>
													<MenuItem value="">Select</MenuItem>
													<MenuItem value="Low">Low</MenuItem>
													<MenuItem value="Medium">Medium</MenuItem>
													<MenuItem value="High">High</MenuItem>
												</TextField>
											</div>
											<div className="flex justify-start mt-2">
												<button type="button" className="site-btn border-btn gray v2 w-full">
													Save & Continue
												</button>
											</div>
										</div>
									</div>
								</div>
							);
						})}
						<div ref={messagesEndRef} />

						{/* <span className="step-success">Qualifiers configured successfully. Continue to the next setup step.</span>

						<button className="site-btn border-btn gray v2">Continue to Step 3 - Questions</button> */}
					</div>

					{/* Loader when Send is disabled */}
					{isLoading && (
						<div className="flex justify-center py-3">
							<div className="w-6 h-6 border-[3.5px] border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
						</div>
					)}

					{/* Input area */}
					{!chatEnd && (
						<form
							onSubmit={(e) => {
								e.preventDefault();
								handleSend();
							}}
							className="w-full relative mt-8"
						>
							<TextField
								placeholder="Send a message"
								value={input}
								onChange={(e) => {
									setInput(e.target.value);
									setErrorText("");
								}}
								onKeyDown={handleKeyDown}
								fullWidth
								multiline
								minRows={3}
								size="small"
								variant="outlined"
								disabled={isLoading}
								inputProps={{ "aria-label": "Message input" }}
								className="[&>.MuiInputBase-root]:!pb-13.5"
							/>
							{errorText && (
								<p className="text-red-500 text-sm mt-2" role="alert">
									{errorText}
								</p>
							)}
							<button
								onClick={handleSend}
								type="submit"
								disabled={chatEnd || isLoading || !input.trim()}
								className={`site-btn absolute bottom-2 right-2 flex items-center gap-2 ${
									isLoading || !input.trim() ? "opacity-60 cursor-not-allowed" : ""
								}`}
							>
								{isLoading && (
									<span className="w-4 h-4 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
								)}
								<span>{isLoading ? "Sending..." : "Send"}</span>
							</button>
						</form>
					)}
				</div>

				{/* Footer actions */}
				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button disabled={!chatEnd} type="button" className="site-btn" onClick={() => onNext()}>
						{`Continue to ${stepLabels[currentStepIndex + 1]?.replace(/^\d+\.\s*/, "") || "Next Step"}`}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default InstructAgentForAgenticConversation;
