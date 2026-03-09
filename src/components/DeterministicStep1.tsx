import {
	Avatar,
	Dialog,
	DialogContent,
	DialogTitle,
	FormControl,
	FormControlLabel,
	IconButton,
	MenuItem,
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

import WorkflowStepper from "./WorkflowStepper";

import {
	useIndustryFlowMutation,
	useIndustryFlowResetMutation,
	type ConversationFlowTurn,
} from "@/store/api/aiApisViaBackend";
import { useLazyGetAllNodesForAgentQuery } from "@/store/api/agentNodeApi";
import { toast } from "react-toastify";
import { RestartChatConfirmationModal } from "./RestartChatConfirmationModal";

const DEFAULT_STEP_LABELS = ["1. Instruct", "2. Customer", "3. Qualifications", "4. Knowledge"];

/* --- Phase 1: Static Instruction Data --- */
type Sender = "assistant" | "user";
type StaticMessage = {
	id: string;
	sender: Sender;
	text: string;
};

const SAMPLE_STATIC_MESSAGES: StaticMessage[] = [
	{
		id: "static-msg-1",
		sender: "assistant",
		text: `Hi — I’ll help you set up an inbound lead qualifier that follows your rules while adapting naturally to real conversations.

To get started, choose how much judgment and flexibility your agent should apply when answering questions and engaging inbound leads.

**We recommend setting this to High for most teams. This controls how adaptive your agent is, not whether it follows your rules, and you can change it at any time.**

**Set as High** - The agent can take assertive actions to maximize conversations of highly qualified leads..

**Set as Medium**  - The agent balances performance with situational judgment, taking a conservative approach when needed to remain compliant.

**Set as Low** - The agent prioritizes compliance and consistency at all times to meet regulatory standards during lead engagement.

**Please select one of the options below to continue.**`,
	},
];

/* --- Phase 2: Chat Data --- */
const INITIAL_CONVERSATION: ConversationFlowTurn[] = [{ system_msg: "Start the setup flow", user_msg: "" }];

type ConversationItem = {
	user_msg?: string;
	system_msg?: string;
};

type IndustryFlow = {
	final_result: {
		industry: string;
		sub_industry: string;
	} | null;
	continue_chat: 0 | 1;
	converstation: ConversationItem[];
};

const getErrorMessage = (err: any) => err?.data?.message || err?.message || "Something went wrong. Please try again.";

const hasChatCompleted = (res: any) =>
	res?.data?.chat_end === 1 || res?.data?.continue_chat === 1 || res?.chat_end === 1;

const buildSubIndustryMessage = (msg: string, subIndustries: string[]) => {
	const list = subIndustries.map((opt) => `- ${opt}`).join("\n");
	return [msg, list].filter(Boolean).join("\n\n");
};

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

export default function DeterministicStep1({
	open,
	onClose,
	onNext,
	onBack,
	onIndustryResolved,
	previousIndustry,
	customMutationFn,
	stepLabels = DEFAULT_STEP_LABELS,
	currentStepIndex = 0,
}: {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	onBack?: () => void;
	onIndustryResolved?: (industry: string, subIndustry: string) => void;
	previousIndustry?: IndustryFlow;
	customMutationFn?: any;
	stepLabels?: string[];
	currentStepIndex?: number;
}) {
	const { id } = useParams<{ id: string }>();
	const agentId = id || "";

	// -- Phase 1 State --
	// If previousIndustry data indicates chat progress, we might want to skip Phase 1,
	// but the requirement says "Instruction" step logic is UI-only.
	// We'll default to showing instructions unless we are resuming a completed/in-progress chat?
	// The prompt implies "InstructAgentForAgenticConversation" was a separate step before.
	// Let's assume on a fresh load it shows Phase 1.
	const [showInstructionPhase, setShowInstructionPhase] = useState(true);
	const [instructionLevel, setInstructionLevel] = useState("Medium"); // default or empty

	// -- Phase 2 State --
	const [conversation, setConversation] = useState<ConversationFlowTurn[]>([...INITIAL_CONVERSATION]);
	const [userInput, setUserInput] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [chatComplete, setChatComplete] = useState(false);
	const [errorText, setErrorText] = useState("");
	const [subIndustryMeta, setSubIndustryMeta] = useState<{
		options: string[];
		turnIndex: number;
		msg2?: string;
	} | null>(null);
	const [selectedSubIndustry, setSelectedSubIndustry] = useState("");

	// -- New Confirmation & Restart State --
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [restartCount, setRestartCount] = useState(0);
	const MAX_RESTARTS = 3;
	const [confirmedData, setConfirmedData] = useState<{ industry: string; sub_industry: string } | null>(null);

	const [defaultMutation] = useIndustryFlowMutation();
	const industryFlow = customMutationFn || defaultMutation;

	const [resetIndustryFlow, { isLoading: isResettingIndustryFlow }] = useIndustryFlowResetMutation();
	const [getAllNodesForAgent] = useLazyGetAllNodesForAgentQuery();
	const [isRestartModalOpen, setIsRestartModalOpen] = useState(false);

	// Scroll Ref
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
	}, [conversation, showInstructionPhase]);

	// Initialize / Resume logic
	function convertConversationToMessages(data: IndustryFlow["converstation"]): ConversationFlowTurn[] {
		const messages: ConversationFlowTurn[] = [];
		for (const item of data) {
			messages.push({
				user_msg: item.user_msg,
				system_msg: item.system_msg,
			});
		}
		return messages;
	}

	useEffect(() => {
		if (open) {
			if (previousIndustry?.continue_chat === 1) {
				// Resuming an existing chat
				shouldScrollRef.current = true;
				setShowInstructionPhase(false);
				setChatComplete(true);
				let data = convertConversationToMessages(previousIndustry?.converstation ?? []);
				setConversation(data);
				onIndustryResolved?.(
					previousIndustry.final_result?.industry ?? "",
					previousIndustry.final_result?.sub_industry ?? ""
				);
			} else {
				// Starting fresh
				// NOTE: Maybe we should check if they already 'saved' the instruction locally?
				// For now, per requirements: "When DeterministicStep1 loads: Phase 1 -> Static Instruction"
				shouldScrollRef.current = false;
				setShowInstructionPhase(true);
				setConversation([...INITIAL_CONVERSATION]);
				setUserInput("");
				setErrorText("");
				setChatComplete(false);
				setShowConfirmation(false);
				setConfirmedData(null);
				setSubIndustryMeta(null);
				setSelectedSubIndustry("");
				// Do NOT fetch initial message yet
			}
		}
	}, [previousIndustry, open]);

	// -- Phase 1 Handlers --
	const handleInstructionSave = () => {
		// "Store the selected value only in the frontend (state...)"
		// We have `instructionLevel` state.
		// "This step is UI-only and for now has no backend impact"
		shouldScrollRef.current = true; // Enable scroll for the upcoming chat phase
		setShowInstructionPhase(false);
		// Start Phase 2
		void fetchInitialMessage();
	};

	// -- Phase 2 Logic --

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

	const fetchInitialMessage = async () => {
		setIsSubmitting(true);
		setErrorText("");
		try {
			const payload = {
				agent_id: agentId,
				flow_nodes_catalog: "inbound_lead_qualifier_ai_instruction",
				converstation: INITIAL_CONVERSATION,
			};
			const res = await industryFlow(payload).unwrap();
			applyResponse(res, [...INITIAL_CONVERSATION]);
		} catch (err) {
			setErrorText(getErrorMessage(err));
		} finally {
			setIsSubmitting(false);
		}
	};

	const applyResponse = (res: any, fallbackConversation: ConversationFlowTurn[]) => {
		const data = res?.data ?? {};
		const {
			msg,
			msg_2: msg2,
			sub_industries: subIndustries,
			continue_chat: continueChat,
			chat_end: chatEnd,
			final_result: finalResult,
			updated_converstation: updatedConversation,
		} = data;

		const nextConversation = (updatedConversation as ConversationFlowTurn[] | undefined)?.length
			? updatedConversation.map((turn: ConversationFlowTurn) => ({ ...turn }))
			: [...fallbackConversation];

		if (Array.isArray(subIndustries) && subIndustries.length > 0 && msg) {
			setSelectedSubIndustry("");
			if (nextConversation.length) {
				const lastIdx = nextConversation.length - 1;
				const lastTurn = nextConversation[lastIdx];
				nextConversation[lastIdx] = { ...lastTurn, system_msg: msg };
			} else {
				nextConversation.push({ system_msg: msg });
			}
			setSubIndustryMeta({
				options: subIndustries,
				turnIndex: nextConversation.length - 1,
				msg2: msg2 || "",
			});
		} else if (msg) {
			setSelectedSubIndustry("");
			setSubIndustryMeta(null);
			if (!nextConversation.length || nextConversation[nextConversation.length - 1]?.system_msg !== msg) {
				nextConversation.push({ system_msg: msg });
			}
		} else {
			setSubIndustryMeta(null);
			setSelectedSubIndustry("");
		}

		if (!msg && !(Array.isArray(subIndustries) && subIndustries.length) && !updatedConversation) {
			setErrorText("Something went wrong. Please try again.");
		}

		setConversation(nextConversation);
		const isEnded = hasChatCompleted({ data: { continue_chat: continueChat, chat_end: chatEnd } });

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
		if (restartCount >= MAX_RESTARTS) {
			toast.error("Maximum restart attempts reached for this step.");
			return;
		}

		try {
			await resetIndustryFlow({
				agent_id: agentId,
				flow_nodes_catalog: "inbound_lead_qualifier_ai_instruction",
			}).unwrap();

			// Reload nodes quietly like the other components do or just directly refetch
			await getAllNodesForAgent(agentId, false).unwrap();

			setIsRestartModalOpen(false);

			setRestartCount((prev) => prev + 1);
			setShowConfirmation(false);
			setConfirmedData(null);

			// Start new session
			shouldScrollRef.current = true;
			setConversation([...INITIAL_CONVERSATION]);
			setUserInput("");
			setChatComplete(false);
			setErrorText("");
			setSubIndustryMeta(null);
			setSelectedSubIndustry("");

			// Start with the specific prompt mentioned in requirement
			const customRestartConversation: ConversationFlowTurn[] = [
				...INITIAL_CONVERSATION,
				{ system_msg: "Okay, let’s try this again... What industry do you want?" },
			];
			setConversation(customRestartConversation);
		} catch (err) {
			toast.error(getErrorMessage(err));
		}
	};

	const handleConfirmResults = () => {
		if (confirmedData?.industry && confirmedData?.sub_industry) {
			onIndustryResolved?.(confirmedData.industry, confirmedData.sub_industry);
			setShowConfirmation(false);
			// Chat is complete, moving next is enabled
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
		setIsSubmitting(true);
		setErrorText("");

		const conversationToUpdate = [...conversation];
		if (subIndustryMeta && subIndustryMeta.turnIndex >= 0) {
			const turnToUpdate = conversationToUpdate[subIndustryMeta.turnIndex];
			if (turnToUpdate && turnToUpdate.system_msg) {
				const combinedMsg = buildSubIndustryMessage(turnToUpdate.system_msg, subIndustryMeta.options);
				conversationToUpdate[subIndustryMeta.turnIndex] = {
					...turnToUpdate,
					system_msg: combinedMsg,
				};
			}
		}

		const updatedConversation = mergeUserResponse(conversationToUpdate, trimmed);
		setConversation(updatedConversation);
		setUserInput("");
		setSelectedSubIndustry("");
		setSubIndustryMeta(null);

		try {
			const payload = {
				agent_id: agentId,
				flow_nodes_catalog: "inbound_lead_qualifier_ai_instruction",
				converstation: updatedConversation,
			};

			const res = await industryFlow(payload).unwrap();
			applyResponse(res, updatedConversation);
		} catch (err) {
			setErrorText(getErrorMessage(err));
			setConversation(previousConversation);
			setUserInput(trimmed);
			setSelectedSubIndustry(trimmed);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		void submitConversation();
	};

	// -- Render --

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
				{showInstructionPhase ? "Instruct your AI Agent" : "Instruct your AI Agent"}
				{stepLabels.length > 0 && (
					<span className="step-text text-gray-500 dark:text-gray-300 text-xs font-medium">
						Step {currentStepIndex + 1}/{stepLabels.length}
					</span>
				)}
				<IconButton
					aria-label="close"
					onClick={onClose}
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
			<DialogContent>
				<span className="text-gray-900 dark:text-white">
					{showInstructionPhase
						? "Follow the steps below to configure your agent"
						: "Tell us about your business to help the AI understand your market and competitors."}
				</span>

				<div className="agentCreate-steps mt-4 !mb-0 pb-2.5 !justify-start [&_.agentCreate-steps]:!mb-0">
					<WorkflowStepper
						steps={stepLabels || DEFAULT_STEP_LABELS}
						currentStepIndex={currentStepIndex ?? 0}
					/>
				</div>

				<div className="n-border-box mt-4">
					<div className="ai-chat-container">
						{/* --- PHASE 1 RENDER (Always Visible, Disabled when !showInstructionPhase) --- */}
						{SAMPLE_STATIC_MESSAGES.map((msg) => (
							<div key={msg.id} className="chat-list justify-start pl-14">
								<Avatar
									src="/images/bellagent-logo-icon2.svg"
									sx={{ width: 40, height: 40 }}
									className="chat-avatar left-0"
								>
									B
								</Avatar>
								<span className="nm sm-view">Bellagent</span>
								<div className="message-area">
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
											{msg.text}
										</ReactMarkdown>
										<div className="mt-2 w-[128px] max-w-full">
											<TextField
												select
												size="small"
												fullWidth
												className="field"
												value={instructionLevel}
												onChange={(e) => setInstructionLevel(e.target.value)}
												disabled={!showInstructionPhase}
											>
												<MenuItem value="">Select</MenuItem>
												<MenuItem value="Low">Low</MenuItem>
												<MenuItem value="Medium">Medium</MenuItem>
												<MenuItem value="High">High</MenuItem>
											</TextField>
										</div>
										<div className="flex justify-start mt-2">
											<button
												type="button"
												className="site-btn border-btn gray v2 w-full"
												onClick={handleInstructionSave}
												disabled={!showInstructionPhase}
											>
												{showInstructionPhase ? "Save & Continue" : "Saved"}
											</button>
										</div>
									</div>
								</div>
							</div>
						))}

						{/* --- USER SELECTION MESSAGE (Visible when !showInstructionPhase) --- */}
						{!showInstructionPhase && (
							<div className="chat-list justify-end">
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
											{`**Selected Level:** ${instructionLevel || "Medium"}`}
										</ReactMarkdown>
									</div>
								</div>
							</div>
						)}

						{/* --- PHASE 2 RENDER --- */}
						{!showInstructionPhase &&
							conversation.map((turn, index) => {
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
												>
													B
												</Avatar>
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
																		value={selectedSubIndustry}
																		onChange={(e) => {
																			setSelectedSubIndustry(e.target.value);
																			setUserInput(e.target.value);
																			setErrorText("");
																		}}
																	>
																		{subIndustryMeta.options.map((option) => (
																			<FormControlLabel
																				key={option}
																				value={option}
																				control={<Radio color="primary" />}
																				label={option}
																				className="bg-radio"
																			/>
																		))}
																	</RadioGroup>
																</FormControl>
																{subIndustryMeta.msg2 && (
																	<p className="text-sm text-gray-700 dark:text-gray-300">
																		{subIndustryMeta.msg2}
																	</p>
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
					</div>
					<div ref={messagesEndRef} />

					{/* Phase 2 Input Area */}
					{!showInstructionPhase && (
						<>
							{isSubmitting && (
								<div className="flex justify-center py-3">
									<div className="w-6 h-6 border-[3.5px] border-[var(--brand-600)] border-t-transparent rounded-full animate-spin" />
								</div>
							)}

							{showConfirmation ? (
								<div className="flex flex-col gap-4 w-full mt-6 bg-blue-50/50 dark:bg-gray-800/50 p-6 rounded-xl border border-blue-100 dark:border-gray-700 items-center justify-center text-center">
									<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
										Are you good with your results?
									</h3>
									<div className="flex flex-col gap-2 mb-4 text-gray-700 dark:text-gray-300">
										<p>
											<strong>Industry:</strong> {confirmedData?.industry || "Not set"}
										</p>
										<p>
											<strong>Sub-industry:</strong> {confirmedData?.sub_industry || "Not set"}
										</p>
									</div>
									<div className="flex gap-4 w-full sm:w-auto">
										<button
											type="button"
											className="site-btn w-full sm:w-auto"
											onClick={handleConfirmResults}
										>
											Yes, I'm good
										</button>
										{restartCount < MAX_RESTARTS ? (
											<button
												type="button"
												className="site-btn border-btn gray v2 w-full sm:w-auto"
												onClick={() => setIsRestartModalOpen(true)}
											>
												No, Start Over
											</button>
										) : (
											<button
												type="button"
												className="site-btn border-btn gray v2 w-full sm:w-auto opacity-50 cursor-not-allowed"
												disabled
												title="Maximum restart attempts reached."
											>
												Max Restarts Reached
											</button>
										)}
									</div>
									{restartCount > 0 && restartCount < MAX_RESTARTS && (
										<p className="text-xs text-gray-500 mt-2">
											Restart attempts remaining: {MAX_RESTARTS - restartCount}
										</p>
									)}
								</div>
							) : chatComplete ? (
								<div className="flex flex-col gap-4 w-full mt-6">
									<span className="step-success">
										Your industry and audience are now set. Let’s move on to next step
									</span>
									<button
										disabled={previousIndustry?.continue_chat === 1}
										type="button"
										className="site-btn border-btn gray v2"
										onClick={onNext}
									>
										Continue to next step
									</button>
								</div>
							) : (
								<form className="w-full relative mt-6" onSubmit={handleSubmit}>
									<div className="w-full relative">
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
											disabled={isSubmitting || !hasPendingPrompt}
											fullWidth
											multiline
											minRows={3}
											size="small"
											className="[&>.MuiInputBase-root]:!pb-13.5"
										/>
										<button
											type="submit"
											disabled={isSubmitting || !userInput.trim() || !hasPendingPrompt}
											className={`site-btn absolute bottom-2 right-2 flex items-center gap-2 ${
												isSubmitting || !userInput.trim() || !hasPendingPrompt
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
										<p className="text-red-500 text-[12px] mt-2 text-left" role="alert">
											{errorText}
										</p>
									)}
								</form>
							)}
						</>
					)}
				</div>

				<div className="flex flex-wrap justify-center sm:justify-end gap-4 mt-4">
					{/* Back button logic: if in chat phase, maybe we want back to go to instruction? 
					    For now, onBack goes to previous node in the parent flow. */}
					{onBack && (
						<button type="button" className="site-btn border-btn gray v2" onClick={onBack}>
							Back
						</button>
					)}

					{/* Next button for manual navigation if not using internal continue buttons */}
					{showInstructionPhase ? (
						<button type="button" className="site-btn" onClick={handleInstructionSave}>
							Save & Continue
						</button>
					) : (
						<button type="button" className="site-btn" onClick={onNext} disabled={!chatComplete}>
							{previousIndustry?.continue_chat === 1 ? "Next" : "Save and continue"}
						</button>
					)}
				</div>
			</DialogContent>

			<RestartChatConfirmationModal
				open={isRestartModalOpen}
				onClose={() => setIsRestartModalOpen(false)}
				onConfirm={handleRestartChat}
				isLoading={isResettingIndustryFlow}
			/>
		</Dialog>
	);
}
