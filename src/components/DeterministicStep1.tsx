import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Avatar, Dialog, DialogTitle, DialogContent, TextField } from "@mui/material";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useUnderstandFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

type Message = {
	id: string;
	from: "assistant" | "user";
	text: string;
};

// const steps = ["Understand", "Qualifiers", "Questions", "Output", "Finalize"];

const mockMessages: Message[] = [
	{
		id: "m1",
		from: "assistant",
		text: `Welcome! Let's start by defining your agent's focus.

To build clear and compliant workflows, I'll need to understand your industry and the type of customers your agent will engage with.

**What industry do you primarily operate in?**`,
	},
];

export default function DeterministicStep1({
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

	const [, setActiveStep] = useState<number>(initialStep);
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
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2">
				Set the lead for Determinist Conversations
				{/* <span className="step-text">Steps 2/6</span> */}
			</DialogTitle>
			<DialogContent>
				<span>Follow the steps below to configure your agent</span>
				<div className="agentCreate-steps mt-4 !mb-0">
					{["1. Instruct", "2. Qualifiers", "3. Identity", "4. Output", "5. Finalize"].map((step, index) => (
						<div key={index} className="step-btnset">
							<span className={`step-btn ${index === 0 ? "active" : ""}`}>
								{index < 0 && (
									<img src="/images/icons/check-circle.svg" alt="" className="step-check" />
								)}
								{step}
							</span>
							{index < 4 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
						</div>
					))}
				</div>

				<div className="n-border-box">
					{/* messages */}
					<div className="ai-chat-container">
						{messages.map((msg) => {
							const isAssistant = msg.from === "assistant";
							return (
								<div
									key={msg.id}
									// sx={{
									// 	display: "flex",
									// 	gap: 1.5,
									// 	flexDirection: isAssistant ? "row" : "row-reverse",
									// }}
									className={`chat-list ${isAssistant ? "justify-start pl-14" : "justify-end"}`}
								>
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
											<span className="nm">{isAssistant ? "Bellagent" : "You"}</span>
										</div>
										<div className={`message-box ${isAssistant ? "ai" : ""}`}>
											<ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
										</div>
									</div>
								</div>
							);
						})}

						{/* <span className="step-success">Qualifiers configured successfully. Continue to the next setup step.</span>

						<button className="site-btn border-btn gray v2">Continue to Step 3 - Questions</button> */}
					</div>

					{sending && (
						<div className="flex justify-center py-3">
							<div className="w-6 h-6 border-4 border-gray-600 dark:border-gray-300 border-t-transparent rounded-full animate-spin"></div>
						</div>
					)}

					{/* input */}
					{!chatEnd && (
						<form
							onSubmit={(e) => {
								e.preventDefault();
								if (!sending) handleSend();
							}}
							className="w-full relative mt-8"
						>
							<TextField
								placeholder="Send a message"
								value={input}
								onChange={(e) => setInput(e.target.value)}
								fullWidth
								multiline
								minRows={3}
								size="small"
								className="[&>.MuiInputBase-root]:!pb-13.5"
							/>
							<button
								// variant="contained"
								// endIcon={<SendIcon />}
								type="submit"
								disabled={sending || chatEnd}
								// sx={{ whiteSpace: "nowrap" }}
								className="site-btn absolute bottom-2 right-2"
							>
								{sending ? "Sending…" : "Send"}
							</button>
						</form>
					)}

					{chatEnd && (
						<div className="mt-6 text-center">
							<span className="text-gray-700 dark:text-gray-300 block mb-3">
								Your agent’s ICP is defined and ready. Continue to the next setup step.
							</span>

							<button
								onClick={onNext}
								type="button"
								className="site-btn w-full py-3"
								style={{
									background: "linear-gradient(90deg, #6B4DFF 0%, #7A2FF6 100%)",
									color: "white",
									borderRadius: "8px",
									fontWeight: "500",
								}}
							>
								Continue to Step 2 of 6 - Qualifiers
							</button>
						</div>
					)}
				</div>

				{/* footer */}
				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2">
						Save for later
					</button>
					<button onClick={onNext} type="button" disabled={!chatEnd} className="site-btn">
						Next step
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
