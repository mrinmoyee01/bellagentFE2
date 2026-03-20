import {
	Avatar,
	Dialog,
	DialogContent,
	DialogTitle,
	FormControl,
	FormControlLabel,
	IconButton,
	Radio,
	RadioGroup,
	TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { type FormEvent, Fragment, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { LinkRenderer } from "./LinkRenderer";
import { useParams } from "react-router-dom";

import {
	useIndustryPilotFlowMutation,
	useIndustryPilotFlowResetMutation,
	type ConversationFlowResponse,
	type ConversationFlowTurn,
} from "@/store/api/aiApisViaBackend";
import { useLazyGetAllNodesForAgentQuery } from "@/store/api/agentNodeApi";
import TypingIndicator from "./TypingIndicator";
import type { ApiResponse } from "@/types";

import WorkflowStepper from "./WorkflowStepper";
import { ConfirmationCheck } from "./ConfirmationCheck";
import { RestartChatConfirmationModal } from "./RestartChatConfirmationModal";

const INITIAL_CONVERSATION: ConversationFlowTurn[] = [{ system_msg: "Start the setup flow", user_msg: "" }];

const getErrorMessage = (err: any) => err?.data?.message || err?.message || "Something went wrong. Please try again.";

const hasChatCompleted = (res: any) =>
	res?.data?.chat_end === 1 || res?.data?.continue_chat === 1 || res?.chat_end === 1;

const mergeUserResponse = (history: ConversationFlowTurn[], response: string) => {
	const updated = history.map((turn) => ({ ...turn }));

	for (let i = updated.length - 1; i >= 0; i -= 1) {
		const turn = updated[i];
		if (turn.system_msg && (!turn.user_msg || turn.user_msg.trim() === "")) {
			updated[i] = { ...turn, user_msg: response };
			return updated;
		}
	}

	updated.push({ user_msg: response });
	return updated;
};

export default function ProfilepilotStep1({
	open,
	onClose,
	onNext,
	// onBack, // unused in step 1
	stepLabels,
	currentStepIndex = 0,
	onIndustryResolved,
	flowRunId,
	initialMessages,
	initialFinalResult,
	initialContinueChat,
	initialSubIndustries,
	initialSubIndustriesConversationIndex,
}: {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	onBack?: () => void;
	stepLabels?: string[];
	currentStepIndex?: number;
	onIndustryResolved?: (industry: string, subIndustry: string) => void;
	flowRunId: string; // initial flowRunId
	initialMessages?: ConversationFlowTurn[];
	initialFinalResult?: any;
	initialContinueChat?: number;
	initialSubIndustries?: string[];
	initialSubIndustriesConversationIndex?: number | null;
	isLoading?: boolean;
	isDisabled?: boolean;
}) {
	const { id } = useParams<{ id: string }>();
	const agentId = id || "";

	// Initialize conversation with persisted history if available, else default
	const [conversation, setConversation] = useState<ConversationFlowTurn[]>(
		initialMessages && initialMessages.length > 0 ? initialMessages : [...INITIAL_CONVERSATION]
	);
	const [localFlowRunId, setLocalFlowRunId] = useState(flowRunId);
	const [userInput, setUserInput] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [chatComplete, setChatComplete] = useState(
		initialContinueChat === 1 || (initialFinalResult?.industry && initialFinalResult?.sub_industry) ? true : false
	);
	const [errorText, setErrorText] = useState("");
	const [subIndustryMeta, setSubIndustryMeta] = useState<{
		options: string[];
		turnIndex: number;
		msg2?: string;
		locked: boolean;
		selectedValue: string;
	} | null>(null);
	const [selectedSubIndustry, setSelectedSubIndustry] = useState("");

	// -- Confirmation & Restart State --
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [restartCount, setRestartCount] = useState(0); // informational — backend enforces the actual limit
	const MAX_RESTARTS = 3;
	const [confirmedData, setConfirmedData] = useState<{ industry: string; sub_industry: string } | null>(null);
	const [isRestartModalOpen, setIsRestartModalOpen] = useState(false);
	const { isLoading = false, isDisabled = false } = arguments[0];

	const messagesEndRef = useRef<HTMLDivElement>(null);
	// Ref to control auto-scrolling
	const shouldScrollRef = useRef(false);

	const [industryFlow] = useIndustryPilotFlowMutation();
	const [resetIndustryPilotFlow, { isLoading: isResettingIndustryPilotFlow }] = useIndustryPilotFlowResetMutation();
	const [getAllNodesForAgent] = useLazyGetAllNodesForAgentQuery();

	const isAnyLoading = isSubmitting || isResettingIndustryPilotFlow || isLoading;
	const isAnyDisabled = isDisabled || isAnyLoading;

	const hasPendingPrompt = useMemo(
		() =>
			conversation.some(
				(turn, index) =>
					!!turn.system_msg &&
					(!turn.user_msg || turn.user_msg.trim() === "") &&
					!(index === 0 && turn.system_msg === INITIAL_CONVERSATION[0].system_msg)
			),
		[conversation]
	);

	useEffect(() => {
		if (open) {
			if (initialMessages && initialMessages.length > 0) {
				setConversation(initialMessages);
				// If we have persisted history, we don't fetch initial message again
				// unless we want to resume an interrupted active turn.
				// For now, assuming hydration is sufficient.
				// Resuming -> scroll to bottom allowed
				shouldScrollRef.current = true;

				// Restore chat completion state
				const isComplete =
					initialContinueChat === 1 && !!initialFinalResult?.industry && !!initialFinalResult?.sub_industry;
				setChatComplete(isComplete);

				let turnIndex = initialMessages.length - 1;
				const convIdx = initialSubIndustriesConversationIndex;
				if (Array.isArray(initialSubIndustries) && initialSubIndustries.length > 0) {
					if (convIdx != null && typeof convIdx === "number" && !isNaN(convIdx) && convIdx >= 0) {
						turnIndex = convIdx;
					}
					setSubIndustryMeta({
						options: initialSubIndustries,
						turnIndex,
						msg2: "",
						locked: !!initialFinalResult?.sub_industry,
						selectedValue: initialFinalResult?.sub_industry || "",
					});
				} else {
					setSubIndustryMeta(null);
				}

				if (isComplete && onIndustryResolved) {
					onIndustryResolved(initialFinalResult.industry, initialFinalResult.sub_industry);
				}
			} else {
				setConversation([...INITIAL_CONVERSATION]);
				setChatComplete(false);
				// Starting fresh -> NO auto scroll
				shouldScrollRef.current = false;
				// Only fetch if we have NO messages at all
				void fetchInitialMessage();
			}

			setUserInput("");
			setErrorText("");
			setShowConfirmation(false);
			setConfirmedData(null);
			setSubIndustryMeta(null);
			setSelectedSubIndustry("");
		}
	}, [open, initialMessages]);

	useEffect(() => {
		if (shouldScrollRef.current) {
			messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
		}
	}, [conversation]);

	const fetchInitialMessage = async () => {
		setIsSubmitting(true);
		setErrorText("");
		try {
			const payload = {
				agentId,
				nodeCatalogKey: "template_3_chat_with_ai",
				nodeOrder: 2,
				isActive: true,
				config: {
					flowRunId: localFlowRunId,
					messages: INITIAL_CONVERSATION,
				},
			};
			const res = await industryFlow(payload).unwrap();
			applyResponse(res, [...INITIAL_CONVERSATION]);
		} catch (err) {
			setErrorText(getErrorMessage(err));
		} finally {
			setIsSubmitting(false);
		}
	};

	const applyResponse = (
		res: ApiResponse<ConversationFlowResponse>,
		fallbackConversation: ConversationFlowTurn[]
	) => {
		const data = res?.data ?? {};
		const {
			msg,
			msg_2: msg2,
			sub_industries: subIndustries,
			sub_industries_conversation_index: apiConvIndex,
			continue_chat: continueChat,
			chat_end: chatEnd,
			final_result: finalResult,
			updated_converstation: updatedConversationTypo, // typo from backend?
			updated_conversation: updatedConversationCorrect,
			messages, // sometimes used
			flowRunId: newFlowRunId,
		} = data;

		if (newFlowRunId) {
			setLocalFlowRunId(newFlowRunId);
		}

		// Prioritize correctly spelled keys, then fallback to typo or messages
		const updatedConversation = updatedConversationCorrect || messages || updatedConversationTypo;

		let nextConversation: ConversationFlowTurn[];

		if (updatedConversation?.length) {
			// Backend gave us full conversation
			// FIX: Backend might return "from cache" state which is empty of user's last message.
			// We MUST preserve our user message if the backend one is empty but matches the system message.
			nextConversation = updatedConversation.map((t: ConversationFlowTurn, idx) => {
				// If we have a local turn at this index
				const localTurn = fallbackConversation[idx];
				// If backend user_msg is empty, but local was not, and system_msg matches (or local is empty/undefined)
				if (
					localTurn &&
					(localTurn.system_msg === t.system_msg || (!localTurn.system_msg && !t.system_msg)) &&
					!t.user_msg &&
					localTurn.user_msg
				) {
					return { ...t, user_msg: localTurn.user_msg };
				}
				return { ...t };
			});
		} else {
			// Backend NOT sending updated_conversation → WE append manually
			nextConversation = [...fallbackConversation];

			if (msg) {
				nextConversation.push({
					system_msg: msg,
					user_msg: "",
				});
			}
		}

		// Only UI metadata
		if (Array.isArray(subIndustries) && subIndustries.length > 0) {
			let turnIndex = nextConversation.length - 1;
			if (apiConvIndex != null && typeof apiConvIndex === "number" && !isNaN(apiConvIndex) && apiConvIndex >= 0) {
				turnIndex = apiConvIndex;
			}
			// Fresh set of sub-industries from API — create a new unlocked radio group
			setSubIndustryMeta({
				options: subIndustries,
				turnIndex,
				msg2,
				locked: false,
				selectedValue: "",
			});
			setSelectedSubIndustry("");
		} else {
			// Only clear an UNLOCKED meta — a locked (submitted) radio group must stay visible
			setSubIndustryMeta((prev) => (prev?.locked ? prev : null));
		}

		setConversation(nextConversation);

		const isEnded = hasChatCompleted({
			data: { continue_chat: continueChat, chat_end: chatEnd },
		});

		if (isEnded) {
			setShowConfirmation(true);
			setConfirmedData({
				industry: finalResult?.industry || "",
				sub_industry: finalResult?.sub_industry || "",
			});
		} else {
			setShowConfirmation(false);
		}

		setChatComplete(isEnded);
	};

	const handleRestartChat = async () => {
		setIsRestartModalOpen(false);
		setIsSubmitting(true);
		try {
			await resetIndustryPilotFlow({
				agentId,
				nodeCatalogKey: "template_3_chat_with_ai",
				nodeOrder: 2,
				isActive: true,
			}).unwrap();

			await getAllNodesForAgent(agentId, false).unwrap();

			setRestartCount((prev) => prev + 1); // informational only
			setShowConfirmation(false);
			setConfirmedData(null);

			shouldScrollRef.current = false;
			setConversation([...INITIAL_CONVERSATION]);
			setUserInput("");
			setChatComplete(false);
			setErrorText("");
			setSubIndustryMeta(null);
			setSelectedSubIndustry("");

			void fetchInitialMessage();
		} catch {
			// Global API error handler shows the toast automatically
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleConfirmResults = () => {
		if (confirmedData?.industry && confirmedData?.sub_industry) {
			onIndustryResolved?.(confirmedData.industry, confirmedData.sub_industry);
			setShowConfirmation(false);
			onNext();
		}
	};

	const submitConversation = async () => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		const trimmed = userInput.trim();
		if (!trimmed || isSubmitting) return;
		if (!hasPendingPrompt) {
			setErrorText("Waiting for the next prompt. Please try again shortly.");
			return;
		}

		const previousConversation = conversation.map((turn) => ({ ...turn }));
		// Snapshot current meta for error recovery
		const previousSubIndustryMeta = subIndustryMeta;
		setIsSubmitting(true);
		setErrorText("");

		const updatedConversation = mergeUserResponse(conversation, trimmed);
		setConversation(updatedConversation);
		setUserInput("");
		// Lock the radio group in place (keep it visible but disabled, showing chosen value)
		setSubIndustryMeta((prev) => (prev ? { ...prev, locked: true, selectedValue: trimmed } : null));
		setSelectedSubIndustry("");

		try {
			const payload = {
				agentId,
				nodeCatalogKey: "template_3_chat_with_ai",
				nodeOrder: 2,
				isActive: true,
				config: {
					flowRunId: localFlowRunId,
					messages: updatedConversation,
				},
			};

			const res = await industryFlow(payload).unwrap();
			applyResponse(res, updatedConversation);
		} catch (err) {
			// Restore everything so the user can retry
			setErrorText(getErrorMessage(err));
			setConversation(previousConversation);
			setUserInput(trimmed);
			setSelectedSubIndustry(trimmed);
			setSubIndustryMeta(previousSubIndustryMeta);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		void submitConversation();
	};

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
					maxWidth: "1040px",
					borderRadius: "12px",
				},
			}}
		>
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2 relative pr-12">
				Instruct your AI Agent
				{stepLabels && stepLabels.length > 0 && (
					<span className="step-text text-gray-500 dark:text-gray-300 text-xs font-medium">
						Step {currentStepIndex + 1}/{stepLabels.length}
					</span>
				)}
				<IconButton
					aria-label="close"
					onClick={onClose}
					disabled={isAnyLoading}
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
			<DialogContent className="!pt-0">
				<span>Follow the steps below to configure your agent</span>
				<div className="agentCreate-steps mt-4 !mb-0 pb-2.5 !justify-start [&_.agentCreate-steps]:!mb-0">
					<WorkflowStepper steps={stepLabels || []} currentStepIndex={currentStepIndex} />
				</div>

				<div className="n-border-box mt-4">
					<div className="ai-chat-container">
						{isLoading && conversation.length <= 1 ? (
							<div className="flex justify-center py-8 w-full">
								<span className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
							</div>
						) : (
							<>
								{conversation.map((turn, index) => {
									const isInitial =
										index === 0 &&
										turn.system_msg === INITIAL_CONVERSATION[0].system_msg &&
										!turn.user_msg;
									if (isInitial) return null;

									return (
										<Fragment key={index}>
											{turn.system_msg && (
												<div
													key={`system-${index}`}
													className="chat-list justify-start pl-14"
													aria-label="Assistant message"
												>
													<Avatar
														src="/images/bellagent-logo-icon2.svg"
														sx={{ width: 40, height: 40 }}
														className="chat-avatar left-0"
													/>
													<span className="nm sm-view">Bellagent</span>
													<div className="message-area max-w-[760px] w-full">
														<div className="message-top">
															<span className="nm ai-nm">Bellagent</span>
														</div>
														<div className="message-box ai">
															<ReactMarkdown
																remarkPlugins={[remarkGfm]}
																components={{
																	a: LinkRenderer,
																}}
															>
																{turn.system_msg}
															</ReactMarkdown>
															{subIndustryMeta && subIndustryMeta.turnIndex === index && (
																<div className="mt-4 flex flex-col gap-3">
																	<FormControl component="fieldset">
																		<RadioGroup
																			value={
																				subIndustryMeta.locked
																					? subIndustryMeta.selectedValue
																					: selectedSubIndustry
																			}
																			onChange={(e) => {
																				if (subIndustryMeta.locked) return;
																				setSelectedSubIndustry(e.target.value);
																				setUserInput(e.target.value);
																				setErrorText("");
																			}}
																		>
																			{subIndustryMeta.options.map((option) => (
																				<FormControlLabel
																					key={option}
																					value={option}
																					control={
																						<Radio
																							color="primary"
																							disabled={
																								subIndustryMeta.locked
																							}
																						/>
																					}
																					label={option}
																					className="bg-radio"
																				/>
																			))}
																		</RadioGroup>
																	</FormControl>
																	{subIndustryMeta.msg2 && (
																		<p>{subIndustryMeta.msg2}</p>
																	)}
																</div>
															)}
														</div>
													</div>
												</div>
											)}

											{turn.user_msg && (
												<div
													key={`user-${index}`}
													className="chat-list justify-end"
													aria-label="User message"
												>
													<div className="message-area max-w-[620px] w-full ml-auto">
														<div className="message-top">
															<span className="nm">You</span>
														</div>
														<div className="message-box">
															<ReactMarkdown
																remarkPlugins={[remarkGfm]}
																components={{
																	a: LinkRenderer,
																}}
															>
																{turn.user_msg}
															</ReactMarkdown>
														</div>
													</div>
												</div>
											)}
										</Fragment>
									);
								})}
								{isSubmitting && <TypingIndicator />}
							</>
						)}
						<div ref={messagesEndRef} />
					</div>

					{showConfirmation && (
						<ConfirmationCheck
							confirmedData={confirmedData}
							restartCount={restartCount}
							maxRestarts={MAX_RESTARTS}
							onConfirm={handleConfirmResults}
							onRestart={() => setIsRestartModalOpen(true)}
							disabled={isAnyDisabled}
						/>
					)}

					{chatComplete && !showConfirmation && (
						<div className="flex flex-col gap-4 w-full mt-6">
							<span className="step-success">
								Your industry and audience are now set. Let's move on to next step
							</span>
							<button
								type="button"
								className={`site-btn ${isAnyDisabled ? "opacity-60 cursor-not-allowed" : ""}`}
								onClick={onNext}
								disabled={isAnyDisabled}
							>
								{isAnyDisabled ? (
									"Loading..."
								) : (
									<>
										{"Continue to"}{" "}
										{stepLabels?.[currentStepIndex + 1]?.replace(/^\d+\.\s*/, "") || "Next Step"}
									</>
								)}
							</button>
						</div>
					)}

					{!chatComplete && !showConfirmation && (
						<form className="w-full relative mt-6" onSubmit={handleSubmit}>
							<div className="relative">
								<TextField
									placeholder="Type your answer..."
									value={userInput}
									onChange={(e) => setUserInput(e.target.value.replace(/^\s+/, ""))}
									onKeyDown={(e) => {
										if (e.key === "Enter" && !e.shiftKey) {
											e.preventDefault();
											void submitConversation();
										}
									}}
									disabled={isSubmitting || !hasPendingPrompt || isAnyDisabled}
									fullWidth
									multiline
									minRows={3}
									size="small"
									className="[&>.MuiInputBase-root]:!pb-13.5"
								/>
								<button
									type="submit"
									disabled={isSubmitting || !userInput.trim() || !hasPendingPrompt || isAnyDisabled}
									className={`site-btn absolute bottom-2 right-2 flex items-center gap-2 ${
										isSubmitting || !userInput.trim() || !hasPendingPrompt || isAnyDisabled
											? "opacity-60 cursor-not-allowed"
											: ""
									}`}
								>
									{isSubmitting && (
										<span className="w-4 h-4 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
									)}
									<span>{isSubmitting ? "Loading..." : "Continue"}</span>
								</button>
							</div>

							{errorText && (
								<p className="text-red-500 text-[12px] mt-1 text-left" role="alert">
									{errorText}
								</p>
							)}
						</form>
					)}
				</div>

				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button
						type="button"
						className={`site-btn border-btn gray v2 ${isAnyLoading ? "opacity-60 cursor-not-allowed" : ""}`}
						onClick={onClose}
						disabled={isAnyLoading}
					>
						Cancel
					</button>
				</div>
			</DialogContent>

			<RestartChatConfirmationModal
				open={isRestartModalOpen}
				onClose={() => setIsRestartModalOpen(false)}
				onConfirm={handleRestartChat}
				isLoading={isResettingIndustryPilotFlow}
			/>
		</Dialog>
	);
}
