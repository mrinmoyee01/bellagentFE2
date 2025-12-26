// import CloseIcon from "@mui/icons-material/Close";
import { Avatar, CircularProgress, Dialog, DialogContent, DialogTitle, TextField } from "@mui/material";
import { zodResolver } from "@hookform/resolvers/zod";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { z } from "zod";

import type { QualificationFactor } from "./DeterministicStep3";
import { useQuestionsFlowMutation } from "@/store/api/aiApisViaBackend";

type OutputStepProps = {
	open: boolean;
	onClose: () => void;
	onNext: () => void;
	onSaveForLater?: () => void;
	industry?: string;
	subIndustry?: string;
	factors?: QualificationFactor[];
	previousData?: {
		data: {
			index: number;
			industry: string;
			sub_industry: string;
			action_type: "next" | "finalize";
			factors: QualificationFactor[];
			all_questions: QuestionGroup[];
			current_question_group: QuestionGroup;
		};
		final_result: {
			all_questions: QuestionGroup[];
		};
		continue_chat: number;
		converstation: { system_msg?: string; user_msg?: string }[];
	};
};

type QuestionGroup = {
	factor: string;
	primary_questions: string[];
	follow_up_questions: string[];
};

type AiQuestionFlowResponse = {
	msg?: string;
	current_question_group?: QuestionGroup | null;
	all_questions?: QuestionGroup[];
	index?: number;
	continue_chat?: 0 | 1;
	final_result?: { all_questions?: QuestionGroup[] };
};

type QuestionsFlowPayload = {
	agent_id: string;
	flow_nodes_catalog: string;
	industry: string;
	sub_industry: string;
	factors: QualificationFactor[];
	current_question_group: QuestionGroup | null;
	all_questions: QuestionGroup[];
	index: number;
	action_type: "next" | "finalize";
};

type AllQuestionsFormValues = {
	questionSets: QuestionGroup[];
};

const FLOW_CATALOG_KEY = "inbound_lead_qualifier_ai_instruction";
const STEP_LABELS = ["1. Industry", "2. Customer", "3. Qualifications", "4. Questions", "5. Knowledge"];
const CURRENT_STEP_INDEX = 3;

type ChatItem = { role: "ai"; content: string } | { role: "user"; group: QuestionGroup };

const defaultGroup: QuestionGroup = {
	factor: "",
	primary_questions: [""],
	follow_up_questions: [""],
};

const baseQuestionSchema = z.object({
	factor: z.string().trim().min(1, "Factor is required"),
	primary_questions: z
		.array(z.string().trim().min(1, "Primary question is required"))
		.min(1, "Add at least one primary question"),
	follow_up_questions: z
		.array(z.string().trim().min(1, "Follow-up question is required"))
		.min(1, "Add at least one follow-up question"),
});

const singleSchema = baseQuestionSchema;
const allQuestionsSchema = z.object({
	questionSets: z.array(baseQuestionSchema),
});

const cleanGroup = (group?: QuestionGroup | null): QuestionGroup => ({
	factor: group?.factor?.trim() || "",
	primary_questions:
		group?.primary_questions?.length && group.primary_questions.some((q) => q?.trim())
			? group.primary_questions.map((q) => q || "")
			: [""],
	follow_up_questions:
		group?.follow_up_questions?.length && group.follow_up_questions.some((q) => q?.trim())
			? group.follow_up_questions.map((q) => q || "")
			: [""],
});

const normalizeQuestions = (list?: QuestionGroup[] | null) =>
	Array.isArray(list) && list.length
		? list.map((item) => cleanGroup(item)).filter((item) => item.factor || item.primary_questions.some((q) => q))
		: [];

// const MessageShell = ({ children }: { children: React.ReactNode }) => <>{children}</>;

const InputLabel = ({ text }: { text: string }) => <p className="text-sm font-semibold text-gray-800">{text}</p>;

export const DeterministicStep4: React.FC<OutputStepProps> = ({
	open,
	onClose,
	onNext,
	onSaveForLater,
	industry,
	subIndustry,
	factors = [],
	previousData,
}) => {
	const { id } = useParams<{ id: string }>();
	const agentId = useMemo(() => id || "", [id]);
	const resolvedIndustry = industry || "";
	const resolvedSubIndustry = subIndustry || "";
	const resolvedFactors = factors || [];
	const missingContext = !agentId || !resolvedIndustry || !resolvedSubIndustry || resolvedFactors.length === 0;

	const [questionsFlow] = useQuestionsFlowMutation();

	const [aiMessage, setAiMessage] = useState("");
	const [allQuestions, setAllQuestions] = useState<QuestionGroup[]>([]);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [continueChat, setContinueChat] = useState<0 | 1>(0);
	const [isReviewMode, setIsReviewMode] = useState(false);
	const [isInitialLoading, setIsInitialLoading] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const [chatHistory, setChatHistory] = useState<ChatItem[]>([]);

	console.log(chatHistory, "chatHistory");

	const {
		handleSubmit,
		reset,
		register,
		formState: { errors },
		setValue: setCurrentValue,
		watch: watchCurrent,
	} = useForm<QuestionGroup>({
		resolver: zodResolver(singleSchema),
		defaultValues: defaultGroup,
		mode: "onBlur",
	});

	const {
		handleSubmit: handleSubmitAll,
		reset: resetAll,
		register: registerAll,
		setValue: setAllValue,
		watch: watchAll,
		formState: { errors: allErrors },
	} = useForm<AllQuestionsFormValues>({
		resolver: zodResolver(allQuestionsSchema),
		defaultValues: { questionSets: [] },
		mode: "onBlur",
	});

	useEffect(() => {
		if (open) {
			setAiMessage("");
			setAllQuestions([]);
			setCurrentIndex(0);
			setContinueChat(0);
			setIsReviewMode(false);
			reset(defaultGroup);
			resetAll({ questionSets: [] });
			if (previousData && previousData.continue_chat) {
				/* show view mode logic need to add here */
				const data = previousData.data;
				const finalResult = previousData.final_result;

				const normalizedAll = normalizeQuestions(finalResult?.all_questions || data?.all_questions);

				setAiMessage("Here are your finalized qualification questions.");
				setAllQuestions(normalizedAll);
				setCurrentIndex(data?.index ?? 0);
				setContinueChat(previousData.continue_chat === 1 ? 1 : 0);
				setIsReviewMode(true);

				resetAll({ questionSets: normalizedAll });
			} else {
				/* create mode */
				void fetchInitialCase();
			}
		}
	}, [open, previousData]);

	const messageStartRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (open && (aiMessage || currentIndex >= 0)) {
			// Small timeout to allow render
			setTimeout(() => {
				messageStartRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
			}, 100);
		}
	}, [aiMessage, currentIndex, open, isReviewMode]);

	const ensureContextReady = () => {
		if (missingContext) {
			toast.error("Missing setup details. Please complete the previous steps.");
			return false;
		}
		return true;
	};

	const primaryQuestions = watchCurrent("primary_questions") || [];
	const followUpQuestions = watchCurrent("follow_up_questions") || [];

	const addPrimary = () => setCurrentValue("primary_questions", [...primaryQuestions, ""]);
	const removePrimary = (index: number) => {
		const updated = [...primaryQuestions];
		updated.splice(index, 1);
		setCurrentValue("primary_questions", updated.length ? updated : [""]);
	};

	const addFollowUp = () => setCurrentValue("follow_up_questions", [...followUpQuestions, ""]);
	const removeFollowUp = (index: number) => {
		const updated = [...followUpQuestions];
		updated.splice(index, 1);
		setCurrentValue("follow_up_questions", updated.length ? updated : [""]);
	};

	const buildPayload = (params: {
		current_question_group: QuestionGroup | null;
		all_questions: QuestionGroup[];
		index: number;
		action_type: "next" | "finalize";
	}): QuestionsFlowPayload => ({
		agent_id: agentId,
		flow_nodes_catalog: FLOW_CATALOG_KEY,
		industry: resolvedIndustry,
		sub_industry: resolvedSubIndustry,
		factors: resolvedFactors,
		current_question_group: params.current_question_group,
		all_questions: params.all_questions,
		index: params.index,
		action_type: params.action_type,
	});

	const applyResponse = (res: any) => {
		const data = res?.data || res;
		const aiResponse: AiQuestionFlowResponse | undefined = data?.aiResponse || data;
		if (!aiResponse) {
			toast.error("No response received. Please try again.");
			return;
		}

		const normalizedGroup = aiResponse.current_question_group
			? cleanGroup(aiResponse.current_question_group)
			: null;
		const normalizedAll = normalizeQuestions(aiResponse.all_questions);
		if (normalizedGroup) {
			setChatHistory((prev) => [...prev, { role: "ai", content: aiResponse.msg ?? "" }]);
		}
		setAiMessage(aiResponse.msg || "");
		setAllQuestions(normalizedAll);
		const continueValue = (data?.continue_chat ?? aiResponse.continue_chat) as 0 | 1 | undefined;
		setContinueChat(continueValue === 1 ? 1 : 0);
		setCurrentIndex(typeof aiResponse.index === "number" ? aiResponse.index : currentIndex);

		if (normalizedGroup) {
			reset(normalizedGroup);
			setIsReviewMode(false);
		} else if (normalizedAll.length > 0) {
			resetAll({ questionSets: normalizedAll });
			setIsReviewMode(true);
		}
	};

	const fetchInitialCase = async () => {
		setIsInitialLoading(true);
		try {
			if (!ensureContextReady()) return;
			const payload = buildPayload({
				current_question_group: defaultGroup,
				all_questions: [],
				index: 0,
				action_type: "next",
			});
			const res = await questionsFlow(payload as any).unwrap();
			applyResponse(res);
		} catch (err: any) {
			toast.error(err?.message || err?.data?.message || "Unable to start question flow.");
		} finally {
			setIsInitialLoading(false);
		}
	};

	const submitCurrentGroup = handleSubmit(async (values) => {
		console.log(values, "values");
		if (!ensureContextReady()) return;
		setIsSubmitting(true);
		try {
			let newHistory = {
				role: "user",
				group: cleanGroup(values),
			} as ChatItem;
			setChatHistory((prev) => [...prev, newHistory]);

			const payload = buildPayload({
				current_question_group: cleanGroup(values),
				all_questions: allQuestions,
				index: currentIndex || 1,
				action_type: "next",
			});
			const res = await questionsFlow(payload as any).unwrap();
			applyResponse(res);
		} catch (err: any) {
			toast.error(err?.message || err?.data?.message || "Unable to save questions. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	});

	const submitAllQuestions = handleSubmitAll(async (values) => {
		if (!ensureContextReady()) return;
		setIsSubmitting(true);
		try {
			const sanitized = normalizeQuestions(values.questionSets);
			const payload = buildPayload({
				current_question_group: null,
				all_questions: sanitized,
				index: Math.max((currentIndex || 8) + 1, 9),
				action_type: "finalize",
			});
			const res = await questionsFlow(payload as any).unwrap();
			applyResponse(res);
		} catch (err: any) {
			toast.error(err?.message || err?.data?.message || "Unable to finalize questions.");
		} finally {
			setIsSubmitting(false);
		}
	});

	// const renderMessage = () => {
	// 	if (!aiMessage) return null;
	// 	return (
	// 		<MessageShell>
	// 			<ReactMarkdown remarkPlugins={[remarkGfm]}>{aiMessage}</ReactMarkdown>
	// 		</MessageShell>
	// 	);
	// };

	const renderCurrentGroupForm = () => (
		<div className="chat-list justify-start pl-14" ref={messageStartRef}>
			<Avatar
				src="/images/bellagent-logo-icon2.svg"
				sx={{ width: 40, height: 40 }}
				className={`chat-avatar left-0`}
			>
				Bellagent
			</Avatar>
			<div className="message-area">
				<div className="message-top">
					<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">Bellagent</span>
				</div>
				<div className="message-box ai">
					<form onSubmit={submitCurrentGroup} className="mt-6">
						<div className="mb-4">
							<label htmlFor="" className="field-label">
								Factor
							</label>
							<TextField
								fullWidth
								className="field"
								placeholder="Enter factor"
								{...register("factor")}
								error={Boolean(errors.factor)}
								helperText={errors.factor?.message}
								disabled={isSubmitting}
							/>
						</div>

						<div className="mb-4">
							<label htmlFor="" className="field-label">
								Primary questions
							</label>
							<div className="space-y-4">
								{primaryQuestions.map((_, index) => (
									<div key={`primary-${index}`} className="flex items-start gap:0-5 sm:gap-1">
										<textarea
											className="field !h-[96px]"
											rows={2}
											placeholder="Add primary question"
											{...register(`primary_questions.${index}` as const)}
											disabled={isSubmitting}
										/>
										<button
											type="button"
											className="icon-btn sm"
											onClick={() => removePrimary(index)}
											disabled={isSubmitting}
										>
											<img
												src="/images/icons/delete-icon-light.svg"
												alt="Delete"
												className="default"
											/>
										</button>
									</div>
								))}
								{errors.primary_questions?.root?.message && (
									<p className="text-sm text-red-500 dark:text">
										{errors.primary_questions.root.message}
									</p>
								)}
								{typeof errors.primary_questions?.message === "string" && (
									<p className="text-sm text-red-500">{errors.primary_questions.message}</p>
								)}
								{Array.isArray(errors.primary_questions) &&
									errors.primary_questions.map(
										(err, idx) =>
											err?.message && (
												<p key={idx} className="text-sm text-red-500">
													{err.message}
												</p>
											)
									)}
								<div className="flex flex-wrap justify-end">
									<button
										type="button"
										className="site-btn border-btn gray text-sm px-3 py-1.5 w-fit"
										onClick={addPrimary}
										disabled={isSubmitting || viewMode}
									>
										Add question
									</button>
								</div>
							</div>
						</div>

						<div className="mb-4">
							<label htmlFor="" className="field-label">
								Follow-up questions
							</label>
							<div className="space-y-2">
								{followUpQuestions.map((_, index) => (
									<div key={`follow-up-${index}`} className="flex items-start gap-2">
										<textarea
											className="field !h-[96px]"
											rows={2}
											placeholder="Add follow-up question"
											{...register(`follow_up_questions.${index}` as const)}
											disabled={isSubmitting}
										/>
										<button
											type="button"
											className="icon-btn sm"
											onClick={() => removeFollowUp(index)}
											disabled={isSubmitting}
										>
											<img
												src="/images/icons/delete-icon-light.svg"
												alt="Delete"
												className="default"
											/>
										</button>
										{typeof errors.follow_up_questions?.message === "string" && (
											<p className="text-sm text-red-500">{errors.follow_up_questions.message}</p>
										)}
									</div>
								))}
								{errors.follow_up_questions?.root?.message && (
									<p className="text-sm text-red-500">{errors.follow_up_questions.root.message}</p>
								)}
								{Array.isArray(errors.follow_up_questions) &&
									errors.follow_up_questions.map(
										(err, idx) =>
											err?.message && (
												<p key={idx} className="text-sm text-red-500">
													{err.message}
												</p>
											)
									)}
								<div className="flex flex-wrap justify-end">
									<button
										type="button"
										className="site-btn border-btn gray text-sm px-3 py-1.5 w-fit"
										onClick={addFollowUp}
										disabled={isSubmitting || viewMode}
									>
										Add question
									</button>
								</div>
							</div>
						</div>

						<div className="ml-auto w-60">
							<button type="submit" className="site-btn w-full" disabled={isSubmitting}>
								{isSubmitting
									? "Saving..."
									: currentIndex >= 8
										? "Save and review all questions"
										: `Save and review next question (${Math.min(currentIndex + 1, 8)}/8)`}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);

	const allQuestionSets = watchAll("questionSets") || [];

	const addPrimaryToSet = (setIndex: number) => {
		const updated = [...allQuestionSets];
		updated[setIndex] = cleanGroup(updated[setIndex]);
		updated[setIndex].primary_questions.push("");
		setAllValue("questionSets", updated);
	};

	const removePrimaryFromSet = (setIndex: number, questionIndex: number) => {
		const updated = [...allQuestionSets];
		const items = updated[setIndex]?.primary_questions || [];
		items.splice(questionIndex, 1);
		updated[setIndex].primary_questions = items.length ? items : [""];
		setAllValue("questionSets", updated);
	};

	const addFollowUpToSet = (setIndex: number) => {
		const updated = [...allQuestionSets];
		updated[setIndex] = cleanGroup(updated[setIndex]);
		updated[setIndex].follow_up_questions.push("");
		setAllValue("questionSets", updated);
	};

	const removeFollowUpFromSet = (setIndex: number, questionIndex: number) => {
		const updated = [...allQuestionSets];
		const items = updated[setIndex]?.follow_up_questions || [];
		items.splice(questionIndex, 1);
		updated[setIndex].follow_up_questions = items.length ? items : [""];
		setAllValue("questionSets", updated);
	};

	const renderAllQuestionsForm = () => (
		<div className="chat-list justify-start pl-14" ref={messageStartRef}>
			<Avatar
				src="/images/bellagent-logo-icon2.svg"
				sx={{ width: 40, height: 40 }}
				className={`chat-avatar left-0`}
			>
				Bellagent
			</Avatar>
			<div className="message-area">
				<div className="message-top">
					<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">Bellagent</span>
				</div>
				<div className="message-box ai">
					<form className="space-y-4" onSubmit={submitAllQuestions}>
						<div className="space-y-4">
							{allQuestionSets.map((set, setIndex) => (
								<div
									key={`${set.factor}-${setIndex}`}
									className="rounded-[14px] border border-gray-200 bg-white p-4 shadow-sm space-y-3"
								>
									<div className="space-y-1">
										<InputLabel text={`Factor ${setIndex + 1}`} />
										<TextField
											fullWidth
											placeholder="Enter factor"
											{...registerAll(`questionSets.${setIndex}.factor` as const)}
											error={Boolean(allErrors.questionSets?.[setIndex]?.factor)}
											helperText={allErrors.questionSets?.[setIndex]?.factor?.message}
											disabled={isSubmitting}
										/>
									</div>

									<div className="space-y-2">
										<InputLabel text="Primary questions" />
										{(set.primary_questions || []).map((_, qIndex) => (
											<div
												key={`${setIndex}-primary-${qIndex}`}
												className="flex items-start gap-2"
											>
												<textarea
													className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-[0_1px_2px_rgba(15,23,42,0.08)] focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
													rows={2}
													placeholder="Add primary question"
													{...registerAll(
														`questionSets.${setIndex}.primary_questions.${qIndex}` as const
													)}
													disabled={isSubmitting}
												/>
												<button
													type="button"
													className="site-btn border-btn gray px-2 py-2 text-xs"
													onClick={() => removePrimaryFromSet(setIndex, qIndex)}
													disabled={isSubmitting || viewMode}
												>
													Remove
												</button>
											</div>
										))}
										{Array.isArray(allErrors.questionSets?.[setIndex]?.primary_questions) &&
											allErrors.questionSets?.[setIndex]?.primary_questions?.map(
												(err, qIdx) =>
													err?.message && (
														<p key={qIdx} className="text-sm text-red-500">
															{err.message}
														</p>
													)
											)}
										<div className="flex flex-wrap justify-end">
											<button
												type="button"
												className="site-btn border-btn gray text-sm px-3 py-1.5 w-fit"
												onClick={() => addPrimaryToSet(setIndex)}
												disabled={isSubmitting || viewMode}
											>
												Add question
											</button>
										</div>
									</div>

									<div className="space-y-2">
										<InputLabel text="Follow-up questions" />
										{(set.follow_up_questions || []).map((_, qIndex) => (
											<div
												key={`${setIndex}-follow-${qIndex}`}
												className="flex items-start gap-2"
											>
												<textarea
													className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-[0_1px_2px_rgba(15,23,42,0.08)] focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
													rows={2}
													placeholder="Add follow-up question"
													{...registerAll(
														`questionSets.${setIndex}.follow_up_questions.${qIndex}` as const
													)}
													disabled={isSubmitting}
												/>
												<button
													type="button"
													className="site-btn border-btn gray px-2 py-2 text-xs"
													onClick={() => removeFollowUpFromSet(setIndex, qIndex)}
													disabled={isSubmitting || viewMode}
												>
													Remove
												</button>
											</div>
										))}
										{Array.isArray(allErrors.questionSets?.[setIndex]?.follow_up_questions) &&
											allErrors.questionSets?.[setIndex]?.follow_up_questions?.map(
												(err, qIdx) =>
													err?.message && (
														<p key={qIdx} className="text-sm text-red-500">
															{err.message}
														</p>
													)
											)}
										<div className="flex flex-wrap justify-end">
											<button
												type="button"
												className="site-btn border-btn gray text-sm px-3 py-1.5 w-fit"
												onClick={() => addFollowUpToSet(setIndex)}
												disabled={isSubmitting || viewMode}
											>
												Add question
											</button>
										</div>
									</div>
								</div>
							))}
						</div>
						{!canProceed && (
							<button type="submit" className="site-btn w-full" disabled={isSubmitting}>
								{isSubmitting ? "Saving..." : "Save questions"}
							</button>
						)}
					</form>
				</div>
			</div>
		</div>
	);

	const canProceed = continueChat === 1;
	const viewMode = previousData && previousData.continue_chat == 1 ? true : false;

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
					maxWidth: "1100px",
					borderRadius: "14px",
				},
			}}
		>
			<DialogTitle className="!text-left">
				Instruct Agent
				{/* <IconButton onClick={onClose} size="small" aria-label="Close">
					<CloseIcon fontSize="small" />
				</IconButton> */}
			</DialogTitle>
			<DialogContent className="space-y-5">
				<span>Follow the steps below to configure your agent</span>
				<div className="agentCreate-steps mt-1 !mb-0">
					{STEP_LABELS.map((step, index) => (
						<div key={step} className="step-btnset">
							<span className={`step-btn ${index === CURRENT_STEP_INDEX ? "active" : ""}`}>
								{index < CURRENT_STEP_INDEX && (
									<img src="/images/icons/check-circle.svg" alt="" className="step-check" />
								)}
								{step}
							</span>
							{index < STEP_LABELS.length - 1 && (
								<img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />
							)}
						</div>
					))}
				</div>

				<div className="n-border-box">
					{isInitialLoading ? (
						<div className="flex items-center justify-center py-10">
							<CircularProgress size={32} />
						</div>
					) : missingContext ? (
						<div className="rounded-[14px] border border-red-200 bg-red-50 p-4 shadow-sm space-y-2">
							<p className="text-sm font-semibold text-red-700">Setup details missing</p>
							<p className="text-sm text-red-700">
								We need your saved qualification factors from the previous step to continue. Please
								complete Step 3 first.
							</p>
						</div>
					) : (
						<div className="ai-chat-container flex flex-col p-4 space-y-3 overflow-y-auto h-full bg-gray-50 rounded-xl">
							{chatHistory.map((item, idx) => {
								if (item.role === "ai") {
									return (
										<ChatType key={idx} role="ai">
											<ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
										</ChatType>
									);
								}

								return (
									<ChatType key={idx} role="user">
										<QuestionGroup group={item.group} />
									</ChatType>
								);
							})}

							{!isReviewMode && renderCurrentGroupForm()}
							{isReviewMode && renderAllQuestionsForm()}
						</div>
					)}

					<p className="text-dark dark:text-white text-[14px] leading-[21px] mt-10">
						Your qualification questions are now finalized. Let’s move on to training your agent with
						supporting knowledge and defining fallback behavior for uncertain or incomplete answers.
					</p>
					<button
						type="button"
						className="site-btn border-btn gray v2 w-full mt-6"
						onClick={onNext}
						disabled={!canProceed || viewMode}
					>
						Continue to Step 4: Knowledge and Fallback Behavior
					</button>
				</div>
				<div className="flex flex-wrap justify-between gap-3">
					<button type="button" className="site-btn border-btn gray v2" onClick={onClose}>
						Previous step
					</button>
					<button
						type="button"
						className="site-btn border-btn gray v2"
						onClick={() => {
							if (viewMode) {
								onNext();
							} else {
								if (onSaveForLater) {
									onSaveForLater();
								}
							}
						}}
					>
						{viewMode ? "Next" : "Save for later"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

const QuestionGroup = ({ group }: { group: QuestionGroup }) => (
	<div className="space-y-1 text-sm">
		<h4 className="font-semibold text-gray-900">{group.factor}</h4>
		<p className="font-semibold text-gray-700">Primary questions</p>
		<ul className="list-disc pl-5 space-y-1">
			{group.primary_questions.map((q, i) => (
				<li key={i} className="text-gray-800">
					{q}
				</li>
			))}
		</ul>
		<p className="font-semibold text-gray-700">Follow-up questions</p>
		<ul className="list-disc pl-5 space-y-1">
			{group.follow_up_questions.map((q, i) => (
				<li key={i} className="text-gray-800">
					{q}
				</li>
			))}
		</ul>
	</div>
);

type ChatTypeProps = {
	role: "ai" | "user";
	children: React.ReactNode;
};

const ChatType: React.FC<ChatTypeProps> = ({ role, children }) => {
	const isAI = role === "ai";

	return (
		<div className={`flex w-full mb-4 text-left ${isAI ? "justify-start" : "justify-end"}`}>
			{isAI && (
				<img
					src="/images/bellagent-logo-icon2.svg"
					alt="AI"
					className="w-10 h-10 rounded-full mr-3 flex-shrink-0"
				/>
			)}

			<div className={`max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-6 shadow`}>{children}</div>
		</div>
	);
};
