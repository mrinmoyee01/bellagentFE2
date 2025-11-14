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

// const steps = ["Understand", "Qualifiers", "Questions", "Output", "Finalize"];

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
					{/* messages */}
					<div className="flex flex-col w-full gap-6">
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
									className={`flex w-full relative min-h-10 ${isAssistant ? "justify-start pl-14" : "justify-end"}`}
								>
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
					</div>

					{/* input */}
					<form
						// component="form"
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
