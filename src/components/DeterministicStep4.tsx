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
			const shouldStop = !!(res?.data?.chat_end || res?.data?.continue_chat);
			if (shouldStop) setChatEnd(true);
		} catch (err: any) {
			toast.error(err?.message ?? "Failed to send message");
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
				Set the lead for Determinist Conversations <span className="step-text">Steps 2/6</span>
			</DialogTitle>
			<DialogContent>
				<span>Follow the steps below to configure your agent</span>
				<div className="agentCreate-steps mt-4 !mb-0">
					{["1. Understand", "2. Qualifiers", "3. Questions", "4. Review", "5. Finalize"].map(
						(step, index) => (
							<div key={index} className="step-btnset">
								<span className={`step-btn ${index === 3 ? "active" : ""}`}>
									{index < 3 && (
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
					{chatEnd && (
						<>
							<div className="flex flex-col gap-6 w-full">
								<span className="step-success">
									Output configured successfully. Continue to the next setup step.
								</span>
								<button className="site-btn border-btn gray v2" onClick={onNext}>
									Save and complete step
								</button>
							</div>
						</>
					)}
				</div>

				{!chatEnd ? (
					<form className="w-full relative mt-8">
						<TextField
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
							fullWidth
							multiline
							minRows={3}
							size="small"
							variant="outlined"
							className="[&>.MuiInputBase-root]:!pb-13.5"
						/>
						<button onClick={handleSend} disabled={sending} className="site-btn absolute bottom-2 right-2">
							Send
						</button>
					</form>
				) : (
					<></>
				)}
				{/* Footer actions */}
				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2">
						Save for later
					</button>
					<button disabled={!chatEnd} type="button" className="site-btn" onClick={onNext}>
						Next step
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
