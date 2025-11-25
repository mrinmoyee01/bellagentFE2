import * as React from "react";
import { Avatar, Dialog, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useFinalizeFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";

type Message = { id: string; from: "assistant" | "user"; text: string };

const initialBot: Message[] = [
	{
		id: "f0",
		from: "assistant",
		text: `Final step: **Let’s Finalize the flow**.
Confirm any last rules, exceptions, or handoff criteria.
When you’re done, say : **done**.`,
	},
];

type DeterministConversationModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep?: () => void;
	onSaveForLater?: () => void;
};
/*  */

export const DeterministicStep5: React.FC<DeterministConversationModalProps> = ({
	open,
	onClose,
	onNextStep,
	onSaveForLater,
}) => {
	const { id } = useParams<{ id: string }>();
	const [finalizeFlow] = useFinalizeFlowMutation();

	const [messages, setMessages] = React.useState<Message[]>(initialBot);
	const [input, setInput] = React.useState("");
	const [sending, setSending] = React.useState(false);
	const [chatEnd, setChatEnd] = React.useState(false);

	React.useEffect(() => {
		if (!open) {
			setMessages(initialBot);
			setInput("");
			setSending(false);
			setChatEnd(false);
		}
	}, [open]);

	// Convert UI messages -> API `converstation` array (same builder as Step-2/4)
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
			converstation: turns, // NOTE: server expects this exact (misspelled) key
		};
	};

	const handleSend = async (event?: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>) => {
		event?.preventDefault();

		const text = input.trim();
		if (!text || sending) return;
		if (!id) {
			toast.error("Agent id missing in URL");
			return;
		}

		try {
			setInput("");
			setSending(true);
			const userMsg: Message = { id: `${Date.now()}`, from: "user", text };
			const next = [...messages, userMsg];
			setMessages(next);

			const payload = buildPayload(next);
			const res = await finalizeFlow(payload).unwrap();

			const replyText =
				res?.data?.msg ??
				res?.data?.message ??
				res?.data?.response ??
				res?.data?.reply ??
				res?.message ??
				"Okay, noted.";

			const botMsg: Message = { id: `${Date.now()}-bot`, from: "assistant", text: String(replyText) };
			setMessages((cur) => [...cur, botMsg]);

			const shouldStop = !!(res?.data?.chat_end || res?.data?.continue_chat || res?.data?.endOfStep);
			if (shouldStop) setChatEnd(true);
		} catch (e: any) {
			console.error(e);
			toast.error(e?.data?.message || "Failed to send. Please try again.");
		} finally {
			setSending(false);
		}
	};

	const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	const handleNext = () => {
		onNextStep?.();
	};

	const handleSaveLater = () => {
		onSaveForLater?.();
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
			{/* HEADER */}
			{/* <DialogTitle
				sx={{
					px: 3,
					pt: 3,
					pb: 2,
					borderBottom: `1px solid ${theme.palette.divider}`,
				}}
			>
				<Box
					sx={{
						display: "flex",
						alignItems: "flex-start",
						justifyContent: "space-between",
					}}
				>
					<Box>
						<Typography variant="h6" sx={{ fontWeight: 600 }}>
							Set the lead for Determinist Conversations 
						</Typography> 
						<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
							Follow the steps below to configure your agent
						</Typography>
					</Box>

					<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
						Steps 2/6
					</Typography>
				</Box> */}

			{/* STEPS ROW */}
			{/* <Stack direction="row" spacing={1.5} sx={{ mt: 2.5, overflowX: "auto", pb: 0.5 }}>
					{steps.map((step) => {
						const isCurrent = step.state === "current";
						const isDone = step.state === "done";

						return (
							<Box
								key={step.number}
								sx={{
									display: "flex",
									alignItems: "center",
									px: 1.75,
									py: 0.75,
									borderRadius: 999,
									bgcolor: isCurrent ? "#ede7ff" : isDone ? "#f5f7fb" : "transparent",
									border: isCurrent ? "1px solid #a180ff" : "1px solid transparent",
									boxShadow: isCurrent ? 1 : "none",
									whiteSpace: "nowrap",
								}}
							>
								<CheckCircleOutlineIcon
									sx={{
										fontSize: 18,
										mr: 1,
										color: isCurrent ? "#6b4bff" : "#22a06b",
									}}
								/>
								<Typography variant="body2" sx={{ fontWeight: isCurrent ? 600 : 500 }}>
									{step.number}. {step.label}
								</Typography>
							</Box>
						);
					})}
				</Stack>
			</DialogTitle> */}

			{/* BODY */}
			<DialogContent>
				<span>Follow the steps below to configure your agent</span>
				<div className="agentCreate-steps mt-4 !mb-0">
					{["1. Instruct", "2. Qualifiers", "3. Identity", "4. Output", "5. Finalize"].map((step, index) => (
						<div key={index} className="step-btnset">
							<span className={`step-btn ${index === 4 ? "active" : ""}`}>
								{index < 4 && (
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
						{/* Conversation list */}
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
										<ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
									</div>
								</div>
							</div>
						))}
					</div>

					{sending && (
						<div className="flex justify-center py-3">
							<div className="w-6 h-6 border-[3.5px] border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
						</div>
					)}

					{chatEnd && (
						<>
							<div className="flex flex-col gap-6 w-full">
								<span className="step-success">Setup complete!</span>
								<button className="site-btn border-btn gray v2" onClick={handleNext}>
									Save and complete step
								</button>
							</div>
						</>
					)}

					{/* INPUT */}
					{!chatEnd && (
						<form className="w-full relative mt-8" onSubmit={handleSend}>
							<TextField
								placeholder="Type your finalization instruction..."
								value={input}
								onChange={(e) => setInput(e.target.value.replace(/^\s+/, ""))}
								onKeyDown={handleKeyDown}
								disabled={sending}
								fullWidth
								multiline
								minRows={3}
								size="small"
								variant="outlined"
								className="[&>.MuiInputBase-root]:!pb-13.5"
							/>
							<button
								onClick={handleSend}
								disabled={sending || input.trim() === ""}
								className={`site-btn absolute bottom-2 right-2 ${
									input.trim() === "" ? "opacity-50 cursor-not-allowed" : ""
								}`}
								type="submit"
							>
								Send
							</button>
						</form>
					)}
				</div>

				{/* Footer actions */}
				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2" onClick={handleSaveLater}>
						Save for later
					</button>
					<button disabled={!chatEnd} type="button" className="site-btn" onClick={handleNext}>
						Next step
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
