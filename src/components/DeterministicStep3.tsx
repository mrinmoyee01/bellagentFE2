import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
	Box,
	Button,
	Card,
	CardContent,
	Dialog,
	DialogContent,
	Divider,
	LinearProgress,
	Stack,
	Step,
	StepLabel,
	Stepper,
	Typography,
	IconButton,
	Paper,
	TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import SaveIcon from "@mui/icons-material/Save";
import PanToolAltOutlinedIcon from "@mui/icons-material/PanToolAltOutlined";
import { toast } from "react-toastify";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import { useQuestionsFlowMutation, type ConversationFlowTurn } from "@/store/api/aiApisViaBackend";
import { supportedFileTypes } from "@/types/aiAgentTypes";

type QuestionsModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep: () => void;
};

type Message = { id: string; from: "assistant" | "user"; text: string; time?: string };

const initialBot: Message[] = [
	{
		id: "q0",
		from: "assistant",
		text: `Next, let’s define the exact questions your agent will ask when qualifying a lead. These will follow a fixed order and only branch based on your defined rules — ensuring every conversation stays consistent, accurate, and compliant.
Before we begin, do you have any reference materials or documents that could help your agent give informed, approved responses?You can upload files like FAQs, product sheets, or compliance guidelines.
Supported formats: PDF or DOCX Max size: 5 MB per file
This information helps your agent stay factual and aligned with your messaging.`,
		time: "Now",
	},
];

// 5MB
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const getExtension = (name: string) => name.slice(((name.lastIndexOf(".") - 1) >>> 0) + 1).toLowerCase();

export default function DeterministicStep3({ open, onClose, onNextStep }: QuestionsModalProps) {
	const { id } = useParams<{ id: string }>();

	// chat
	const [messages, setMessages] = useState<Message[]>(initialBot);
	const [input, setInput] = useState("");
	const [sending, setSending] = useState(false);
	const [chatEnd, setChatEnd] = useState(false);
	const [questionsFlow] = useQuestionsFlowMutation();

	// upload state
	const [showUpload, setShowUpload] = useState(true);
	const [uploading, setUploading] = useState(false);
	const [fileName, setFileName] = useState<string | null>(null);
	const [fileUrl, setFileUrl] = useState<string | null>(null);
	const [getPresignedUrl] = useGetPresignedS3UrlMutation();

	useEffect(() => {
		if (!open) {
			setMessages(initialBot);
			setInput("");
			setSending(false);
			setChatEnd(false);
			setShowUpload(true);
			setUploading(false);
			setFileName(null);
			setFileUrl(null);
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

		const userMsg: Message = { id: `${Date.now()}`, from: "user", text: userText, time: "Now" };
		const next = [...messages, userMsg];
		setMessages(next);
		setInput("");
		setSending(true);

		try {
			const payload = buildPayload(next);
			const res = await questionsFlow(payload).unwrap(); // POST /ai-api/questions-flow
			const botText = res?.data?.msg || "…";
			const botMsg: Message = { id: `${Date.now()}-bot`, from: "assistant", text: botText, time: "Now" };
			setMessages((prev) => [...prev, botMsg]);

			const shouldStop = (res?.data?.chat_end ?? res?.data?.continue_chat) === 1;
			if (shouldStop) setChatEnd(true);
		} catch (e: any) {
			toast.error(e?.message || "Something went wrong");
		} finally {
			setSending(false);
		}
	};

	// Upload handler (≤5MB, allowed types)
	const onPickFile = async (file: File | null) => {
		if (!file) return;
		if (file.size > MAX_FILE_SIZE) {
			toast.error("Max file size is 5MB");
			return;
		}
		const ext = `.${getExtension(file.name)}`;
		if (!supportedFileTypes.includes(ext as any)) {
			toast.error(`Supported file types: ${supportedFileTypes.join(", ")}`);
			return;
		}

		try {
			setUploading(true);
			const base = file.name.replace(/\.[^.]+$/, "");
			const pres = await getPresignedUrl({
				filename_frontend: base,
				extension: ext.replace(".", ""),
			}).unwrap();
			const { presignedUrl, publicUrl } = pres.data;

			await fetch(presignedUrl, {
				method: "PUT",
				headers: { "Content-Type": file.type },
				body: file,
			});

			setFileName(file.name);
			setFileUrl(publicUrl);
			toast.success("File uploaded");
			// Upload done — আপনি চাইলে এখানে প্রথম system_msg এ "Context file: <url>" অ্যাপেন্ড করতে পারেন।
			setShowUpload(false); // অটো-হাইড করে চ্যাটে নিয়ে যাই
		} catch (e: any) {
			toast.error(e?.message || "Upload failed");
		} finally {
			setUploading(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
			<DialogContent sx={{ p: 0 }}>
				{/* Header */}
				<Box sx={{ px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<Stack direction="row" spacing={1} alignItems="center">
						<PanToolAltOutlinedIcon fontSize="small" />
						<Typography variant="subtitle1" fontWeight={600}>
							Questions
						</Typography>
					</Stack>
					<IconButton onClick={onClose}>
						<CloseIcon />
					</IconButton>
				</Box>
				<Divider />

				{/* Stepper */}
				<Box sx={{ px: 3, py: 2 }}>
					<Stepper activeStep={2} alternativeLabel>
						{["Understand", "Qualifiers", "Questions", "Output", "Finalize"].map((label) => (
							<Step key={label}>
								<StepLabel>{label}</StepLabel>
							</Step>
						))}
					</Stepper>
				</Box>
				<Divider />

				<Box sx={{ p: 3 }}>
					{/* Upload first (like initialization page). Skip allowed */}
					{showUpload && (
						<Card elevation={0} sx={{ mb: 3, border: "1px solid", borderColor: "divider" }}>
							<CardContent>
								<Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
									<Typography fontWeight={600}>Upload a file (optional)</Typography>
									<Button size="small" variant="text" onClick={() => setShowUpload(false)}>
										Skip
									</Button>
								</Stack>
								<Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
									Supported: {supportedFileTypes.join(", ")} • Max 5MB
								</Typography>

								<Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
									<Button
										variant="outlined"
										component="label"
										disabled={uploading}
										sx={{ textTransform: "none" }}
									>
										{uploading ? "Uploading…" : "Choose file"}
										<input
											type="file"
											hidden
											onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
											accept={supportedFileTypes.join(",")}
										/>
									</Button>

									{fileName && (
										<Typography variant="body2" sx={{ opacity: 0.8 }}>
											{fileName} {fileUrl ? "— uploaded" : ""}
										</Typography>
									)}
								</Stack>

								{uploading && <LinearProgress sx={{ mt: 2 }} />}
							</CardContent>
						</Card>
					)}

					{/* Chat area */}
					<Paper variant="outlined" sx={{ p: 2, mb: 2, maxHeight: 400, overflow: "auto" }}>
						<Stack spacing={1.5}>
							{messages.map((m) => (
								<Stack
									key={m.id}
									direction="row"
									justifyContent={m.from === "assistant" ? "flex-start" : "flex-end"}
								>
									<Box
										sx={{
											whiteSpace: "pre-wrap",
											bgcolor: m.from === "assistant" ? "grey.100" : "primary.main",
											color: m.from === "assistant" ? "text.primary" : "primary.contrastText",
											px: 2,
											py: 1,
											borderRadius: 2,
											maxWidth: "80%",
										}}
									>
										{m.text}
									</Box>
								</Stack>
							))}
						</Stack>
					</Paper>

					{!chatEnd ? (
						<Stack direction="row" spacing={1} alignItems="center">
							<TextField
								fullWidth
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
							/>
							<Button
								variant="contained"
								startIcon={<SendIcon />}
								onClick={handleSend}
								disabled={sending}
							>
								Send
							</Button>
						</Stack>
					) : (
						<>
							<Divider sx={{ my: 2 }} />
							<Stack direction="row" justifyContent="space-between" alignItems="center">
								<Typography color="success.main">Looks good. You can save & continue.</Typography>
								<Button variant="contained" startIcon={<SaveIcon />} onClick={onNextStep}>
									Save & Next
								</Button>
							</Stack>
						</>
					)}
				</Box>
			</DialogContent>
		</Dialog>
	);
}
