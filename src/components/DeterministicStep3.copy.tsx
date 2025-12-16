import { Fragment, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Avatar, Dialog, DialogContent, DialogTitle, TextField } from "@mui/material";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import {
	useCheckDocumentStatusQuery,
	useProcessAgentDocumentsMutation,
	useQuestionsFlowMutation,
	type ConversationFlowTurn,
} from "@/store/api/aiApisViaBackend";

type QuestionsModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep: () => void;
};

type Message = {
	id: string;
	from: "assistant" | "user";
	text: string;
	createdAt: string;
	hidden?: boolean;
};

type UploadItem = {
	id: string;
	file: File;
	name: string;
	size: number;
	uploadStatus: "pending" | "uploading" | "uploaded" | "error";
	processingStatus: "idle" | "processing" | "processed" | "failed";
	progress: number;
	url?: string;
	error?: string;
	processingError?: string;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 5;
const ACCEPTED_EXTENSIONS = ["pdf", "doc", "docx"];

const initialBotText = `Next, let’s define the exact questions your agent will ask when qualifying a lead. These will follow a fixed order and only branch based on your defined rules, ensuring every conversation stays consistent, accurate, and compliant.

Before we begin, do you have any reference materials or documents that could help your agent give informed, approved responses?

You can upload files like FAQs, product sheets, or compliance guidelines.

Supported formats: PDF or DOCX
Max size: 5 MB per file

This information helps keep your agent stay factual and aligned with your messaging.`;

const buildInitialMessages = (): Message[] => [
	{
		id: "q0",
		from: "assistant",
		createdAt: new Date().toISOString(),
		text: initialBotText,
	},
];

const formatTimestamp = (value?: string) => {
	if (!value) return "";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	const weekday = date.toLocaleDateString(undefined, { weekday: "long" });
	const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
	return `${weekday} ${time}`;
};

const formatFileSize = (bytes: number) => {
	if (!bytes) return "0 KB";
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function DeterministicStep3({ open, onClose, onNextStep }: QuestionsModalProps) {
	const { id } = useParams<{ id: string }>();

	// chat
	const [messages, setMessages] = useState<Message[]>(buildInitialMessages());
	const [input, setInput] = useState("");
	const [sending, setSending] = useState(false);
	const [chatEnd, setChatEnd] = useState(false);
	const [firstMessageSent, setFirstMessageSent] = useState(false);
	const [chatMode, setChatMode] = useState<"upload" | "chat">("upload");

	// uploads
	const [uploads, setUploads] = useState<UploadItem[]>([]);
	const [uploading, setUploading] = useState(false);
	const [uploadError, setUploadError] = useState<string | null>(null);
	const [uploadedLinks, setUploadedLinks] = useState<string[]>([]);
	const [shouldPollDocStatus, setShouldPollDocStatus] = useState(false);
	const [processingProgress, setProcessingProgress] = useState(0);
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const [getPresignedUrl] = useGetPresignedS3UrlMutation();
	const [processAgentDocuments] = useProcessAgentDocumentsMutation();
	const [questionsFlow] = useQuestionsFlowMutation();
	const { data: documentStatus, error: documentStatusError } = useCheckDocumentStatusQuery(id!, {
		skip: !shouldPollDocStatus || !id,
		pollingInterval: 4000,
	});

	useEffect(() => {
		if (!open) {
			setMessages(buildInitialMessages());
			setInput("");
			setSending(false);
			setChatEnd(false);
			setFirstMessageSent(false);
			setChatMode("upload");
			setUploads([]);
			setUploadError(null);
			setUploading(false);
			setUploadedLinks([]);
			setShouldPollDocStatus(false);
			setProcessingProgress(0);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	}, [open]);

	const validateFile = (file: File) => {
		const ext = file.name.split(".").pop()?.toLowerCase();
		if (!ext || !ACCEPTED_EXTENSIONS.includes(ext)) {
			return `Only PDF or DOCX files are supported.`;
		}
		if (file.size > MAX_FILE_SIZE) {
			return `${file.name} exceeds the 5MB size limit.`;
		}
		return null;
	};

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

	const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
		if (firstMessageSent) {
			setUploadError("Files can only be added in your first message.");
			return;
		}

		const list = event.target.files ? Array.from(event.target.files) : [];
		if (fileInputRef.current) fileInputRef.current.value = "";
		if (!list.length) return;

		const total = uploads.length + list.length;
		if (total > MAX_FILES) {
			setUploadError(`You can upload up to ${MAX_FILES} files. Remove some to continue.`);
			return;
		}

		for (const file of list) {
			const validation = validateFile(file);
			if (validation) {
				setUploadError(validation);
				return;
			}
		}

		setUploadError(null);
		const newItems: UploadItem[] = list.map((file) => ({
			id: `${file.name}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
			file,
			name: file.name,
			size: file.size,
			uploadStatus: "pending",
			processingStatus: "idle",
			progress: 0,
		}));
		setUploads((prev) => [...prev, ...newItems]);
	};

	const removeUpload = (id: string) => {
		if (firstMessageSent || sending || uploading) return;
		setUploads((prev) => prev.filter((u) => u.id !== id));
	};

	useEffect(() => {
		if (!documentStatus) return;

		const normalizedStatus = (documentStatus.status || "").toLowerCase();
		const progressValue =
			typeof documentStatus.progress === "number"
				? Math.min(100, Math.max(0, Math.round(documentStatus.progress)))
				: undefined;

		if (normalizedStatus === "completed") {
			setProcessingProgress(100);
			setUploads((prev) =>
				prev.map((u) => ({ ...u, processingStatus: "processed", processingError: undefined }))
			);
			setShouldPollDocStatus(false);
		} else if (normalizedStatus === "failed" || normalizedStatus === "error") {
			const message =
				documentStatus.error ||
				documentStatus.message ||
				"Document processing failed. Please contact support with this incident.";
			setUploadError(message);
			setUploads((prev) => prev.map((u) => ({ ...u, processingStatus: "failed", processingError: message })));
			setShouldPollDocStatus(false);
		} else {
			setProcessingProgress(progressValue ?? 10);
			setUploads((prev) => prev.map((u) => ({ ...u, processingStatus: "processing" })));
		}
	}, [documentStatus]);

	useEffect(() => {
		if (!documentStatusError) return;
		const message =
			(documentStatusError as any)?.message ||
			(documentStatusError as any)?.data?.message ||
			"Unable to check document status.";
		setUploadError(message);
		setUploads((prev) => prev.map((u) => ({ ...u, processingStatus: "failed", processingError: message })));
		setShouldPollDocStatus(false);
	}, [documentStatusError]);

	const uploadPendingFiles = async (): Promise<string[]> => {
		if (!uploads.length) return uploadedLinks;
		setUploading(true);
		const completed: string[] = [];

		try {
			for (const item of uploads) {
				if (item.uploadStatus === "uploaded" && item.url) {
					completed.push(item.url);
					continue;
				}

				setUploads((prev) =>
					prev.map((u) =>
						u.id === item.id
							? {
									...u,
									uploadStatus: "uploading",
									progress: 15,
									error: undefined,
									processingError: undefined,
								}
							: u
					)
				);

				const ext = item.file.name.split(".").pop() || "";
				const filename = item.file.name.replace(/\.[^.]+$/, "");
				const {
					data: { presignedUrl, publicUrl },
				} = await getPresignedUrl({
					filename_frontend: filename,
					extension: ext,
				}).unwrap();

				const uploadRes = await fetch(presignedUrl, {
					method: "PUT",
					headers: { "Content-Type": item.file.type },
					body: item.file,
				});

				if (!uploadRes.ok) throw new Error(`Upload failed for ${item.name}`);

				setUploads((prev) =>
					prev.map((u) =>
						u.id === item.id ? { ...u, uploadStatus: "uploaded", progress: 100, url: publicUrl } : u
					)
				);

				completed.push(publicUrl);
			}

			const uniqueLinks = Array.from(new Set([...uploadedLinks, ...completed]));
			setUploadedLinks(uniqueLinks);
			return uniqueLinks;
		} catch (err: any) {
			const message = err?.message || "Unable to upload files. Please try again.";
			setUploadError(message);
			setUploads((prev) =>
				prev.map((u) =>
					u.uploadStatus !== "uploaded"
						? { ...u, uploadStatus: "error", progress: 0, error: message, processingError: message }
						: u
				)
			);
			throw err;
		} finally {
			setUploading(false);
		}
	};

	const handleProceedUpload = async () => {
		if (firstMessageSent || chatMode !== "upload") return;
		if (!uploads.length) {
			setUploadError("Please add at least one file (PDF, DOC, DOCX).");
			return;
		}
		if (!id) {
			toast.error("Agent id missing in URL");
			return;
		}

		setSending(true);
		setUploadError(null);
		setUploads((prev) =>
			prev.map((u) => ({ ...u, processingStatus: "idle", processingError: undefined, error: undefined }))
		);
		setProcessingProgress(0);
		setShouldPollDocStatus(false);

		try {
			const documents = await uploadPendingFiles();
			console.log(documents, "documents");

			if (!documents.length) {
				throw new Error("Please add at least one file (PDF, DOC, DOCX).");
			}

			await processAgentDocuments({
				agentId: id!,
				documents,
			}).unwrap();

			const nowIso = new Date().toISOString();
			// const knowledgeText = `Here ${documents.length > 1 ? "are" : "is"} my uploaded file(s): \n\n${documents.join(",\n")}`;
			const knowledgeText = `Here ${documents.length > 1 ? "are" : "is"} my uploaded file(s):\n\n${documents.map((d, i) => `${i + 1}. ${d},`).join("\n")}`;

			const userMsg: Message = {
				id: `${Date.now()}`,
				from: "user",
				text: knowledgeText,
				createdAt: nowIso,
			};

			setMessages((prev) => [...prev, userMsg]);
			setUploads((prev) =>
				prev.map((u) => ({ ...u, processingStatus: "processing", processingError: undefined }))
			);
			setShouldPollDocStatus(true);
			setFirstMessageSent(true);
			setChatMode("chat");
			setUploadedLinks(documents);

			const payload = buildPayload([...messages, userMsg]);
			const res = await questionsFlow(payload).unwrap();

			const botText = res?.data?.msg || "Files received. Ready to proceed.";
			const botMsg: Message = {
				id: `${Date.now()}-bot`,
				from: "assistant",
				text: botText,
				createdAt: new Date().toISOString(),
			};
			setMessages((prev) => [...prev, botMsg]);

			const shouldStop = (res?.data?.chat_end ?? res?.data?.continue_chat) === 1;
			if (shouldStop) setChatEnd(true);
		} catch (e: any) {
			const msg = e?.message || "We were unable to ingest your files. Please try again.";
			setUploadError(msg);
			setUploads((prev) =>
				prev.map((u) => ({ ...u, processingStatus: "failed", processingError: msg, error: msg }))
			);
			setShouldPollDocStatus(false);
			setFirstMessageSent(true); // Prevent re-uploads after a failed processing attempt
			setChatMode("chat");
		} finally {
			setSending(false);
		}
	};

	const handleSkipUploads = () => {
		setFirstMessageSent(true);
		setChatMode("chat");
		setUploads([]);
		setUploadError(null);
	};

	const handleSend = async () => {
		const userText = input.trim();
		if (chatMode !== "chat") {
			setUploadError("Please upload files or skip to start chatting.");
			return;
		}
		if (sending || uploading) return;
		if (!userText) return;
		if (!id) {
			toast.error("Agent id missing in URL");
			return;
		}

		setSending(true);
		setUploadError(null);

		try {
			const nowIso = new Date().toISOString();
			const userMsg: Message = {
				id: `${Date.now()}`,
				from: "user",
				text: userText,
				createdAt: nowIso,
			};
			const nextMessages = [...messages, userMsg];
			setMessages(nextMessages);
			setInput("");

			const payload = buildPayload(nextMessages);
			const res = await questionsFlow(payload).unwrap(); // POST /ai-api/questions-flow

			const botText = res?.data?.msg || "…";
			const botMsg: Message = {
				id: `${Date.now()}-bot`,
				from: "assistant",
				text: botText,
				createdAt: new Date().toISOString(),
			};
			setMessages((prev) => [...prev, botMsg]);

			const shouldStop = (res?.data?.chat_end ?? res?.data?.continue_chat) === 1;
			if (shouldStop) setChatEnd(true);
		} catch (e: any) {
			toast.error(e?.message || "Something went wrong");
		} finally {
			setSending(false);
		}
	};

	const canUploadMore = chatMode === "upload" && !firstMessageSent && !sending && !uploading;
	const showUploadBlock = uploads.length > 0;
	const canSend = chatMode === "chat" && !sending && !uploading;

	const renderUploads = () => {
		if (!showUploadBlock) return null;

		const totalDocs =
			typeof documentStatus?.total_documents === "number"
				? documentStatus.total_documents
				: documentStatus?.completed;
		const completedDocs = typeof documentStatus?.completed === "number" ? documentStatus.completed : undefined;
		const progressText = processingProgress ? `${processingProgress}%` : "";
		const countText =
			typeof totalDocs === "number" && typeof completedDocs === "number"
				? ` (${completedDocs}/${totalDocs} files)`
				: "";
		const processingLabel = `Processing…${progressText ? ` ${progressText}` : ""}${countText}`;
		console.log(processingLabel);

		return (
			<>
				{/* <div className="chat-list justify-end"> */}
				{uploads.map((file) => {
					const progress = file.uploadStatus === "uploaded" ? 100 : file.progress || 0;
					const statusText =
						file.uploadStatus === "uploaded"
							? "Upload complete"
							: file.uploadStatus === "uploading"
								? "Uploading…"
								: file.uploadStatus === "pending"
									? "Pending upload"
									: "Upload failed";

					const progressColor =
						file.uploadStatus === "error"
							? "bg-[var(--error-500)]"
							: file.uploadStatus === "uploaded"
								? "bg-[var(--brand-600)]"
								: "bg-[var(--brand-600)]";

					return (
						<div key={file.id} className="chat-list justify-end">
							<div className="message-area !max-w-[512px]">
								{/* <div className="message-top">
									<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">You</span>
									<span className="time">Tuesday 10:43 am</span>
								</div> */}
								<div className="message-box">
									<div className="flex flex-wrap items-center relative pr-8 min-h-10">
										{/* <Avatar
											sx={{ width: 40, height: 40 }}
											className="chat-avatar !text-[13px] !font-bold !text-[var(--brand-600)] !bg-transparent left-0"
										>
											{file.name.split(".").pop()?.toUpperCase() || "DOC"}
										</Avatar> */}
										<div className="flex flex-col gap-1 w-full">
											<span className="text-gray-700 dark:text-white text-sm leading-[20px] font-medium !truncate">
												{file.name}
											</span>
											<span className="flex flex-wrap items-center gap-x-1.75 gap-y-0.5 text-sm leading-[16px] text-gray-600 dark:text-gray-300">
												<span className="pr-2.5 mr-1.5 relative before:absolute before:top-1/2 before:right-0 before:-translate-y-1/2 before:h-3 before:w-0.5 before:border-r-1 before:border-r-gray-300">
													{formatFileSize(file.size)} of {formatFileSize(file.size)}
												</span>
												<span
													className={`inline-flex items-center font-medium ${
														file.uploadStatus === "pending"
															? "text-[var(--brand-600)] dark:text-[var(--brand-500)]"
															: file.uploadStatus === "error"
																? "text-[var(--error-600)] dark:text-[var(--error-500)]"
																: "text-[var(--success-600)] dark:text-[var(--success-400)]"
													}
													}`}
												>
													{file.uploadStatus === "uploaded" && (
														<img
															src="/images/icons/check-circle.svg"
															alt="loading"
															className="inline-block w-4 h-4 mr-1"
														/>
													)}
													{statusText}
												</span>
											</span>
										</div>
										{canUploadMore && file.uploadStatus !== "uploading" && (
											<button
												type="button"
												onClick={() => removeUpload(file.id)}
												className="icon-btn absolute -top-1 -right-1"
												aria-label="Remove file"
											>
												<img src="/images/icons/delete-icon-3.svg" alt="" className="default" />
											</button>
										)}
									</div>
									<div className="w-full mt-1.5 relative pr-14 pt-1.5">
										<div className="w-full h-2 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
											<div
												className={`${progressColor} h-full rounded-full transition-all duration-300`}
												style={{ width: `${progress}%` }}
											/>
										</div>
										<span className="absolute top-0 right-0 w-14 text-gray-700 dark:text-gray-100 font-sm leading-[20px] font-medium text-right">
											{`${progress}%`}
										</span>
									</div>
									{/* <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
										<span className="text-gray-700 dark:text-gray-300 font-semibold">
											Processing:
										</span>
										{file.processingStatus === "processing" && (
											<span className="text-[var(--brand-700)] font-semibold">
												{processingLabel}
											</span>
										)}
										{file.processingStatus === "processed" && (
											<span className="text-[var(--success-600)] dark:text-[var(--success-400)] font-semibold">
												Processed successfully
											</span>
										)}
										{file.processingStatus === "failed" && (
											<span className="text-[var(--error-600)] dark:text-[var(--error-500)] font-semibold">
												Processing failed
												{file.processingError ? `: ${file.processingError}` : ""}
											</span>
										)}
										{file.processingStatus === "idle" && (
											<span className="text-gray-500 font-semibold">Waiting to process…</span>
										)}
									</div> */}
									{file.error && <p className="text-xs text-[var(--error-600)] mt-2">{file.error}</p>}
								</div>
							</div>
						</div>
					);
				})}
				{/* </div> */}
			</>
		);
	};

	const visibleMessages = messages.filter((m) => !m.hidden);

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
				<span className="step-text text-gray-500 dark:text-gray-300 text-xs font-medium">Steps 2/6</span>
			</DialogTitle>

			<DialogContent>
				<span>Follow the steps below to configure your agent</span>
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
						<div className="flex flex-col w-full gap-3">
							{/* Chat area */}
							{visibleMessages.map((m, idx) => (
								<Fragment key={idx}>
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
												{m.createdAt && (
													<span className="time">{formatTimestamp(m.createdAt)}</span>
												)}
											</div>
											<div className={`message-box ${m.from === "assistant" ? "ai" : ""}`}>
												<ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
													{typeof m.text === "string" ? m.text.replace(/\\n/g, "\n") : m.text}
												</ReactMarkdown>
											</div>
										</div>
									</div>
									{idx === 0 && renderUploads()}
								</Fragment>
							))}

							{sending && (
								<div className="flex justify-center py-3">
									<div className="w-6 h-6 border-[3.5px] border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
								</div>
							)}

							{/* If chat finished show success + continue, otherwise show upload/chat input area */}
							{chatEnd ? (
								<div className="flex flex-col gap-6 w-full mt-4">
									<span className="step-success">
										Questions configured successfully. Continue to the next setup step.
									</span>
									<button className="site-btn border-btn gray v2" onClick={onNextStep} type="button">
										Continue to Step 4 - Output
									</button>
								</div>
							) : (
								<>
									{chatMode === "upload" ? (
										// <div className="flex flex-col w-full gap-3">
										<div className="chat-list justify-end">
											<div className="message-area">
												<div className="message-box">
													<div className="flex flex-col">
														{!(sending || uploading) && (
															<>
																<h3 className="text-gray-900 dark:text-white text-sm leading-[20px] font-semibold">
																	Upload a file
																</h3>
																<span className="text-gray-600 dark:text-gray-200 text-sm leading-[20px] mt-1.5">
																	Supported:{" "}
																	<span className="text-gray-700 dark:text-gray-100 font-medium">
																		PDF/DOC/DOCX, up to {MAX_FILES} files (max 5MB
																		each). Files and text can’t be sent together in
																		the first message.
																	</span>
																</span>
																{uploadError && (
																	<p className="text-red-500 text-sm mt-1">
																		{uploadError}
																	</p>
																)}
																<div className="flex flex-wrap gap-3 justify-between items-center mt-3">
																	<label className="site-btn upload sm">
																		<input
																			type="file"
																			multiple
																			accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
																			onChange={handleFileSelection}
																			className="hidden"
																			ref={fileInputRef}
																			disabled={!canUploadMore}
																		/>
																		<img
																			src="/images/icons/upload-file-icon.svg"
																			alt=""
																			className="w-5 h-5"
																		/>
																		Upload files
																	</label>
																	<div className="flex flex-wrap gap-2">
																		<button
																			type="button"
																			className="site-btn border-btn sm gray danger"
																			onClick={handleSkipUploads}
																			disabled={sending || uploading}
																		>
																			Skip
																		</button>
																		<button
																			type="button"
																			className="site-btn border-btn sm gray"
																			onClick={handleProceedUpload}
																			disabled={
																				!uploads.length || sending || uploading
																			}
																		>
																			{sending || uploading
																				? "Uploading…"
																				: "Upload"}
																		</button>
																	</div>
																</div>
															</>
														)}
													</div>
												</div>
											</div>
										</div>
									) : (
										// </div>
										<form
											className="w-full relative mt-8"
											onSubmit={(e) => {
												e.preventDefault();
												if (canSend) handleSend();
											}}
										>
											<TextField
												placeholder="Type your question or reply…"
												value={input}
												onChange={(e) => setInput(e.target.value)}
												onKeyDown={(e) => {
													if (e.key === "Enter" && !e.shiftKey) {
														e.preventDefault();
														if (canSend) handleSend();
													}
												}}
												disabled={!canSend}
												fullWidth
												multiline
												minRows={3}
												size="small"
												variant="outlined"
												className="[&>.MuiInputBase-root]:!pb-13.5"
											/>
											{uploadError && (
												<p className="text-red-500 text-sm mt-2 text-left">{uploadError}</p>
											)}
											<button
												onClick={handleSend}
												disabled={!canSend}
												className="site-btn absolute bottom-2 right-2"
												type="button"
											>
												{sending || uploading ? "Processing…" : "Send"}
											</button>
										</form>
									)}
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
				</div>
			</DialogContent>
		</Dialog>
	);
}
