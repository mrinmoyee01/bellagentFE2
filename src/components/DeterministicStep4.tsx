import {
	Avatar,
	CircularProgress,
	Dialog,
	DialogContent,
	DialogTitle,
	IconButton,
	MenuItem,
	TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { LinkRenderer as DefaultLinkRenderer } from "./LinkRenderer";
import { LinkPreview } from "./LinkPreview";
import { CloudUpload } from "lucide-react";
import { RestartChatConfirmationModal } from "./RestartChatConfirmationModal";

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

interface LocalLinkPreviewRendererProps {
	href?: string;
	children?: ReactNode;
}

const LocalLinkPreviewRenderer = (props: LocalLinkPreviewRendererProps) => {
	const { href, children } = props;
	return href ? (
		<LinkPreview url={href} fallbackNode={<DefaultLinkRenderer href={href}>{children}</DefaultLinkRenderer>} />
	) : (
		<DefaultLinkRenderer>{children}</DefaultLinkRenderer>
	);
};

const urlSchema = z.object({
	url: z
		.string()
		.trim()
		.regex(
			/^(https?:\/\/)?([\w.-]+\.)+[a-zA-Z]{2,6}(:\d{1,5})?(\/.*)?$/i,
			"Please enter a valid URL. e.g. example.com or https://example.com"
		)
		.transform((val) => {
			if (val && !/^https?:\/\//i.test(val)) return `https://${val}`;
			return val;
		}),
});
const optionalUrlSchema = z.object({
	url: z
		.string()
		.trim()
		.refine((val) => val === "" || /^(https?:\/\/)?([\w.-]+\.)+[a-zA-Z]{2,6}(:\d{1,5})?(\/.*)?$/i.test(val), {
			message: "Please enter a valid URL. e.g. example.com or https://example.com",
		})
		.transform((val) => {
			if (val && !/^https?:\/\//i.test(val)) return `https://${val}`;
			return val;
		}),
});
type UrlFormValues = z.infer<typeof urlSchema>;

import {
	useCheckDocumentStatusQuery,
	useKnowledgeFlowMutation,
	useKnowledgeFlowV2ResetMutation,
	useProcessAgentDocumentsMutation,
	useUpsertWebsiteMutation,
	type KnowledgeFlowMessage,
} from "@/store/api/aiApisViaBackend";
import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import WorkflowStepper from "./WorkflowStepper";

type DeterministConversationModalProps = {
	open: boolean;
	onClose: () => void;
	onNextStep?: (finalResult?: any) => void;
	onWebsiteScrapeStarted?: (jobId: string) => void;
	onBack?: () => void;
	onSaveForLater?: () => void;
	industry?: string;
	subIndustry?: string;
	previousData?: {
		final_result: {
			pdf_urls: string[];
			meeting_link: string;
			website_urls: string[];
			qualified_msg: string;
			controller_mode: string;
			unqualified_msg: string;
			fallback_questions: FallbackQuestion[];
		};
		continue_chat: number;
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
	customMutationFn?: any;
	stepLabels?: string[];
	currentStepIndex?: number;
	isLoading?: boolean;
	isDisabled?: boolean;
};

type FallbackQuestion = { id: number; label: string; question: string };

type KnowledgeTurn = KnowledgeFlowMessage & {
	raw_system_msg?: string;
	msg_2?: string | null;
	msg_3?: string | null;
	fallback_questions_data?: FallbackQuestion[];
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

const DEFAULT_STEP_LABELS = ["1. Instruct", "2. Customer", "3. Qualifications", "4. Knowledge"];
const FLOW_CATALOG_KEY = "inbound_lead_qualifier_ai_instruction";
const INITIAL_MESSAGES: KnowledgeTurn[] = [{ system_msg: "", user_msg: "" }];
/**
 * File upload configuration
 * Single source of truth for validation + UI
 */
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_FILES = 5;
const ACCEPTED_EXTENSIONS = ["pdf", "doc", "docx", "csv", "xls", "xlsx"];

const ACCEPTED_MIME_TYPES = [
	"application/pdf",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"text/csv",
	"application/vnd.ms-excel",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

const ACCEPT_STRING = ACCEPTED_EXTENSIONS.map((e) => `.${e}`).join(",");

const formatMaxSize = () => `${MAX_FILE_SIZE / (1024 * 1024)}MB`;

const getErrorMessage = (err: any) => err?.data?.message || err?.message || "Something went wrong. Please try again.";
const formatFileSize = (bytes: number) => {
	if (!bytes) return "0 KB";
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};
const combineMessages = (msg?: string | null, msg2?: string | null, msg3?: string | null) =>
	[msg?.trim(), msg2?.trim(), msg3?.trim()].filter(Boolean).join("\n\n");

const sanitizeMessage = (msg: string | null | undefined): string => {
	if (!msg) return "";
	if (msg.includes("proactifi.s3") && msg.includes("amazonaws.com")) {
		return "File(s) has been saved successfully.";
	}
	return msg;
};

const MessageShell = ({ children }: { children: React.ReactNode }) => (
	<div className="chat-list justify-start pl-14">
		<Avatar src="/images/bellagent-logo-icon2.svg" sx={{ width: 40, height: 40 }} className="chat-avatar left-0" />
		<span className="nm sm-view">Bellagent</span>
		<div className="message-area max-w-[760px] w-full">
			<div className="message-top">
				<span className="nm ai-nm">Bellagent</span>
			</div>
			<div className="message-box ai">
				{children}
				{/* <div className="flex flex-col mt-4">
					<span className="text-md leading-1.5 text-gray-900 dark:text-white font-bold mb-1.25">
						Please paste your link below to continue.
					</span>
					<div className="flex flex-wrap border border-gray-300 dark:border-gray-600 rounded-lg bg-[var(--background)] mb-1.5 last:mb-0">
						<span className="inline-flex items-center text-nowrap text-gray-600 dark:text-gray-100 text-md leading-1.5 px-4 border-r border-r-[var(--gray-300)] dark:border-r-[var(--gray-600)]">
							Insert link
						</span>
						<div className="w-full flex-1">
							<TextField
								placeholder="Add website URL link here"
								value={
									"https://www.figma.com/design/98pKq1W3axli9NHpJTPsgE/Untitled?node-id=4023-16&t=qpfLjzKu6oEyNs5s-0"
								}
								fullWidth
								size="small"
								className="field md no-border"
							/>
						</div>
					</div>
					<button className="site-btn white-fill w-full mb-1.5 last:mb-0" disabled>
						Save &amp; Continue
					</button>
					<div className="flex flex-wrap justify-center">
						<button className="text-btn">Skip step</button>
					</div>
				</div> */}
			</div>
		</div>
	</div>
);

const renderUploadedFiles = (uploads: UploadItem[]) => (
	<div className="mt-3 space-y-1.5">
		{uploads.slice(0, MAX_FILES).map((file) => (
			<div
				key={file.id}
				className="message-box border !border-[#E9EAEB] dark:!border-gray-600 bg-white dark:bg-gray-900 !p-3 !pt-1.5"
			>
				<div className="flex items-start gap-3">
					<img src="/images/icons/pdf-file.svg" alt="File icon" className="w-10 h-auto" />
					<div className="flex flex-col w-full flex-1 max-w-[calc(100%-52px)]">
						<div className="flex flex-wrap items-center relative pr-10 min-h-10">
							<div className="flex flex-col gap-1 w-full">
								<span className="text-gray-700 dark:text-white text-sm leading-[20px] font-medium !truncate">
									{file.name}
								</span>
								{file.size > 0 && (
									<span className="text-sm text-gray-600 dark:text-gray-300">
										File size : {formatFileSize(file.size)}
									</span>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
		))}
	</div>
);

const UserMessage = ({ text }: { text: string }) => (
	<div className="chat-list justify-end">
		<div className="message-area max-w-[620px] w-full ml-auto">
			<div className="message-top">
				<span className="nm">You</span>
			</div>
			<div className="message-box">
				<ReactMarkdown
					remarkPlugins={[remarkGfm]}
					components={{
						a: LocalLinkPreviewRenderer,
					}}
				>
					{sanitizeMessage(text)}
				</ReactMarkdown>
				{/* Files now rendered in system message via renderExtras */}
			</div>
		</div>
	</div>
);

export const DeterministicStep4: React.FC<DeterministConversationModalProps> = ({
	open,
	onClose,
	onNextStep,
	onBack,
	industry,
	subIndustry,
	previousData,
	customMutationFn,
	stepLabels = DEFAULT_STEP_LABELS,
	currentStepIndex = 3,
	isLoading: externalLoading = false,
	isDisabled = false,
}: DeterministConversationModalProps & { customMutationFn?: any }) => {
	// Changed function body start to match existing arrow function or function declaration
	const { id } = useParams<{ id: string }>();
	const agentId = useMemo(() => id || "", [id]);
	const resolvedIndustry = industry || "";
	const resolvedSubIndustry = subIndustry || "";
	const missingContext = !agentId || !resolvedIndustry || !resolvedSubIndustry;

	const [conversation, setConversation] = useState<KnowledgeTurn[]>([]);
	const conversationRef = useRef<KnowledgeTurn[]>([]); // Ref to track latest conversation state
	const [userInput, setUserInput] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isInitialLoading, setIsInitialLoading] = useState(false);
	const [lastSystemContext, setLastSystemContext] = useState("");
	const [showUploadUI, setShowUploadUI] = useState(false);
	const [showControllerUI, setShowControllerUI] = useState(false);
	const [showWebsiteUI, setShowWebsiteUI] = useState(false);
	const [showMeetingUI, setShowMeetingUI] = useState(false);
	const [showLeadMessageUI, setShowLeadMessageUI] = useState(false);
	const {
		register: registerWebsite,
		handleSubmit: handleWebsiteSubmit,
		formState: { errors: websiteErrors },
		reset: resetWebsite,
	} = useForm<UrlFormValues>({
		resolver: zodResolver(urlSchema),
		defaultValues: { url: "" },
	});

	const {
		register: registerLeadMeeting,
		handleSubmit: handleLeadMeetingSubmit,
		formState: { errors: leadMeetingErrors },
		reset: resetLeadMeeting,
		setValue: setLeadMeetingValue,
		watch: watchLeadMeeting,
	} = useForm<UrlFormValues>({
		resolver: zodResolver(optionalUrlSchema),
		defaultValues: { url: "" },
	});
	const leadMeetingLink = watchLeadMeeting("url");

	const {
		register: registerMeeting,
		handleSubmit: handleMeetingSubmit,
		formState: { errors: meetingErrors },
		reset: resetMeeting,
	} = useForm<UrlFormValues>({
		resolver: zodResolver(urlSchema),
		defaultValues: { url: "" },
	});
	const [qualifiedMsg, setQualifiedMsg] = useState(
		"Thank you for your interest. Based on your responses, there appears to be a strong potential fit. The next step is to schedule a meeting using the link below at a time that works best for you. We look forward to continuing the conversation and learning more about your goals."
	);
	const [unqualifiedMsg, setUnqualifiedMsg] = useState(
		"Thank you for taking the time to share your information. Based on your responses, it does not appear that our service is the right fit at this time. Out of respect for both of our time, a meeting will not be necessary. Please feel free to reach out in the future if circumstances change and there is better alignment."
	);

	const [fallbackQuestions, setFallbackQuestions] = useState<FallbackQuestion[]>([]);
	const fallbackCacheRef = useRef<FallbackQuestion[]>([]);
	const [fallbackLocked, setFallbackLocked] = useState(false);
	const [continueChat, setContinueChat] = useState<0 | 1>(0);
	const [finalResult, setFinalResult] = useState<any>(null);
	const [errorText, setErrorText] = useState("");

	const [uploads, setUploads] = useState<UploadItem[]>([]);
	const [uploadError, setUploadError] = useState("");
	const [uploading, setUploading] = useState(false);
	const [shouldPollDocStatus, setShouldPollDocStatus] = useState(false);
	const [processingProgress, setProcessingProgress] = useState(0);
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const completionTriggeredRef = useRef(false);
	const uploadAbortControllerRef = useRef<AbortController | null>(null);
	const cancelUploadRef = useRef(false);

	const [resetKnowledgeFlow, { isLoading: isResettingKnowledgeFlow }] = useKnowledgeFlowV2ResetMutation();
	const [isRestartModalOpen, setIsRestartModalOpen] = useState(false);

	const [defaultMutation] = useKnowledgeFlowMutation();
	const knowledgeFlow = customMutationFn || defaultMutation;
	const [getPresignedUrl] = useGetPresignedS3UrlMutation();
	const [processAgentDocuments] = useProcessAgentDocumentsMutation();
	const [upsertWebsite, { isLoading: isUpsertingWebsite }] = useUpsertWebsiteMutation();
	const { data: documentStatus, error: documentStatusError } = useCheckDocumentStatusQuery(agentId, {
		skip: !agentId || !open || !shouldPollDocStatus,
		pollingInterval: 3500,
	});

	const isBusy =
		isLoading ||
		uploading ||
		shouldPollDocStatus ||
		isUpsertingWebsite ||
		isResettingKnowledgeFlow ||
		externalLoading;
	const isAnyDisabled = isDisabled || isBusy;

	const handleRestartChat = async () => {
		setIsRestartModalOpen(false);
		setIsLoading(true);
		try {
			await resetKnowledgeFlow({
				agent_id: agentId,
				flow_nodes_catalog: FLOW_CATALOG_KEY,
			}).unwrap();

			// reset state
			setConversation([...INITIAL_MESSAGES]);
			setUserInput("");
			setLastSystemContext("");
			setShowUploadUI(false);
			setShowControllerUI(false);
			setShowWebsiteUI(false);
			setShowMeetingUI(false);
			setShowLeadMessageUI(false);
			setLeadMeetingValue("url", "");
			resetWebsite({ url: "" });
			resetMeeting({ url: "" });
			resetLeadMeeting({ url: "" });
			setFallbackQuestions([]);
			fallbackCacheRef.current = [];
			setFallbackLocked(false);
			setContinueChat(0);
			setFinalResult(null);
			setErrorText("");
			setUploads([]);
			setUploadError("");
			setUploading(false);
			setShouldPollDocStatus(false);
			setProcessingProgress(0);
			if (fileInputRef.current) fileInputRef.current.value = "";
			completionTriggeredRef.current = false;
			shouldScrollRef.current = false;

			// fetch initial message again
			void fetchInitialMessage();
		} catch (err) {
			toast.error(getErrorMessage(err));
		} finally {
			setIsLoading(false);
		}
	};

	// get uploaded file info from converstation, if availble in JSON parsable format
	const getUploadedFiles = (
		converstations: { user_msg?: string; system_msg: string }[]
	): {
		url: string;
		name: string;
		size: number;
	}[] => {
		const userMsgWithFileInfo = converstations?.find(
			(converstation) =>
				converstation?.user_msg &&
				converstation.user_msg.includes("proactifi.s3") &&
				converstation.user_msg.includes("amazonaws.com")
		)?.user_msg;

		let userMsgWithFileInfoObj: {
			url: string;
			name: string;
			size: number;
		}[] = [];

		try {
			userMsgWithFileInfoObj = JSON.parse(userMsgWithFileInfo ?? "");
		} catch (error) {
			void error;
			userMsgWithFileInfoObj = [];
		}
		return userMsgWithFileInfoObj;
	};
	// end get uploaded file info from converstation, if availble in JSON parsable format

	// Keep ref in sync with state
	useEffect(() => {
		conversationRef.current = conversation;
	}, [conversation]);

	useEffect(() => {
		if (open) {
			setConversation([...INITIAL_MESSAGES]);
			setUserInput("");
			setIsLoading(false);
			setIsInitialLoading(false);
			setLastSystemContext("");
			setShowUploadUI(false);
			setShowControllerUI(false);
			setShowWebsiteUI(false);
			setShowMeetingUI(false);
			setShowLeadMessageUI(false);
			setLeadMeetingValue("url", "");
			resetWebsite({ url: "" });
			resetMeeting({ url: "" });
			resetLeadMeeting({ url: "" });
			setFallbackQuestions([]);
			fallbackCacheRef.current = [];
			setFallbackLocked(false);
			setContinueChat(0);
			setFinalResult(null);
			setErrorText("");
			setUploads([]);
			setUploadError("");
			setUploading(false);
			setShouldPollDocStatus(false);
			setProcessingProgress(0);
			if (fileInputRef.current) fileInputRef.current.value = "";
			completionTriggeredRef.current = false;

			if (missingContext) {
				toast.error("Missing setup details. Please complete the previous steps.");
				return;
			}
			if (previousData && previousData.continue_chat === 1) {
				// Resuming -> allow scroll
				shouldScrollRef.current = true;
				const history: KnowledgeTurn[] = previousData.converstation.map((turn) => ({
					system_msg: turn.system_msg ?? "",
					user_msg: turn.user_msg ?? "",
				}));

				setConversation(history);

				if (Array.isArray(previousData.final_result?.fallback_questions)) {
					setFallbackQuestions(previousData.final_result.fallback_questions);
					fallbackCacheRef.current = previousData.final_result.fallback_questions;
					setFallbackLocked(true);
				}

				setFinalResult(previousData.final_result ?? null);
				setContinueChat(previousData.continue_chat === 1 ? 1 : 0);

				const uploadedFiles = getUploadedFiles(previousData.converstation); // get uploaded file info from converstation, if availble in JSON parsable format

				console.log(previousData.final_result.pdf_urls);
				if (previousData.final_result.pdf_urls.length) {
					const mappedUploads: UploadItem[] = previousData.final_result.pdf_urls.map((url, index) => {
						const uploadedFile = uploadedFiles.find((uploadedFile) => uploadedFile.url === url);
						const name = decodeURIComponent(url.split("/").pop() || `file-${index}.pdf`);

						return {
							id: url,
							file: new File([], name),
							name: uploadedFile?.name ?? name,
							size: uploadedFile?.size ?? 0,
							uploadStatus: "uploaded",
							processingStatus: "processed",
							progress: 100,
							url,
						};
					});
					console.log(mappedUploads);
					setUploads(mappedUploads.slice(0, MAX_FILES));
					setShowUploadUI(false);
				}
				// setUploads([]);
				// setShowUploadUI(true);
				setIsLoading(false);
				setIsInitialLoading(false);

				setUserInput("");
			} else {
				// Starting fresh -> NO auto scroll
				shouldScrollRef.current = false;
				void fetchInitialMessage();
			}
		}
	}, [open, previousData]);

	const messagesEndRef = useRef<HTMLDivElement>(null);
	// Ref to control auto-scrolling
	const shouldScrollRef = useRef(false);

	const scrollToBottom = () => {
		if (shouldScrollRef.current) {
			messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
		}
	};

	useEffect(() => {
		scrollToBottom();
	}, [conversation, uploads, errorText, isInitialLoading]);

	// Robust State Guard for Automation Safety
	useEffect(() => {
		if (uploads.length > MAX_FILES) {
			setUploadError(`You can upload up to ${MAX_FILES} files. Trimming extra files.`);
			setUploads((prev) => prev.slice(0, MAX_FILES));
		}
	}, [uploads.length]);

	useEffect(() => {
		if (!documentStatus || !shouldPollDocStatus) return;
		const normalizedStatus = (documentStatus.status || "").toLowerCase();
		const progressValue =
			typeof documentStatus.progress === "number"
				? Math.min(100, Math.max(0, Math.round(documentStatus.progress)))
				: undefined;

		if (normalizedStatus === "completed" || normalizedStatus === "partially_completed") {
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
	}, [documentStatus, shouldPollDocStatus]);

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

	// Removed auto-next useEffect to allow manual "Complete" action
	/*
	useEffect(() => {
		if (continueChat === 1 && (!previousData || previousData.continue_chat === 0)) {
			if (!completionTriggeredRef.current) {
				completionTriggeredRef.current = true;
				onNextStep?.(finalResult);
			}
		}
	}, [continueChat, finalResult, onNextStep, previousData]);
	*/

	const fetchInitialMessage = async () => {
		setIsInitialLoading(true);
		setErrorText("");
		try {
			const payload = {
				agent_id: agentId,
				flow_nodes_catalog: FLOW_CATALOG_KEY,
				industry: resolvedIndustry,
				sub_industry: resolvedSubIndustry,
				messages: INITIAL_MESSAGES,
				fallback_questions: [],
			};
			const res = await knowledgeFlow(payload).unwrap();
			applyResponse(res, INITIAL_MESSAGES);
		} catch (err) {
			setErrorText(getErrorMessage(err));
		} finally {
			setIsInitialLoading(false);
		}
	};

	const applyResponse = (res: any, fallbackConversation: KnowledgeTurn[]) => {
		const data = res?.data ?? res ?? {};
		const aiResponse = data?.aiResponse ?? data ?? {};

		const baseConversation: KnowledgeTurn[] = Array.isArray(data?.updated_converstation)
			? (data.updated_converstation as KnowledgeFlowMessage[]).map((turn) => ({ ...turn }))
			: fallbackConversation.map((turn) => ({ ...turn }));

		// Use ref to check against current conversation state to avoid stale closure issues
		const currentConversation = conversationRef.current;

		const mergedFromPrevious = baseConversation.map((turn) => {
			const match = currentConversation.find(
				(prev) => (prev.raw_system_msg || prev.system_msg || "").trim() === (turn.system_msg || "").trim()
			);
			if (match?.msg_2 || match?.msg_3) {
				// Prevent combining logic for display to avoid duplication
				// const combinedPrev = combineMessages(match.raw_system_msg || match.system_msg, match.msg_2);
				return {
					...turn,
					system_msg: match.system_msg || turn.system_msg,
					raw_system_msg: match.raw_system_msg || turn.system_msg,
					msg_2: match.msg_2,
					msg_3: match.msg_3,
					user_msg: turn.user_msg,
					// Preserve fallback data from previous local state if exists
					fallback_questions_data: match.fallback_questions_data,
				};
			}
			// Also preserve if no msg_2 but fallback exists
			if (match?.fallback_questions_data) {
				return {
					...turn,
					fallback_questions_data: match.fallback_questions_data,
				};
			}
			return turn;
		});

		// 1. Determine which questions to attach to THIS turn (Display Logic)
		let questionsToDisplay: FallbackQuestion[] = [];
		if (
			Boolean(aiResponse.show_fallback_ui) &&
			Array.isArray(aiResponse.fallback_questions) &&
			aiResponse.fallback_questions.length > 0
		) {
			questionsToDisplay = aiResponse.fallback_questions;
		}

		// Fix: If the user has already saved the fallback questions, do NOT attach them to subsequent new messages.
		const hasCompletedFallback = mergedFromPrevious.some(
			(turn) => (turn.user_msg || "").trim().toLowerCase() === "save & continue"
		);
		if (hasCompletedFallback) {
			questionsToDisplay = [];
		}

		// 2. Update Cache (Payload Logic - keeps latest known set for submitting back)
		// We use either the current response's questions OR the final result's questions.
		// Note: We do NOT use the cache to populate 'questionsToDisplay' to avoid propagating old questions to new messages.
		let questionsForCache = fallbackCacheRef.current;
		if (questionsToDisplay.length > 0) {
			questionsForCache = questionsToDisplay;
		} else if (
			Array.isArray(data?.final_result?.fallback_questions) &&
			data.final_result.fallback_questions.length > 0
		) {
			questionsForCache = data.final_result.fallback_questions;
		}
		fallbackCacheRef.current = questionsForCache;

		// Issue 2 Fix: Do not combine messages. Keep them separate.
		// const combinedMsg = combineMessages(aiResponse.msg, aiResponse.msg_2);
		const isLeadMsgUI = Boolean(aiResponse.show_lead_message_ui);
		const newMsg1 = aiResponse.msg;
		const newMsg2 = isLeadMsgUI ? null : aiResponse.msg_2;
		const newMsg3 = isLeadMsgUI ? null : aiResponse.msg_3;
		const hasNewMessage = newMsg1 || newMsg2 || newMsg3;

		if (hasNewMessage) {
			if (mergedFromPrevious.length) {
				const lastIdx = mergedFromPrevious.length - 1;
				const lastTurn = mergedFromPrevious[lastIdx];
				// Check if we are updating the last turn or adding a new one
				// We compare against the raw system message we just received
				if ((lastTurn.raw_system_msg || lastTurn.system_msg || "").trim() === (newMsg1 || "").trim()) {
					mergedFromPrevious[lastIdx] = {
						...lastTurn,
						system_msg: newMsg1 || lastTurn.system_msg,
						raw_system_msg: newMsg1 || lastTurn.system_msg,
						msg_2: newMsg2,
						msg_3: newMsg3,
						// If this response brought fallback questions, attach them here. Otherwise keep existing.
						fallback_questions_data:
							questionsToDisplay.length > 0 ? questionsToDisplay : lastTurn.fallback_questions_data,
					};
				} else {
					mergedFromPrevious.push({
						system_msg: newMsg1,
						raw_system_msg: newMsg1,
						msg_2: newMsg2,
						msg_3: newMsg3,
						fallback_questions_data: questionsToDisplay.length > 0 ? questionsToDisplay : undefined,
					});
				}
			} else {
				mergedFromPrevious.push({
					system_msg: newMsg1,
					raw_system_msg: newMsg1,
					msg_2: newMsg2,
					msg_3: newMsg3,
					fallback_questions_data: questionsToDisplay.length > 0 ? questionsToDisplay : undefined,
				});
			}
			// Use msg1 as the context for fallback logic if needed
			setLastSystemContext(newMsg1 ? combineMessages(newMsg1, newMsg2, newMsg3) : "");
		} else {
			// If no new message but we have fallback questions (edge case), attach to last system message
			if (questionsToDisplay.length > 0 && mergedFromPrevious.length > 0) {
				const lastIdx = mergedFromPrevious.length - 1;
				mergedFromPrevious[lastIdx] = {
					...mergedFromPrevious[lastIdx],
					fallback_questions_data: questionsToDisplay,
				};
			}
		}

		setConversation(mergedFromPrevious);
		setShowUploadUI(Boolean(aiResponse.show_upload_ui));
		setShowControllerUI(Boolean(aiResponse.show_controller_ui));
		setShowWebsiteUI(Boolean(aiResponse.show_website_ui));
		setShowMeetingUI(Boolean(aiResponse.show_meeting_ui));
		setShowLeadMessageUI(Boolean(aiResponse.show_lead_message_ui));
		setFallbackQuestions(questionsForCache);
		const continueValue = aiResponse.continue_chat === 1 ? 1 : 0;
		setContinueChat(continueValue);
		setFinalResult(data?.final_result ?? aiResponse.final_result ?? null);

		const hasSavedFallback = mergedFromPrevious.some(
			(turn) => (turn.user_msg || "").trim().toLowerCase() === "save & continue"
		);
		if (hasSavedFallback || (questionsForCache.length > 0 && (continueValue === 1 || fallbackLocked))) {
			setFallbackLocked(true);
		}
	};

	const findLastSystemContext = (history: KnowledgeTurn[]) => {
		if (lastSystemContext) return lastSystemContext;
		for (let i = history.length - 1; i >= 0; i -= 1) {
			if (history[i].system_msg) return history[i].system_msg ?? "";
		}
		return "";
	};

	const mergeUserResponse = (history: KnowledgeTurn[], response: string) => {
		const updated = history.map((turn) => ({ ...turn }));
		const latestSystem = findLastSystemContext(updated);

		for (let i = updated.length - 1; i >= 0; i -= 1) {
			const turn = updated[i];
			if (turn.system_msg && (!turn.user_msg || turn.user_msg.trim() === "")) {
				updated[i] = { ...turn, system_msg: turn.system_msg || latestSystem, user_msg: response };
				return updated;
			}
		}

		updated.push({ system_msg: latestSystem, user_msg: response });
		return updated;
	};

	const buildPayloadMessages = (turns: KnowledgeTurn[]): KnowledgeFlowMessage[] =>
		turns.map((turn) => ({
			system_msg: combineMessages(turn.raw_system_msg || turn.system_msg, turn.msg_2, turn.msg_3),
			user_msg: turn.user_msg ?? "",
		}));

	const sendConversation = async (reply: string, opts?: { includeFallback?: boolean }) => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		if (missingContext) {
			toast.error("Missing setup details. Please complete the previous steps.");
			return false;
		}
		if (isBusy || continueChat === 1) return false;
		let trimmed = reply.trim();
		if (!trimmed) return false;

		// Intelligently normalize domains without protocol into full URLs
		const domainRegex = /(^|\s)([\w.-]+\.[a-zA-Z]{2,6}(?:\:\d{1,5})?(?:\/[^\s]*)?)(\s|$)/gi;
		trimmed = trimmed.replace(domainRegex, (match, prefix, word, suffix) => {
			if (/^https?:\/\//i.test(word)) {
				return match;
			}
			return `${prefix}https://${word}${suffix}`;
		});

		const previousConversation = conversation.map((turn) => ({ ...turn }));
		setIsLoading(true);
		setErrorText("");
		setUserInput("");

		const mergedConversation = mergeUserResponse(conversation, trimmed);
		setConversation(mergedConversation);

		try {
			let fallbackPayload: FallbackQuestion[] = [];
			if (opts?.includeFallback) {
				fallbackPayload = fallbackQuestions;
				fallbackCacheRef.current = fallbackQuestions;
			} else if (fallbackLocked && fallbackCacheRef.current.length > 0) {
				fallbackPayload = fallbackCacheRef.current;
			}

			const payload = {
				agent_id: agentId,
				flow_nodes_catalog: FLOW_CATALOG_KEY,
				industry: resolvedIndustry,
				sub_industry: resolvedSubIndustry,
				messages: buildPayloadMessages(mergedConversation),
				fallback_questions: fallbackPayload,
			};
			const res = await knowledgeFlow(payload).unwrap();
			applyResponse(res, mergedConversation);
			if (opts?.includeFallback) {
				setFallbackLocked(true);
			}
			return true;
		} catch (err) {
			setErrorText(getErrorMessage(err));
			setConversation(previousConversation);
			setUserInput(reply);
		} finally {
			setIsLoading(false);
		}
		return false;
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		void sendConversation(userInput);
	};

	const validateFile = (file: File) => {
		const ext = file.name.split(".").pop()?.toLowerCase();

		// 1. Strict Extension Check
		if (!ext || !ACCEPTED_EXTENSIONS.includes(ext)) {
			return `Unsupported file type: ${file.name}. Supported formats: ${ACCEPTED_EXTENSIONS.join(", ").toUpperCase()}.`;
		}

		// 2. MIME Type Check (Block common non-document types like images)
		if (file.type && !ACCEPTED_MIME_TYPES.includes(file.type) && !file.type.startsWith("application/")) {
			return `Invalid file format: ${file.name}.`;
		}
		// 3. Size Check
		if (file.size > MAX_FILE_SIZE) {
			return `${file.name} exceeds the ${formatMaxSize()} size limit.`;
		}

		return null;
	};

	const processFiles = (list: File[]) => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		if (fileInputRef.current) fileInputRef.current.value = "";
		if (!list.length) return;

		const getBaseName = (name: string) => name.replace(/\.[^.]+$/, "").toLowerCase();

		setUploads((prev) => {
			const currentBaseNames = new Set(prev.map((u) => getBaseName(u.name)));
			const validNewFiles: File[] = [];
			let errorMessage = "";

			for (const file of list) {
				const baseName = getBaseName(file.name);
				if (currentBaseNames.has(baseName)) {
					errorMessage = errorMessage || `Duplicate files with the same name are not allowed: ${file.name}`;
					continue;
				}

				const validation = validateFile(file);
				if (validation) {
					errorMessage = errorMessage || validation;
					continue;
				}

				if (prev.length + validNewFiles.length >= MAX_FILES) {
					errorMessage = errorMessage || `You can upload up to ${MAX_FILES} files. Remove some to continue.`;
					break; // Strictly stop adding more
				}

				currentBaseNames.add(baseName);
				validNewFiles.push(file);
			}

			if (errorMessage) {
				setTimeout(() => setUploadError(errorMessage), 0);
			} else if (validNewFiles.length > 0) {
				setTimeout(() => setUploadError(""), 0);
			}

			if (validNewFiles.length === 0) return prev;

			const newItems: UploadItem[] = validNewFiles.map((file) => ({
				id: `${file.name}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
				file,
				name: file.name,
				size: file.size,
				uploadStatus: "pending",
				processingStatus: "idle",
				progress: 0,
			}));

			return [...prev, ...newItems];
		});
	};

	const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
		if (continueChat === 1) return;
		const list = event.target.files ? Array.from(event.target.files) : [];
		processFiles(list);
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		e.stopPropagation();
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		e.stopPropagation();
		if (continueChat === 1) return;
		const list = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
		processFiles(list);
	};

	const removeUpload = (id: string) => {
		if (uploading || isLoading) return;
		setUploads((prev) => prev.filter((u) => u.id !== id));
	};

	const uploadPendingFiles = async (): Promise<
		{
			url: string;
			name: string;
			size: number;
		}[]
	> => {
		if (!uploads.length) return [];
		setUploading(true);

		const completed: {
			url: string;
			name: string;
			size: number;
		}[] = [];

		try {
			uploadAbortControllerRef.current = new AbortController();
			for (const item of uploads) {
				if (item.uploadStatus === "uploaded" && item.url) {
					completed.push({
						url: item.url,
						name: item.name,
						size: item.size,
					});
					continue;
				}

				setUploads((prev) =>
					prev.map((u) =>
						u.id === item.id
							? {
									...u,
									uploadStatus: "uploading",
									progress: 20,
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
					headers: { "Content-Type": item.file.type || "application/octet-stream" },
					body: item.file,
					signal: uploadAbortControllerRef.current?.signal,
				});

				if (!uploadRes.ok) throw new Error(`Upload failed for ${item.name}`);

				setUploads((prev) =>
					prev.map((u) =>
						u.id === item.id ? { ...u, uploadStatus: "uploaded", progress: 100, url: publicUrl } : u
					)
				);

				completed.push({
					url: publicUrl,
					name: item.name,
					size: item.size,
				});
			}

			return Array.from(new Set(completed));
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
			uploadAbortControllerRef.current = null;
		}
	};

	const handleCancelUpload = () => {
		cancelUploadRef.current = true;
		// Do NOT cancel the running API request
		// Only reset UI state so user can start upload again
		setUploads([]);
		setUploadError("");
		setUploading(false);
		setProcessingProgress(0);
		setShouldPollDocStatus(false);

		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const handleUploadAndSend = async () => {
		if (continueChat === 1) return;

		// reset cancel flag for new upload session
		cancelUploadRef.current = false;

		if (missingContext) {
			toast.error("Missing setup details. Please complete the previous steps.");
			return;
		}

		// ROBUST VALIDATION LAYER
		if (!uploads.length) {
			setUploadError("Please add at least one file (PDF, DOC, DOCX).");
			return;
		}

		if (uploads.length > MAX_FILES) {
			setUploadError(`You can upload up to ${MAX_FILES} files. Remove some to continue.`);
			return;
		}

		const getBaseName = (name: string) => name.replace(/\.[^.]+$/, "").toLowerCase();
		const baseNames = uploads.map((u) => getBaseName(u.name));
		const uniqueBaseNames = new Set(baseNames);

		if (uniqueBaseNames.size !== uploads.length) {
			setUploadError("Duplicate files with the same name are not allowed. Please remove duplicates.");
			return;
		}

		if (!agentId) {
			setUploadError("Agent id missing in URL.");
			return;
		}

		try {
			setUploadError("");
			setProcessingProgress(0);

			const documents = await uploadPendingFiles();

			// If user cancelled while upload was in progress
			if (cancelUploadRef.current) return;
			if (!documents.length) {
				throw new Error("No files uploaded. Please try again.");
			}

			await processAgentDocuments({
				agentId,
				documents: documents.map((document) => document.url),
			}).unwrap();

			setUploads((prev) =>
				prev.map((u) => ({ ...u, processingStatus: "processing", processingError: undefined }))
			);
			setShouldPollDocStatus(true);

			// Prevent success message after cancel
			if (cancelUploadRef.current) return;

			await sendConversation(JSON.stringify(documents));
		} catch (err) {
			setErrorText(getErrorMessage(err));
		}
	};

	const renderUploads = () => {
		if (!uploads.length) return null;
		const processingLabel =
			processingProgress > 0
				? `Processing… ${processingProgress}%${
						typeof documentStatus?.completed === "number" &&
						typeof documentStatus?.total_documents === "number"
							? ` (${documentStatus.completed}/${documentStatus.total_documents} files)`
							: ""
					}`
				: "";

		return (
			<div className="mt-3 space-y-1.5">
				{uploads.slice(0, MAX_FILES).map((file) => {
					const progress = file.uploadStatus === "uploaded" ? 100 : file.progress || 0;
					const statusText =
						file.uploadStatus === "uploaded"
							? "Upload complete"
							: file.uploadStatus === "uploading"
								? "Uploading…"
								: file.uploadStatus === "pending"
									? "Ready to upload"
									: "Upload failed";

					const progressColor =
						file.uploadStatus === "error"
							? "bg-[var(--error-500)]"
							: file.uploadStatus === "uploaded"
								? "bg-[var(--brand-600)]"
								: "bg-[var(--brand-600)]";

					return (
						<div
							key={file.id}
							className="message-box border !border-[#E9EAEB] dark:!border-gray-600 bg-white dark:bg-gray-900 !p-3 !pt-1.5"
						>
							<div className="flex items-start gap-3">
								<img src="/images/icons/pdf-file.svg" alt="File icon" className="w-10 h-auto" />
								<div className="flex flex-col w-full flex-1 max-w-[calc(100%-52px)]">
									<div className="flex flex-wrap items-center relative pr-10 min-h-10">
										<div className="flex flex-col gap-1 w-full">
											<span className="text-gray-700 dark:text-white text-sm leading-[20px] font-medium !truncate">
												{file.name}
											</span>
											<span className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-sm leading-[16px] text-gray-600 dark:text-gray-300">
												<span className="pr-2.5 mr-1.5 relative before:absolute before:top-1/2 before:right-0 before:-translate-y-1/2 before:h-3 before:w-0.5 before:border-r-1 before:border-r-gray-300">
													File size : {formatFileSize(file.size)}
												</span>
												<span
													className={`inline-flex items-center font-medium gap-1 ${
														file.uploadStatus === "pending"
															? ""
															: file.uploadStatus === "error"
																? "text-[var(--error-600)]"
																: "text-[var(--success-600)]"
													}`}
												>
													{file.uploadStatus === "uploaded" && (
														<img
															src="/images/icons/check-circle.svg"
															alt="loading"
															className="inline-block w-4 h-4"
														/>
													)}
													{file.uploadStatus === "pending" && (
														<CloudUpload
															size={16}
															className="text-gray-400 dark:text-gray-500"
														/>
													)}
													{statusText}
												</span>
											</span>
										</div>
										{!isBusy && file.uploadStatus !== "uploading" && (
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
									<div className="w-full mt-0.75 relative pr-11 pt-1.5">
										<div className="w-full h-2 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
											<div
												className={`${progressColor} h-full rounded-full transition-all duration-300`}
												style={{ width: `${progress}%` }}
											/>
										</div>
										<span className="absolute top-0 right-0 w-11 text-gray-700 dark:text-gray-200 text-sm leading-[16px] font-medium text-right">
											{`${progress}%`}
										</span>
									</div>
									{processingLabel && file.processingStatus === "processing" && (
										<p className="text-xs text-gray-700 mt-2">{processingLabel}</p>
									)}
									{file.processingStatus === "processed" && (
										<p className="text-xs text-emerald-600 mt-2">Processed successfully</p>
									)}
									{(file.error || file.processingError) && (
										<p className="text-xs text-[var(--error-600)] mt-2">
											{file.error || file.processingError}
										</p>
									)}
								</div>
							</div>
						</div>
					);
				})}
			</div>
		);
	};

	const handleFallbackChange = (
		turnIndex: number,
		questionIndex: number,
		key: "label" | "question",
		value: string
	) => {
		setConversation((prev) => {
			const updated = [...prev];
			const turn = { ...updated[turnIndex] };
			if (turn.fallback_questions_data) {
				const newQuestions = turn.fallback_questions_data.map((q, i) =>
					i === questionIndex ? { ...q, [key]: value } : q
				);
				turn.fallback_questions_data = newQuestions;
				// Also update global state for consistency if it's the latest
				setFallbackQuestions(newQuestions);
				fallbackCacheRef.current = newQuestions;
			}
			updated[turnIndex] = turn;
			return updated;
		});
	};

	const handleSaveFallbackQuestions = async () => {
		if (!fallbackQuestions.length || fallbackLocked || isBusy) return;
		await sendConversation("save & continue", { includeFallback: true });
	};

	const lastMsg2 = useMemo(() => {
		for (let i = conversation.length - 1; i >= 0; i--) {
			if (conversation[i].msg_2) return conversation[i].msg_2;
		}
		return null;
	}, [conversation]);

	const visibleConversationItems = conversation
		.map((turn, index) => ({ turn, index }))
		.filter(({ turn }) => (turn.system_msg && turn.system_msg.trim()) || (turn.user_msg && turn.user_msg.trim()));
	const canSend = !isBusy && continueChat === 0;

	const isInteractiveUiActive =
		showWebsiteUI ||
		showMeetingUI ||
		showUploadUI ||
		showControllerUI ||
		showLeadMessageUI ||
		(!fallbackLocked && fallbackQuestions.length > 0);

	return (
		<Dialog
			open={open}
			onClose={(_, reason) => {
				if (reason === "backdropClick" || reason === "escapeKeyDown") return;
				onClose();
			}}
			disableEscapeKeyDown
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1060px",
					borderRadius: "14px",
				},
			}}
		>
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2 relative pr-12">
				Instruct your AI Agent
				{stepLabels.length > 0 && (
					<span className="step-text text-gray-500 dark:text-gray-300 text-xs font-medium">
						Step {currentStepIndex + 1}/{stepLabels.length}
					</span>
				)}
				<IconButton
					aria-label="close"
					onClick={onClose}
					disabled={isAnyDisabled}
					sx={{
						position: "absolute",
						right: 8,
						top: 8,
						color: (theme) => theme.palette.grey[500],
					}}
				>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<DialogContent className="space-y-5">
				<span>Follow the steps below to configure your agent</span>
				<div className="agentCreate-steps mt-4 !mb-0 pb-2.5 !justify-start [&_.agentCreate-steps]:!mb-0">
					<WorkflowStepper
						steps={stepLabels || DEFAULT_STEP_LABELS}
						currentStepIndex={currentStepIndex ?? 4}
					/>
				</div>

				<div className="n-border-box">
					<div className="ai-chat-container">
						{(isInitialLoading || externalLoading) && conversation.length === 0 ? (
							<div className="flex justify-center py-8 w-full">
								<CircularProgress size={32} />
							</div>
						) : (
							!isInitialLoading &&
							!visibleConversationItems.length && (
								<p className="text-sm text-gray-600">Waiting for the first response…</p>
							)
						)}

						{visibleConversationItems.map(({ turn, index: originalIndex }, index) => {
							const isLastItem = index === visibleConversationItems.length - 1;
							// Deduplicate msg_2: If we are showing the Upload UI for the last item,
							// the Upload UI block (rendered below) handles msg_2. We hide it here.
							const hasMsg2 = !!turn.msg_2 && !(isLastItem && showUploadUI);
							const hasMsg3 = !!turn.msg_3;

							// Helper to render controller/fallback at the correct place
							const renderExtras = (isLastMessageInTurn: boolean) => {
								if (!isLastMessageInTurn) return null;
								return (
									<>
										{turn.user_msg &&
											turn.user_msg.includes("proactifi.s3") &&
											turn.user_msg.includes("amazonaws.com") &&
											uploads &&
											uploads.length > 0 &&
											renderUploadedFiles(uploads)}
										{/* UPLOAD UI INJECTED HERE — same bubble as system_msg */}
										{isLastItem && showUploadUI && (
											<div className="mt-4">
												{lastMsg2 && (
													<div className="mb-2">
														<ReactMarkdown
															remarkPlugins={[remarkGfm]}
															components={{
																a: LocalLinkPreviewRenderer,
															}}
														>
															{lastMsg2}
														</ReactMarkdown>
													</div>
												)}
												{renderUploads()}

												{uploading ? (
													<button
														type="button"
														onClick={handleCancelUpload}
														className="w-full text-center text-red-600 font-medium text-sm hover:underline"
														disabled={isAnyDisabled}
													>
														Cancel upload
													</button>
												) : (
													<>
														{/* UPLOAD DROP ZONE */}
														<label
															className="upload-box v3 mt-1.5 first:mt-0 cursor-pointer"
															onDragOver={handleDragOver}
															onDrop={handleDrop}
														>
															<input
																type="file"
																multiple
																accept={ACCEPT_STRING}
																ref={fileInputRef}
																onChange={handleFileSelection}
																disabled={isAnyDisabled || continueChat === 1}
																className="upload-input"
															/>
															<div className="inner-box">
																<span className="ico">
																	<CloudUpload size={20} />
																</span>
																<span className="tl">
																	<span>Click to upload</span> or drag and drop
																</span>
																<span className="txt-msg">
																	{ACCEPTED_EXTENSIONS.join(", ").toUpperCase()} (max.{" "}
																	{formatMaxSize()})
																</span>
															</div>
														</label>
														{uploadError && (
															<p className="text-sm text-red-500 mt-2">{uploadError}</p>
														)}
														<div className="flex flex-col gap-2 mt-1.5">
															{uploads.length > 0 && (
																<button
																	type="button"
																	className={`site-btn md w-full ${isAnyDisabled && !uploading ? "opacity-60 cursor-not-allowed" : ""}`}
																	onClick={handleUploadAndSend}
																	disabled={isAnyDisabled || continueChat === 1}
																>
																	{uploading ? "Uploading..." : "Upload File"}
																</button>
															)}

															<button
																type="button"
																className={`text-btn w-full ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
																onClick={() => sendConversation("skip")}
																disabled={isAnyDisabled || continueChat === 1}
															>
																Skip step
															</button>
														</div>
													</>
												)}
											</div>
										)}
										{turn.fallback_questions_data && turn.fallback_questions_data.length > 0 && (
											<div className="space-y-4 mt-4 text-left">
												<p>
													{fallbackLocked
														? "Your saved fallback questions:"
														: "Review and edit your fallback questions below."}
												</p>
												<div className="space-y-4">
													{turn.fallback_questions_data.map((question, qIndex) => (
														<div
															key={question.id}
															className="rounded-lg bg-white border border-gray-200 dark:bg-gray-900 dark:border-gray-700 p-4 shadow-sm space-y-3"
														>
															{fallbackLocked ? (
																<>
																	<label htmlFor="" className="field-label">
																		{question.label}
																	</label>
																	<p className="text-sm text-gray-700 dark:text-gray-300">
																		{question.question}
																	</p>
																</>
															) : (
																<>
																	<input
																		value={question.label}
																		onChange={(e) =>
																			handleFallbackChange(
																				originalIndex,
																				qIndex,
																				"label",
																				e.target.value
																			)
																		}
																		className="field"
																		placeholder="Category Label (e.g., Budget)"
																		disabled={isAnyDisabled || continueChat === 1}
																	/>
																	<textarea
																		value={question.question}
																		onChange={(e) =>
																			handleFallbackChange(
																				originalIndex,
																				qIndex,
																				"question",
																				e.target.value
																			)
																		}
																		className="field !h-[96px]"
																		placeholder="Draft the question..."
																		rows={2}
																		disabled={isAnyDisabled || continueChat === 1}
																	/>
																</>
															)}
														</div>
													))}
												</div>
												{!fallbackLocked && (
													<div className="flex justify-start mt-2">
														<button
															type="button"
															className={`site-btn w-full ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
															onClick={handleSaveFallbackQuestions}
															disabled={continueChat === 1 || isAnyDisabled}
														>
															Save & Continue
														</button>
													</div>
												)}
											</div>
										)}
										{/* CONTROLLER UI INJECTED HERE */}
										{isLastItem && showControllerUI && (
											<div className="w-full max-w-[130px] mt-4 relative">
												<TextField
													select
													size="small"
													fullWidth
													onChange={(e) => {
														if (e.target.value) {
															void sendConversation(e.target.value);
														}
													}}
													disabled={isAnyDisabled || continueChat === 1}
													defaultValue="Select"
													value="Select"
													className="field"
												>
													<MenuItem value="Select" disabled>
														Select
													</MenuItem>
													<MenuItem value="ON">ON</MenuItem>
													<MenuItem value="OFF">OFF</MenuItem>
												</TextField>
											</div>
										)}

										{/* WEBSITE UI INJECTED HERE */}
										{isLastItem && showWebsiteUI && (
											<form
												className="flex flex-col mt-4"
												onSubmit={handleWebsiteSubmit(async (data) => {
													try {
														await upsertWebsite({
															agent_id: agentId,
															url: data.url,
														}).unwrap();
													} catch (err) {
														console.error("Failed to start website scrape:", err);
														// Optionally show a toast, but usually we just proceed quietly
														// toast.error("Failed to initialize website scraping.");
													}
													sendConversation(data.url);
												})}
											>
												{/* <span className="text-md leading-1.5 text-gray-900 dark:text-white font-bold mb-1.25">
													Please paste your website link below to continue.
												</span> */}
												<div className="flex flex-wrap border border-gray-300 dark:border-gray-600 rounded-lg bg-[var(--background)] mb-1.5 last:mb-0">
													<span className="inline-flex items-center text-nowrap text-gray-600 dark:text-gray-100 text-md leading-1.5 px-4 border-r border-r-[var(--gray-300)] dark:border-r-[var(--gray-600)]">
														Insert link
													</span>
													<div className="w-full flex-1">
														<TextField
															fullWidth
															size="small"
															placeholder="https://example.com"
															{...registerWebsite("url")}
															error={!!websiteErrors.url}
															helperText={websiteErrors.url?.message}
															disabled={isAnyDisabled || continueChat === 1}
															className="field md no-border [&_fieldset]:!border-0 [&_.MuiFormHelperText-root.Mui-error]:!hidden"
														/>
													</div>
												</div>
												{websiteErrors.url && (
													<span className="field-error !mb-1.5 !-mt-1">
														{websiteErrors.url.message}
													</span>
												)}
												<button
													type="submit"
													className={`site-btn white-fill w-full mb-1.5 last:mb-0 ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
													disabled={isAnyDisabled || continueChat === 1}
												>
													{isUpsertingWebsite ? (
														<span className="w-4 h-4 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
													) : null}
													Save & Continue
												</button>

												<div className="flex flex-wrap justify-center">
													<button
														type="button"
														className={`text-btn ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
														onClick={() => {
															resetWebsite();
															sendConversation("skip");
														}}
														disabled={isAnyDisabled || continueChat === 1}
													>
														Skip step
													</button>
												</div>
											</form>
											// <form
											// 	className="w-full mt-4 space-y-3"
											// 	onSubmit={handleWebsiteSubmit(async (data) => {
											// 		try {
											// 			const res = await upsertWebsite({
											// 				agent_id: agentId,
											// 				url: data.url,
											// 			}).unwrap();
											// 			if (res?.data?.jobId) {
											// 				onWebsiteScrapeStarted?.(res.data.jobId);
											// 			}
											// 		} catch (err) {
											// 			console.error("Failed to start website scrape:", err);
											// 			// Optionally show a toast, but usually we just proceed quietly
											// 			// toast.error("Failed to initialize website scraping.");
											// 		}
											// 		sendConversation(data.url);
											// 	})}
											// >
											// 	<TextField
											// 		fullWidth
											// 		size="small"
											// 		placeholder="https://example.com"
											// 		{...registerWebsite("url")}
											// 		error={!!websiteErrors.url}
											// 		helperText={websiteErrors.url?.message}
											// 		disabled={isLoading || continueChat === 1}
											// 		className="field"
											// 	/>
											// 	<div className="flex flex-col gap-2">
											// 		<button
											// 			type="submit"
											// 			className="site-btn w-full flex items-center justify-center gap-2"
											// 			disabled={isLoading || continueChat === 1 || isUpsertingWebsite}
											// 		>
											// 			{isUpsertingWebsite ? (
											// 				<span className="w-4 h-4 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
											// 			) : null}
											// 			Save & Continue
											// 		</button>
											// 		<button
											// 			type="button"
											// 			className="site-btn border-btn gray v2 w-full"
											// 			onClick={() => {
											// 				resetWebsite();
											// 				sendConversation("skip");
											// 			}}
											// 			disabled={isLoading || continueChat === 1 || isUpsertingWebsite}
											// 		>
											// 			Skip
											// 		</button>
											// 	</div>
											// </form>
										)}

										{/* MEETING UI INJECTED HERE */}
										{isLastItem && showMeetingUI && (
											<>
												<form
													className="flex flex-col mt-4"
													onSubmit={handleMeetingSubmit((data) => {
														setLeadMeetingValue("url", data.url);
														sendConversation(data.url);
													})}
												>
													<span className="text-md leading-1.5 text-gray-900 dark:text-white font-bold mb-1.25">
														Please paste your link below to continue.
													</span>
													<div className="flex flex-wrap border border-gray-300 dark:border-gray-600 rounded-lg bg-[var(--background)] mb-1.5 last:mb-0">
														<span className="inline-flex items-center text-nowrap text-gray-600 dark:text-gray-100 text-md leading-1.5 px-4 border-r border-r-[var(--gray-300)] dark:border-r-[var(--gray-600)]">
															Insert link
														</span>
														<div className="w-full flex-1">
															<TextField
																fullWidth
																size="small"
																placeholder="Put your link here"
																{...registerMeeting("url")}
																error={!!meetingErrors.url}
																helperText={meetingErrors.url?.message}
																disabled={isAnyDisabled || continueChat === 1}
																className="field md no-border [&_fieldset]:!border-0 [&_.MuiFormHelperText-root.Mui-error]:!hidden"
															/>
														</div>
													</div>
													{meetingErrors.url && (
														<span className="field-error !mb-1.5 !-mt-1">
															{meetingErrors.url.message}
														</span>
													)}
													<button
														type="submit"
														className={`site-btn white-fill w-full mb-1.5 last:mb-0 ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
														disabled={isAnyDisabled || continueChat === 1}
													>
														Save & Continue
													</button>

													<div className="flex flex-wrap justify-center">
														<button
															type="button"
															className={`text-btn ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
															onClick={() => {
																resetMeeting();
																sendConversation("skip");
															}}
															disabled={isAnyDisabled || continueChat === 1}
														>
															Skip step
														</button>
													</div>
												</form>
												{/* <form
												className="w-full mt-4 space-y-3"
												onSubmit={handleMeetingSubmit((data) => {
													setLeadMeetingValue("url", data.url);
													sendConversation(data.url);
												})}
											>
												<TextField
													fullWidth
													size="small"
													placeholder="https://calendly.com/your-link"
													{...registerMeeting("url")}
													error={!!meetingErrors.url}
													helperText={meetingErrors.url?.message}
													disabled={isLoading || continueChat === 1}
													className="field"
												/>
												<div className="flex flex-col gap-2">
													<button
														type="submit"
														className="site-btn w-full"
														disabled={isLoading || continueChat === 1}
													>
														Save & Continue
													</button>
													<button
														type="button"
														className="site-btn border-btn gray v2 w-full"
														onClick={() => {
															resetMeeting();
															sendConversation("skip");
														}}
														disabled={isLoading || continueChat === 1}
													>
														Skip
													</button>
												</div>
											</form> */}
											</>
										)}

										{/* LEAD MESSAGE UI INJECTED HERE */}
										{isLastItem && showLeadMessageUI && (
											<form
												className="w-full mt-4 first:mt-0 space-y-4 text-left"
												onSubmit={handleLeadMeetingSubmit((data) => {
													let finalMessage = `**Qualified lead:**\n${qualifiedMsg}\n\n`;
													if (data.url && data.url.trim()) {
														// finalMessage += `Book a meeting:${data.url}\n\n---\n\n`;
														finalMessage += `Book a meeting:${data.url}\n\n\n`;
													}
													finalMessage += `**Unqualified lead:**\n${unqualifiedMsg}`;

													sendConversation(finalMessage);
												})}
											>
												<p>
													Below are responses for you may use as-is. Alternatively you may
													customize the message to match your brand voice, optimize for
													conversion, etc.
													<br />
													<strong>
														Note: All messages can be edited before or after deployment.
													</strong>
												</p>
												<div className="space-y-3">
													<div>
														<label className="block text-md leading-1.5 text-gray-900 dark:text-white font-bold mb-1">
															Message sent to a Qualified Lead
														</label>
														<TextField
															fullWidth
															multiline
															minRows={3}
															size="small"
															value={qualifiedMsg}
															onChange={(e) => setQualifiedMsg(e.target.value)}
															disabled={isAnyDisabled || continueChat === 1}
															className="field md-multiline"
														/>
													</div>

													<div>
														<label className="block text-md leading-1.5 text-gray-900 dark:text-white font-bold mb-1">
															Meeting/Website link sent to Qualified Lead
														</label>
														<div className="flex flex-wrap border border-gray-300 dark:border-gray-600 rounded-lg bg-[var(--background)] mb-1.5 last:mb-0">
															<span className="inline-flex items-center text-nowrap text-gray-600 dark:text-gray-100 text-md leading-1.5 px-4 border-r border-r-[var(--gray-300)] dark:border-r-[var(--gray-600)]">
																Insert link
															</span>
															<div className="w-full flex-1">
																<TextField
																	fullWidth
																	size="small"
																	placeholder="https://calendly.com/your-link"
																	{...registerLeadMeeting("url")}
																	error={
																		!!leadMeetingErrors.url &&
																		leadMeetingLink !== ""
																	}
																	helperText={
																		leadMeetingLink !== ""
																			? leadMeetingErrors.url?.message
																			: ""
																	}
																	disabled={isAnyDisabled || continueChat === 1}
																	className="field md no-border [&_fieldset]:!border-0"
																/>
															</div>
														</div>
													</div>
													<div>
														<label className="block text-md leading-1.5 text-gray-900 dark:text-white font-bold mb-1">
															Message sent to an Unqualified Lead (does not include
															provided link)
														</label>
														<TextField
															fullWidth
															multiline
															minRows={3}
															size="small"
															value={unqualifiedMsg}
															onChange={(e) => setUnqualifiedMsg(e.target.value)}
															disabled={isAnyDisabled || continueChat === 1}
															className="field md-multiline"
														/>
													</div>
												</div>
												<div className="flex flex-col gap-2">
													<button
														type="submit"
														className={`site-btn w-full ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
														disabled={
															!qualifiedMsg.trim() ||
															!unqualifiedMsg.trim() ||
															isAnyDisabled ||
															continueChat === 1 ||
															(leadMeetingLink !== "" && !!leadMeetingErrors.url)
														}
													>
														Save & Continue
													</button>
												</div>
											</form>
										)}
									</>
								);
							};

							return (
								<div key={originalIndex} className="space-y-4">
									{/* MAIN MESSAGE */}
									{turn.system_msg && (
										<>
											<MessageShell>
												<ReactMarkdown
													remarkPlugins={[remarkGfm]}
													components={{
														a: LocalLinkPreviewRenderer,
													}}
												>
													{sanitizeMessage(turn.raw_system_msg || turn.system_msg)}
												</ReactMarkdown>
												{!(isLastItem && showLeadMessageUI) &&
													renderExtras(!hasMsg2 && !hasMsg3)}
											</MessageShell>
											{isLastItem && showLeadMessageUI && (
												<MessageShell>{renderExtras(!hasMsg2 && !hasMsg3)}</MessageShell>
											)}
										</>
									)}

									{/* MSG 2 */}
									{hasMsg2 && (
										<MessageShell>
											<ReactMarkdown
												remarkPlugins={[remarkGfm]}
												components={{
													a: LocalLinkPreviewRenderer,
												}}
											>
												{sanitizeMessage(turn.msg_2)}
											</ReactMarkdown>
											{renderExtras(!hasMsg3)}
										</MessageShell>
									)}

									{/* MSG 3 */}
									{hasMsg3 && (
										<MessageShell>
											<ReactMarkdown
												remarkPlugins={[remarkGfm]}
												components={{
													a: LocalLinkPreviewRenderer,
												}}
											>
												{sanitizeMessage(turn.msg_3)}
											</ReactMarkdown>
											{renderExtras(true)}
										</MessageShell>
									)}

									{turn.user_msg && <UserMessage text={turn.user_msg} />}
								</div>
							);
						})}
					</div>
					<div className="m-0" ref={messagesEndRef} />

					{/* Fallback questions now rendered inside conversation loop */}

					{isLoading && (
						<div className="flex justify-center py-3">
							<div className="w-6 h-6 border-[3.5px] border-[var(--brand-600)] border-t-transparent rounded-full animate-spin" />
						</div>
					)}

					{errorText && (
						<p className="text-red-500 text-sm mt-2" role="alert">
							{errorText}
						</p>
					)}

					{continueChat === 1 ? (
						<div className="flex flex-col gap-4 w-full mt-6">
							<span className="step-success">
								Setup completed. Final responses captured for your agent’s knowledge flow.
							</span>
							<button
								type="button"
								className={`site-btn ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
								onClick={() => onNextStep?.(finalResult)}
								disabled={isAnyDisabled}
							>
								Complete Instruct Agent Setup
							</button>
							<button
								type="button"
								className={`site-btn border-btn gray v2 w-full mt-2 ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
								onClick={() => setIsRestartModalOpen(true)}
								disabled={isAnyDisabled}
							>
								Restart Chat
							</button>
						</div>
					) : isInteractiveUiActive ? null : (
						<form className="w-full relative mt-6" onSubmit={handleSubmit}>
							<TextField
								placeholder="Type your answer..."
								value={userInput}
								onChange={(e) => setUserInput(e.target.value.replace(/^\s+/, ""))}
								onKeyDown={(e) => {
									if (e.key === "Enter" && !e.shiftKey) {
										e.preventDefault();
										void sendConversation(userInput);
									}
								}}
								disabled={!canSend}
								fullWidth
								multiline
								minRows={3}
								size="small"
								className="[&>.MuiInputBase-root]:!pb-13.5"
							/>
							<button
								type="submit"
								disabled={!userInput.trim() || !canSend}
								className={`site-btn absolute bottom-2 right-2 flex items-center gap-2 ${
									!userInput.trim() || !canSend ? "opacity-60 cursor-not-allowed" : ""
								}`}
							>
								{isLoading && (
									<span className="w-4 h-4 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
								)}
								<span>{isLoading ? "Loading..." : "Continue"}</span>
							</button>
						</form>
					)}
				</div>

				<div className="flex flex-wrap justify-end gap-3 mt-3">
					<button
						type="button"
						className={`site-btn border-btn gray v2 ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
						onClick={onBack}
						disabled={isAnyDisabled}
					>
						Back
					</button>
				</div>
			</DialogContent>

			<RestartChatConfirmationModal
				open={isRestartModalOpen}
				onClose={() => setIsRestartModalOpen(false)}
				onConfirm={handleRestartChat}
				isLoading={isResettingKnowledgeFlow}
			/>
		</Dialog>
	);
};
