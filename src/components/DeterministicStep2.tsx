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
			setMessages(initialBot);
			setInput("");
			setSending(false);
			setChatEnd(false);
		}
	}, [open]);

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
			const res = await qualifiersFlow(payload).unwrap();

			const botText = res?.data?.msg || "Sorry — I couldn't complete that right now. Please try again.";
			const botMsg: Message = { id: `${Date.now() + 1}`, from: "assistant", text: botText, time: "Now" };
			setMessages((prev) => [...prev, botMsg]);

			if (res?.data?.continue_chat === 1) setChatEnd(true);
		} catch (e: any) {
			toast.error(e?.message || "Failed to talk to AI.");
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
			{/* FIXED: component="div" prevents nested <h2>/<h6> issues */}
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2">
				Set the lead for Determinist Conversations <span className="step-text">Steps 2/6</span>
			</DialogTitle>
			<DialogContent>
				<span>Follow the steps below to configure your agent</span>
				<div className="agentCreate-steps mt-4 !mb-0">
					{["1. Understand", "2. Qualifiers", "3. Questions", "4. Review", "5. Finalize"].map(
						(step, index) => (
							<div key={index} className="step-btnset">
								<span className={`step-btn ${index === 1 ? "active" : ""}`}>
									{index < 1 && (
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
					<div className="ai-chat-container">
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
										<span className="time">{m.time}</span>
									</div>
									<div className={`message-box ${m.from === "assistant" ? "ai" : ""}`}>{m.text}</div>
								</div>
							</div>
						))}
					</div>

					{!chatEnd ? (
						<form className="w-full relative mt-8">
							<TextField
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
								<span className="step-success">
									Qualifiers configured successfully. Continue to the next setup step.
								</span>

								<button className="site-btn border-btn gray v2" onClick={onNextStep}>
									Continue to Step 3 - Questions
								</button>
							</div>
						</>
					)}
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

export default DeterministicStep2;
