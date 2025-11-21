import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Dialog, DialogContent, TextField, DialogTitle, Avatar } from "@mui/material";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

import { useQuestionsFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

type QuestionsModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep: () => void;
};

type Message = { id: string; from: "assistant" | "user"; text: string };

const initialBot: Message[] = [
	{
		id: "q0",
		from: "assistant",
		text: `Next, we’ll define the exact questions your agent will ask when qualifying a new lead.
These will follow a fixed order and only branch based on your defined rules to ensure every conversation stays consistent, accurate, and compliant.

If you have any **reference materials or document such as FAQs, product sheets, or compliance guidelines** you may optionally upload them (PDF or DOCX, up to 5 MB).
These documents help your agent provide accurate, approved responses, but they are completely optional.

**If you prefer not to upload anything right now, we can proceed directly.**

What’s the first question your agent should ask a new lead?`,
	},
];

export default function DeterministicStep3({ open, onClose, onNextStep }: QuestionsModalProps) {
	const { id } = useParams<{ id: string }>();

	// chat
	const [messages, setMessages] = useState<Message[]>(initialBot);
	const [input, setInput] = useState("");
	const [sending, setSending] = useState(false);
	const [chatEnd, setChatEnd] = useState(false);
	const [questionsFlow] = useQuestionsFlowMutation();

	useEffect(() => {
		if (!open) {
			setMessages(initialBot);
			setInput("");
			setSending(false);
			setChatEnd(false);
		}
	}, [open]);

	// UI messages -> API payload "converstation" turns (same as LeadSetupModal)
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

		const userMsg: Message = { id: `${Date.now()}`, from: "user", text: userText };
		const next = [...messages, userMsg];
		setMessages(next);
		setInput("");
		setSending(true);

		try {
			const payload = buildPayload(next);
			const res = await questionsFlow(payload).unwrap(); // POST /ai-api/questions-flow
			const botText = res?.data?.msg || "…";
			const botMsg: Message = { id: `${Date.now()}-bot`, from: "assistant", text: botText };
			setMessages((prev) => [...prev, botMsg]);

			const shouldStop = (res?.data?.chat_end ?? res?.data?.continue_chat) === 1;
			if (shouldStop) setChatEnd(true);
		} catch (e: any) {
			toast.error(e?.message || "Something went wrong");
		} finally {
			setSending(false);
		}
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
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
				{/* Stepper */}
				{/* <Box sx={{ px: 3, py: 2 }}>
					<Stepper activeStep={2} alternativeLabel>
						{["Understand", "Qualifiers", "Questions", "Output", "Finalize"].map((label) => (
							<Step key={label}>
								<StepLabel>{label}</StepLabel>
							</Step>
						))}
					</Stepper>
				</Box> */}
				<div className="agentCreate-steps mt-4 !mb-0">
					{["1. Instruct", "2. Qualifiers", "3. Identity", "4. Output", "5. Finalize"].map((step, index) => (
						<div key={index} className="step-btnset">
							<span className={`step-btn ${index === 2 ? "active" : ""}`}>
								{index < 2 && (
									<img src="/images/icons/check-circle.svg" alt="" className="step-check" />
								)}
								{step}
							</span>
							{index < 4 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
						</div>
					))}
				</div>

				<div className="n-border-box">
					<div className="ai-chat-container">
						{/* Chat area */}
						{messages.map((m) => (
							<div
								key={m.id}
								className={`chat-list ${m.from === "user" ? "justify-end" : "justify-start pl-14"}`}
							>
								{m.from === "assistant" && (
									<Avatar
										src="/images/bellagent-logo-icon2.svg"
										sx={{ width: 40, height: 40 }}
										className={`chat-avatar ${m.from === "assistant" ? "left-0" : ""}`}
									>
										{m.from === "assistant" ? "B" : "Y"}
									</Avatar>
								)}
								<div className="message-area">
									<div className="message-top">
										<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
											{m.from === "assistant" ? "Bellagent" : "You"}
										</span>
									</div>
									<div className={`message-box ${m.from === "assistant" ? "ai" : ""}`}>
										<ReactMarkdown
											remarkPlugins={[remarkGfm]}
											// allow backend-provided inline HTML (ONLY if you trust/sanitize the source)
											rehypePlugins={[rehypeRaw]}
										>
											{typeof m.text === "string" ? m.text.replace(/\\n/g, "\n") : m.text}
										</ReactMarkdown>
										{/* <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown> */}
									</div>
								</div>
							</div>
						))}

						{!chatEnd ? (
							<form className="w-full relative mt-8">
								<TextField
									placeholder="Type your question or reply…"
									value={input}
									onChange={(e) => setInput(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === "Enter" && !e.shiftKey) {
											e.preventDefault();
											handleSend();
										}
									}}
									disabled={sending}
									fullWidth
									multiline
									minRows={3}
									size="small"
									variant="outlined"
									className="[&>.MuiInputBase-root]:!pb-13.5"
								/>
								<button
									// variant="contained"
									// startIcon={<SendIcon />}
									onClick={handleSend}
									disabled={sending}
									className="site-btn absolute bottom-2 right-2"
								>
									Send
								</button>
							</form>
						) : (
							<>
								<div className="flex flex-col gap-6 w-full">
									{/* <span className="step-success">
										Qualifiers configured successfully. Continue to the next setup step.
									</span> */}

									<button className="site-btn border-btn gray v2" onClick={onNextStep}>
										Continue to Step 4
									</button>
								</div>
							</>
						)}
					</div>
				</div>

				{/* Footer actions */}
				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2">
						Save for later
					</button>
					<button disabled={!chatEnd} type="button" className="site-btn" onClick={onNextStep}>
						Next step
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
