// import CloseIcon from "@mui/icons-material/Close";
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
import { LinkRenderer } from "./LinkRenderer";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import WorkflowStepper from "./WorkflowStepper";

import { type IcpData, useQualificationsFlowMutation } from "@/store/api/aiApisViaBackend";

type DeterministicStep3Props = {
	open: boolean;
	onClose: () => void;
	onNextStep: () => void;
	onBack?: () => void;
	industry?: string;
	subIndustry?: string;
	onFactorsResolved?: (factors: Factor[]) => void;
	previousData?: {
		continue_chat: boolean;
		converstation: Record<string, string>;
		final_result: {
			factors: QualificationFactor[];
			poor_fit_lead: LeadExample[];
			strong_qualified_lead: LeadExample[];
		};
		ai_response: {
			msg: string;
			msg_2: string;
			factors: QualificationFactor[];
			poor_fit_lead: LeadExample[];
			strong_qualified_lead: LeadExample[];
		};
		data: {
			retry_count: number;
		};
	};
	customMutationFn?: any;
	icpData?: IcpData;
	hideAdjustRegenerate?: boolean;
	stepLabels?: string[];
	currentStepIndex?: number;
	skipFinalSubmission?: boolean;
	isLoading?: boolean;
	isDisabled?: boolean;
};

export type QualificationFactor = {
	name: string;
	description: string;
	influence: string;
};

type Factor = QualificationFactor;

type LeadExample = {
	factor_name: string;
	example: string;
};

type AiQualificationResponse = {
	msg?: string;
	msg_2?: string | null;
	factors?: Factor[];
	strong_qualified_lead?: LeadExample[];
	poor_fit_lead?: LeadExample[];
	continue_chat?: 0 | 1;
};

type TimelineEntry =
	| { id: string; type: "message"; text: string }
	| { id: string; type: "factors" }
	| { id: string; type: "comparison"; side?: "ai" | "user" }
	| { id: string; type: "choices" };

type QualificationsPayload = {
	agent_id: string;
	flow_nodes_catalog: string;
	industry: string;
	sub_industry: string;
	factors: Factor[];
	strong_qualified_lead: LeadExample[];
	poor_fit_lead: LeadExample[];
	index: number;
	user_response: number;
	retry_count?: number;
	icp_data?: IcpData;
};

const FLOW_CATALOG_KEY = "inbound_lead_qualifier_ai_instruction";
const DEFAULT_STEP_LABELS = ["1. Instruct", "2. Customer", "3. Qualifications", "4. Knowledge"];
// const CURRENT_STEP_INDEX = 2; // REMOVED
const sanitizeFactors = (factors?: QualificationFactor[] | null): QualificationFactor[] =>
	Array.isArray(factors)
		? factors
				.map((f) => ({
					name: f.name || "",
					description: f.description || "",
					influence: f.influence || "",
				}))
				.filter((f) => f.name || f.description || f.influence)
		: [];

const factorSchema = z.object({
	name: z.string(),
	description: z.string(),
	influence: z.string().trim().min(1, "Select influence"),
});

const factorsSchema = z.object({
	factors: z.array(factorSchema),
});

const exampleSchema = z.object({
	factor_name: z.string(),
	example: z.string().trim().min(1, "Example is required"),
});

const examplesSchema = z.object({
	strong: z.array(exampleSchema),
	poor: z.array(exampleSchema),
});

type FactorsFormValues = z.infer<typeof factorsSchema>;
type ExamplesFormValues = z.infer<typeof examplesSchema>;

const formatMessage = (msg?: string | null) => (msg ? msg.replace(/\\n/g, "\n") : "");

const buildTimelineMessage = (text?: string | null): TimelineEntry | null =>
	text ? { id: `msg-${Date.now()}-${Math.random().toString(16).slice(2)}`, type: "message", text } : null;

const createBasePayload = ({
	agentId,
	industry,
	subIndustry,
	index,
	user_response,
	factors,
	strong_qualified_lead,
	poor_fit_lead,
	retry_count,
	icp_data,
}: Omit<QualificationsPayload, "agent_id" | "flow_nodes_catalog" | "industry" | "sub_industry"> & {
	agentId: string;
	industry: string;
	subIndustry: string;
}): QualificationsPayload => ({
	agent_id: agentId,
	flow_nodes_catalog: FLOW_CATALOG_KEY,
	industry,
	sub_industry: subIndustry,
	factors,
	strong_qualified_lead,
	poor_fit_lead,
	index,
	user_response,
	retry_count,
	icp_data,
});

export default function DeterministicStep3({
	open,
	onClose,
	onNextStep,
	onBack,
	industry,
	subIndustry,
	onFactorsResolved,
	previousData,
	customMutationFn,
	icpData,
	hideAdjustRegenerate,
	stepLabels = DEFAULT_STEP_LABELS,
	currentStepIndex = 2,
	skipFinalSubmission,
	isLoading = false,
	isDisabled = false,
}: DeterministicStep3Props & { customMutationFn?: any }) {
	const { id } = useParams<{ id: string }>();
	const agentId = useMemo(() => id || "", [id]);
	const resolvedIndustry = industry || "";
	const resolvedSubIndustry = subIndustry || "";

	const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
	const [optionsPrompt, setOptionsPrompt] = useState("");
	const [isInitialLoading, setIsInitialLoading] = useState(false);
	const [isSavingFactors, setIsSavingFactors] = useState(false);
	const [isProcessingChoice, setIsProcessingChoice] = useState(false);
	const [factorsLocked, setFactorsLocked] = useState(false);

	const isAnyLoading = isLoading || isInitialLoading || isSavingFactors || isProcessingChoice;
	const isAnyDisabled = isDisabled || isSavingFactors || isProcessingChoice;
	// Move isView definition up so it's accessible in renderChoices
	const isView = Boolean(previousData?.continue_chat);

	const [editingExamples, setEditingExamples] = useState(false);
	const [selectedOption, setSelectedOption] = useState<1 | 2 | 3 | null>(null);
	/* eslint-disable @typescript-eslint/no-unused-vars */
	const [_latestExamples, setLatestExamples] = useState<ExamplesFormValues>({ strong: [], poor: [] });
	const [canProceed, setCanProceed] = useState(false);
	const [latestFactors, setLatestFactors] = useState<QualificationFactor[]>([]);
	const [messageTwo, setMessageTwo] = useState("");
	const [retryCount, setRetryCount] = useState(previousData?.data?.retry_count ?? 0);
	const retryRef = useRef(previousData?.data?.retry_count ?? 0);

	useEffect(() => {
		if (latestFactors.length && onFactorsResolved) {
			onFactorsResolved(latestFactors);
		}
		// onFactorsResolved is intentionally omitted to avoid re-triggering when parent recreates the callback
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [latestFactors]);

	const chatContainerRef = useRef<HTMLDivElement | null>(null);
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
	}, [timeline]);

	/* eslint-disable @typescript-eslint/no-unused-vars */
	// const _comparisonRef = useRef<HTMLDivElement | null>(null);

	const [defaultMutation] = useQualificationsFlowMutation();
	const qualificationsFlow = customMutationFn || defaultMutation;

	const ensureContextReady = () => {
		if (!agentId || !resolvedIndustry || !resolvedSubIndustry) {
			toast.error("Missing required setup details. Please complete previous steps.");
			return false;
		}
		return true;
	};

	const {
		control,
		handleSubmit: handleSubmitFactors,
		reset: resetFactorsForm,
		getValues: getFactorValues,
		register: registerFactors,
		formState: { errors: factorErrors },
	} = useForm<FactorsFormValues>({
		resolver: zodResolver(factorsSchema),
		defaultValues: { factors: [] },
		mode: "onBlur",
	});

	const { fields: factorFields } = useFieldArray({
		control,
		name: "factors",
	});

	const {
		control: examplesControl,
		reset: resetExamplesForm,
		getValues: getExampleValues,
		trigger: triggerExamples,
		register: registerExamples,
		formState: { errors: exampleErrors },
	} = useForm<ExamplesFormValues>({
		resolver: zodResolver(examplesSchema),
		defaultValues: { strong: [], poor: [] },
		mode: "onBlur",
	});

	const { fields: strongFields } = useFieldArray({
		control: examplesControl,
		name: "strong",
	});

	const { fields: poorFields } = useFieldArray({
		control: examplesControl,
		name: "poor",
	});

	useEffect(() => {
		if (open) {
			if (previousData) {
				const retry = previousData?.data?.retry_count ?? 0;
				setRetryCount(retry);
				retryRef.current = retry;
			}
			// ===== FINAL RESULT (NON EDITABLE) =====
			if (previousData && previousData.final_result) {
				// Resuming -> allow scroll
				shouldScrollRef.current = true;
				setCanProceed(Boolean(previousData.continue_chat));

				setTimeline([
					{
						id: "options-message",
						text: "",
						type: "message",
					},
					{
						id: "factors-block",

						type: "factors",
					},
					{
						id: "comparison-block",

						type: "comparison",
					},
					{
						id: "choices-block",

						type: "choices",
					},
				]);

				// setOptionsPrompt(prompt);
				setFactorsLocked(true);

				setLatestFactors(sanitizeFactors(previousData.final_result.factors));
				// console.log(previousData.final_result);
				resetFactorsForm({
					factors: sanitizeFactors(previousData.final_result.factors).map((factor: QualificationFactor) => ({
						...factor,
						influence: factor.influence || "",
					})),
				});
				resetExamplesForm({
					strong: previousData.final_result.strong_qualified_lead || [],
					poor: previousData.final_result.poor_fit_lead || [],
				});
				setLatestExamples({
					strong: previousData.final_result.strong_qualified_lead || [],
					poor: previousData.final_result.poor_fit_lead || [],
				});
			}

			// ===== AI RESPONSE (EDITABLE / NO EXAMPLES) =====
			else if (previousData?.ai_response) {
				shouldScrollRef.current = true;
				setFactorsLocked(false);

				const introMessage = buildTimelineMessage(formatMessage(previousData.ai_response.msg));

				const entries: TimelineEntry[] = [];

				if (introMessage) entries.push(introMessage);

				entries.push({
					id: "factors-block",
					type: "factors",
				});

				setTimeline(entries);

				const factors = previousData.ai_response.factors || [];

				setLatestFactors(sanitizeFactors(factors));

				resetFactorsForm({
					factors: sanitizeFactors(factors).map((factor) => ({
						...factor,
						influence: factor.influence || "",
					})),
				});

				// ❗ examples hide
				resetExamplesForm({ strong: [], poor: [] });
				setLatestExamples({ strong: [], poor: [] });
			} else {
				// Starting fresh -> NO auto scroll
				shouldScrollRef.current = false;
				void fetchInitialCase();
			}
		} else {
			setTimeline([]);
			setOptionsPrompt("");
			setFactorsLocked(false);
			setEditingExamples(false);
			setSelectedOption(null);
			resetFactorsForm({ factors: [] });
			resetExamplesForm({ strong: [], poor: [] });
			setLatestExamples({ strong: [], poor: [] });
			setCanProceed(false);
		}
	}, [open, agentId, resolvedIndustry, resolvedSubIndustry, previousData]);

	// console.log(previousData);

	const callQualificationsFlow = async (
		payload: QualificationsPayload
	): Promise<{ aiResponse: AiQualificationResponse; factors: QualificationFactor[] }> => {
		const res = (await qualificationsFlow(payload).unwrap()) as any;
		const finalResult = res?.final_result || res?.data?.final_result;
		const aiResponse = res?.aiResponse || res?.data?.aiResponse;
		if (!aiResponse) throw new Error("No data returned from server.");

		// 👇 retry_count set
		const newRetry = Math.min(res?.retry_count ?? payload.retry_count ?? 0);
		setRetryCount(newRetry);
		retryRef.current = newRetry;
		const finalFactors = sanitizeFactors(finalResult?.factors || aiResponse?.factors);
		return { aiResponse: aiResponse as AiQualificationResponse, factors: finalFactors };
	};

	const fetchInitialCase = async () => {
		setIsInitialLoading(true);
		setOptionsPrompt("");
		setFactorsLocked(false);
		setEditingExamples(false);
		setSelectedOption(null);
		resetFactorsForm({ factors: [] });
		resetExamplesForm({ strong: [], poor: [] });
		setLatestExamples({ strong: [], poor: [] });
		setLatestFactors([]);
		setTimeline([]);

		if (!resolvedIndustry || !resolvedSubIndustry) {
			toast.error("Industry details missing. Please complete the previous step.");
			setIsInitialLoading(false);
			return;
		}

		try {
			const payload = createBasePayload({
				agentId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 0,
				user_response: 0,
				retry_count: retryRef.current,
				icp_data: icpData,
				factors: [],
				strong_qualified_lead: [],
				poor_fit_lead: [],
			});

			const { aiResponse, factors } = await callQualificationsFlow(payload);
			setLatestFactors(factors);
			setCanProceed(Boolean(aiResponse.continue_chat));
			setMessageTwo(aiResponse.msg_2 ?? "");
			const introMessage = buildTimelineMessage(formatMessage(aiResponse.msg));

			resetFactorsForm({
				factors: factors.map((factor: QualificationFactor) => ({
					...factor,
					influence: factor.influence || "",
				})),
			});

			const entries: TimelineEntry[] = [];
			if (introMessage) entries.push(introMessage);
			entries.push({ id: "factors-block", type: "factors" });
			setTimeline(entries);
		} catch (err: any) {
			// toast.error(err?.message || "Unable to start qualification flow.");
		} finally {
			setIsInitialLoading(false);
		}
	};

	const handleSaveFactors = async (values: FactorsFormValues) => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		if (!ensureContextReady()) return;
		setIsSavingFactors(true);
		setSelectedOption(null);
		setEditingExamples(false);
		setOptionsPrompt("");

		try {
			const sanitizedFactors = values.factors.map((factor) => ({
				name: factor.name,
				description: factor.description,
				influence: factor.influence,
			}));

			const payload = createBasePayload({
				agentId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 1,
				user_response: 0,
				retry_count: retryRef.current,
				factors: sanitizedFactors,
				strong_qualified_lead: [],
				poor_fit_lead: [],
				icp_data: icpData,
			});

			const { aiResponse, factors: returnedFactors } = await callQualificationsFlow(payload);
			setLatestFactors(returnedFactors);
			setCanProceed(Boolean(aiResponse.continue_chat));
			const prompt = aiResponse.msg_2 ? formatMessage(aiResponse.msg_2) : "";
			setTimeline((prev) => {
				const comparisonMessage = buildTimelineMessage(formatMessage(aiResponse.msg));

				const updatedTimeline: TimelineEntry[] = prev.filter(
					(entry) => entry.type !== "comparison" && entry.type !== "choices" && entry.id !== "options-message"
				);
				if (comparisonMessage) updatedTimeline.push(comparisonMessage);
				updatedTimeline.push({ id: "comparison-block", type: "comparison" });

				if (prompt) {
					updatedTimeline.push({
						id: "options-message",
						type: "message",
						text: prompt,
					});
				}
				updatedTimeline.push({ id: "choices-block", type: "choices" });

				return updatedTimeline;
			});

			resetExamplesForm({
				strong: aiResponse.strong_qualified_lead || [],
				poor: aiResponse.poor_fit_lead || [],
			});
			setLatestExamples({
				strong: aiResponse.strong_qualified_lead || [],
				poor: aiResponse.poor_fit_lead || [],
			});

			setOptionsPrompt(prompt);
			setFactorsLocked(true);
		} catch (err: any) {
			toast.error(err?.message || "Unable to save qualification factors.");
		} finally {
			setIsSavingFactors(false);
		}
	};

	const submitFinal = async () => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		if (!ensureContextReady()) return;
		const isValid = await triggerExamples();
		if (!isValid) return;

		if (skipFinalSubmission) {
			onNextStep();
			return;
		}

		const factors = getFactorValues().factors;
		const examples = getExampleValues();

		setIsProcessingChoice(true);
		try {
			const payload = createBasePayload({
				agentId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 1,
				user_response: 3,
				retry_count: retryRef.current,
				factors,
				strong_qualified_lead: examples.strong,
				poor_fit_lead: examples.poor,
			});

			const { aiResponse, factors: returnedFactors } = await callQualificationsFlow(payload);
			setLatestFactors(returnedFactors.length ? returnedFactors : factors);
			setCanProceed(Boolean(aiResponse.continue_chat));
			setEditingExamples(false);
			if (!aiResponse.continue_chat) {
				toast.error("Please complete the conversation before proceeding.");
				return;
			}
			onFactorsResolved?.(returnedFactors.length ? returnedFactors : factors);
			onNextStep();
		} catch (err: any) {
			toast.error(err?.message || "Unable to proceed to the next step.");
		} finally {
			setIsProcessingChoice(false);
		}
	};

	const handleSeeAnotherComparison = async () => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		if (!ensureContextReady()) return;

		setSelectedOption(2);
		const isValid = await triggerExamples();
		if (!isValid) {
			setSelectedOption(null);
			return;
		}

		const factors = getFactorValues().factors;
		const examples = getExampleValues();

		setIsProcessingChoice(true);

		try {
			const payload = createBasePayload({
				agentId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 1,
				user_response: 2,
				retry_count: retryRef.current,
				factors,
				strong_qualified_lead: examples.strong,
				poor_fit_lead: examples.poor,
			});

			const { aiResponse, factors: returnedFactors } = await callQualificationsFlow(payload);

			// Save returned factors
			setLatestFactors(returnedFactors.length ? returnedFactors : factors);
			setCanProceed(Boolean(aiResponse.continue_chat));

			const newComparisonMessage: any = buildTimelineMessage(formatMessage(aiResponse.msg));
			const newPrompt = aiResponse.msg_2 ? formatMessage(aiResponse.msg_2) : "";

			setTimeline(
				(prev) =>
					[
						...prev.map((entry) =>
							// Mark previous choices as answered
							entry.type === "choices" ? { ...entry, answered: true } : entry
						),
						newComparisonMessage && {
							id: `cmp-${Date.now()}`,
							type: "message",
							text: newComparisonMessage?.text ?? "",
						},
						{ id: `comparison-block-${Date.now()}`, type: "comparison" },
						newPrompt && { id: `options-message-${Date.now()}`, type: "message", text: newPrompt },
						{ id: `choices-block-${Date.now()}`, type: "choices" },
					].filter(Boolean) as TimelineEntry[]
			);

			resetExamplesForm({
				strong: aiResponse.strong_qualified_lead || [],
				poor: aiResponse.poor_fit_lead || [],
			});
			setLatestExamples({
				strong: aiResponse.strong_qualified_lead || [],
				poor: aiResponse.poor_fit_lead || [],
			});

			setOptionsPrompt(newPrompt);
			setEditingExamples(false);
		} catch (err: any) {
			toast.error(err?.message || "Unable to fetch another comparison.");
		} finally {
			setIsProcessingChoice(false);
			setSelectedOption(null);
		}
	};

	const renderMessage = (entry: Extract<TimelineEntry, { type: "message" }>) => {
		const isUser = entry.id.startsWith("user-");

		return (
			<div key={entry.id} className={`chat-list ${isUser ? "justify-end pr-14" : "justify-start pl-14"}`}>
				{!isUser && (
					<>
						<Avatar
							src="/images/bellagent-logo-icon2.svg"
							sx={{ width: 40, height: 40 }}
							className="chat-avatar left-0"
						/>
						<span className="nm sm-view">Bellagent</span>
					</>
				)}

				<div className="message-area">
					<div className="message-top">
						<span className="nm ai-nm">Bellagent</span>
					</div>
					<div className={`message-box ${isUser ? "user" : "ai"} w-full`}>
						<ReactMarkdown
							remarkPlugins={[remarkGfm]}
							components={{
								a: LinkRenderer,
							}}
						>
							{entry.text}
						</ReactMarkdown>
					</div>
				</div>
			</div>
		);
	};

	const pushUserReply = (text: string) => {
		setTimeline((prev) => [
			...prev,
			{
				id: `user-${Date.now()}`,
				type: "message",
				text,
			},
		]);
	};

	const renderFactorsTable = () => (
		<div className="chat-list justify-start pl-14" key="factors-table">
			<div className="message-area w-full">
				<div className="message-box ai w-full">
					{/* <div className="flex items-center justify-between mb-3"> */}
					{/* <div>
							<p className="text-base font-semibold text-gray-900 dark:text-white">
								Qualification factors
							</p>
							<p className="text-sm text-gray-600 dark:text-gray-200">
								Set the influence for each factor. These stay read-only after you save.
							</p>
						</div> */}
					{factorsLocked && (
						<div className="flex items-center justify-between mb-3">
							<span className="text-sm font-semibold text-success-700 dark:text-[var(--success-500)]">
								Saved
							</span>
						</div>
					)}
					{/* </div> */}
					<div className="overflow-x-auto">
						<table className="w-full text-sm sm-view">
							<thead>
								<tr className="text-left text-gray-700 dark:text-gray-200">
									<th className="py-2 pr-3 font-medium">Qualification factors</th>
									{/* <th className="py-2 pr-3 font-medium">Description</th> */}
									<th className="py-2 font-medium">Influence</th>
								</tr>
							</thead>
							<tbody>
								{factorFields.map((field, index) => (
									<tr key={field.id} className="align-top">
										<td className="py-3 pr-3">
											<input
												type="hidden"
												defaultValue={field.name}
												{...registerFactors(`factors.${index}.name` as const)}
											/>
											<p className="font-semibold">{field.name}</p>

											{/* </td>
										<td className="py-3 pr-3 w-[50%]"> */}
											<input
												type="hidden"
												defaultValue={field.description}
												{...registerFactors(`factors.${index}.description` as const)}
											/>
											<p className="text-gray-700 dark:text-gray-200 leading-relaxed">
												{field.description}
											</p>
										</td>
										<td className="py-3 w-1/4">
											<TextField
												select
												size="small"
												fullWidth
												disabled={factorsLocked || isAnyDisabled}
												{...registerFactors(`factors.${index}.influence` as const)}
												defaultValue={field.influence}
												error={Boolean(factorErrors.factors?.[index]?.influence)}
												helperText={factorErrors.factors?.[index]?.influence?.message || ""}
												className="field"
											>
												<MenuItem value="">Select</MenuItem>
												<MenuItem value="Low">Low</MenuItem>
												<MenuItem value="Moderate">Moderate</MenuItem>
												<MenuItem value="High">High</MenuItem>
											</TextField>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<div className="mt-5">
						{!factorsLocked && messageTwo && (
							<div className="w-full rounded-md bg-gray-50 border border-gray-200 px-4 py-3 text-sm text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300">
								{messageTwo}
							</div>
						)}

						{/* {retryCount >= 3 && (
							<p className="text-xs text-red-500 mt-2">
								You have reached the maximum regeneration attempts.
							</p>
						)} */}

						{!factorsLocked && (
							<div className="flex justify-end gap-3 mt-4">
								{/*  Regenerate button only if retryCount < 3 */}

								{retryCount <= 2 && (
									<button
										type="button"
										className="site-btn border-btn gray"
										onClick={handleRegenerateFactors}
										disabled={isAnyDisabled}
									>
										{isAnyLoading && (
											<span className="w-4 h-4 border-[3px] border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
										)}
										Adjust & Regenerate
									</button>
								)}

								{/*  Always show Save */}

								<button
									type="button"
									className="site-btn"
									onClick={handleSubmitFactors(handleSaveFactors)}
									disabled={isAnyDisabled}
								>
									{isSavingFactors && (
										<span className="w-4 h-4 border-[3px] border-white border-t-transparent rounded-full animate-spin mr-2" />
									)}
									Save Qualification Factors
								</button>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);

	const renderComparisonTables = (side: "ai" | "user" = "ai", key: number) => (
		<div
			className={`chat-list ${side === "user" ? "justify-end pr-14" : "justify-start pl-14"}`}
			key={`comparison-table-${key}`}
			// ref={comparisonRef}
		>
			{side === "ai" && (
				<>
					<Avatar
						src="/images/bellagent-logo-icon2.svg"
						sx={{ width: 40, height: 40 }}
						className="chat-avatar left-0"
					/>
					<span className="nm sm-view">Bellagent</span>
				</>
			)}

			<div className="message-area w-full">
				{side === "ai" && (
					<div className="message-top">
						<span className="nm ai-nm">Bellagent</span>
					</div>
				)}
				<div className="message-box ai w-full">
					<div className="flex items-center justify-between mb-4">
						{/* <div>
							<p className="text-base font-semibold text-gray-900 dark:text-white">Lead comparison</p>
							<p className="text-sm text-gray-600 dark:text-gray-200">
								Examples of a strong qualified lead vs. a poor-fit lead.
							</p>
						</div> */}
						{editingExamples ? (
							<span className="text-sm text-brand-700 dark:text-[var(--brand-500)] font-medium">
								Editing examples
							</span>
						) : null}
					</div>
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
						<div className="rounded-[8px] border border-[var(--success-600)] bg-gray-50 dark:bg-gray-800 p-4 shadow-sm">
							<span className="block text-sm font-bold text-[var(--success-700)] dark:text-[var(--success-500)] mb-2">
								{/* Strong qualified lead */}
								Score 100
							</span>
							<div className="space-y-3">
								{strongFields.map((field, index) => (
									<div key={field.id} className="mb-4 last:mb-0">
										<label htmlFor="" className="field-label">
											{field.factor_name}
										</label>
										<input
											type="hidden"
											defaultValue={field.factor_name}
											{...registerExamples(`strong.${index}.factor_name` as const)}
										/>
										<textarea
											className="field"
											rows={3}
											disabled={!editingExamples || isProcessingChoice}
											{...registerExamples(`strong.${index}.example` as const)}
											defaultValue={field.example}
										/>
										{exampleErrors.strong?.[index]?.example?.message && (
											<span className="text-sm text-red-500">
												{exampleErrors.strong?.[index]?.example?.message}
											</span>
										)}
									</div>
								))}
							</div>
						</div>
						<div className="rounded-[8px] border border-[var(--error-600)] bg-gray-50 dark:bg-gray-800 p-4 shadow-sm">
							<span className="block text-sm font-bold text-[var(--error-700)] dark:text-[var(--error-500)] mb-2">
								{/* Poor-fit lead */}
								Score 10
							</span>
							<div className="space-y-3">
								{poorFields.map((field, index) => (
									<div key={field.id} className="mb-4 last:mb-0">
										<label htmlFor="" className="field-label">
											{field.factor_name}
										</label>
										<input
											type="hidden"
											defaultValue={field.factor_name}
											{...registerExamples(`poor.${index}.factor_name` as const)}
										/>
										<textarea
											className="field"
											rows={3}
											disabled={!editingExamples || isProcessingChoice}
											{...registerExamples(`poor.${index}.example` as const)}
											defaultValue={field.example}
										/>
										{exampleErrors.poor?.[index]?.example?.message && (
											<span className="text-sm text-red-500">
												{exampleErrors.poor?.[index]?.example?.message}
											</span>
										)}
									</div>
								))}
							</div>
						</div>
					</div>
					{editingExamples && (
						<div className="flex flex-wrap justify-end gap-2 mt-4">
							{side == "user" ? (
								<button
									type="button"
									className={`site-btn border-btn gray ${selectedOption === 2 ? "!border-brand-600" : ""}`}
									disabled={isProcessingChoice || isView}
									onClick={() => {
										pushUserReply("See another comparison");
										void handleSeeAnotherComparison();
									}}
								>
									Regenerate
								</button>
							) : null}

							<button
								type="button"
								className="site-btn"
								disabled={isProcessingChoice || isView}
								onClick={() => void submitFinal()}
							>
								{isProcessingChoice ? "Submitting..." : "Save changes and continue"}
							</button>
						</div>
					)}

					{side !== "user" ? (
						<div className="flex flex-wrap justify-end gap-2 mt-4">
							<button
								type="button"
								className="site-btn border-btn gray v2"
								disabled={isProcessingChoice || isView}
								onClick={() => void submitFinal()}
							>
								{isProcessingChoice ? "Submitting..." : "Save changes and continue"}
							</button>
						</div>
					) : null}
				</div>
			</div>
		</div>
	);

	const renderChoices = (key: number) => (
		<div className="chat-list justify-start pl-14" key={key}>
			{optionsPrompt && !hideAdjustRegenerate && (
				<div className="message-area w-full">
					<div className="message-box ai w-full">
						{optionsPrompt && <p>{optionsPrompt}</p>}
						{!hideAdjustRegenerate && (
							<div className="grid gap-3 sm:grid-cols-3 mt-4">
								<button
									type="button"
									className={`site-btn border-btn gray ${selectedOption === 1 ? "!border-brand-600" : ""}`}
									disabled={isProcessingChoice || isView}
									onClick={() => {
										setTimeline((prev) => {
											const comparison = [...prev]
												.reverse()
												.find(
													(e): e is Extract<TimelineEntry, { type: "comparison" }> =>
														e.type === "comparison"
												);

											if (!comparison) return prev;

											const duplicatedComparison: Extract<TimelineEntry, { type: "comparison" }> =
												{
													...comparison,
													id: `comparison-user-${Date.now()}`, // NEW id is critical
													side: "user",
												};

											return [...prev, duplicatedComparison];
										});

										setEditingExamples(true);
									}}
								>
									Adjust qualification examples
								</button>
								<button
									type="button"
									className={`site-btn border-btn gray ${selectedOption === 2 ? "!border-brand-600" : ""}`}
									disabled={isProcessingChoice || isView}
									onClick={() => {
										pushUserReply("See another comparison");
										void handleSeeAnotherComparison();
									}}
								>
									Regenerate
								</button>
							</div>
						)}

						{!canProceed && !isView && hideAdjustRegenerate && (
							<p className="text-xs text-gray-500 dark:text-gray-300 mt-2">
								Next step unlocks once the assistant marks this conversation complete.
							</p>
						)}
					</div>
				</div>
			)}
		</div>
	);

	const handleRegenerateFactors = async () => {
		if (retryCount > 2) return;

		if (!ensureContextReady()) return;

		setIsInitialLoading(true);

		try {
			const payload = createBasePayload({
				agentId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 0,
				user_response: 0,
				retry_count: retryRef.current,
				icp_data: icpData,
				factors: [],
				strong_qualified_lead: [],
				poor_fit_lead: [],
			});

			const { aiResponse, factors } = await callQualificationsFlow(payload);

			setLatestFactors(factors);
			setMessageTwo(aiResponse.msg_2 ?? "");

			// msg show hobe factors er age
			const introMessage = buildTimelineMessage(formatMessage(aiResponse.msg));
			setTimeline((prev) => {
				const filtered = prev.filter((e) => e.type !== "message" && e.type !== "factors");

				return [
					...(introMessage ? [introMessage] : []),
					...filtered,
					{ id: `factors-block-${Date.now()}`, type: "factors" },
				];
			});

			resetFactorsForm({
				factors: factors.map((factor) => ({
					...factor,
					influence: factor.influence || "",
				})),
			});
		} catch (err: any) {
			// toast.error(err?.message || "Unable to regenerate factors.");
		} finally {
			setIsInitialLoading(false);
		}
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
					maxWidth: "1100px",
					borderRadius: "14px",
				},
			}}
		>
			<DialogTitle className="!text-left flex flex-wrap items-center gap-2 relative pr-12">
				Qualification Flow
				<span className="step-text text-gray-500 dark:text-gray-300 text-xs font-medium">
					Step {currentStepIndex + 1}/{stepLabels.length}
				</span>
				<IconButton
					aria-label="close"
					onClick={onClose}
					disabled={isAnyDisabled || isAnyLoading}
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
				<span>Follow the steps below to configure your agent&apos;s qualification logic.</span>

				<div className="agentCreate-steps mt-4 !mb-0 pb-2.5 !justify-start [&_.agentCreate-steps]:!mb-0">
					<WorkflowStepper steps={stepLabels} currentStepIndex={currentStepIndex} />
				</div>

				<div className="n-border-box mt-4">
					<div className="ai-chat-container">
						{isAnyLoading && timeline.length === 0 ? (
							<div className="flex justify-center py-8 w-full">
								<CircularProgress size={32} />
							</div>
						) : (
							<div className="flex flex-col w-full gap-6" ref={chatContainerRef}>
								{isInitialLoading && (
									<div className="chat-list justify-start pl-14">
										<Avatar
											src="/images/bellagent-logo-icon2.svg"
											sx={{ width: 40, height: 40 }}
											className="chat-avatar left-0"
										/>
										<span className="nm sm-view">Bellagent</span>
										<div className="message-area">
											<div className="message-top">
												<span className="nm ai-nm">Bellagent</span>
											</div>
											<div className="message-box ai">
												<p>
													Next, we’ll generate qualification factors so that precise scores
													are generated for individual leads using your ideal customer profile
													as a baseline.
												</p>
												<div className="flex items-start mt-4">
													<span className="inline-flex justify-center items-center w-13.5">
														<span className="w-[29px] h-[22px] relative">
															<img
																src="/images/icons/logo-part-left.svg"
																alt="Bellagent"
																className="w-full h-full absolute top-0 left-0 z-0 animate-loop-opacity"
															/>
															<img
																src="/images/icons/logo-part-right.svg"
																alt="Bellagent"
																className="w-full h-full absolute top-0 left-0 z-1 animate-loop-opacity2"
															/>
														</span>
													</span>
													<span className="text-brand-700 dark:text-[var(--brand-400)] text-xs leading-[16px] italic">
														Analyzing your responses to generate qualification factors
														unique to your business…
													</span>
												</div>
											</div>
										</div>
									</div>
								)}

								{!isInitialLoading &&
									timeline.map((entry, key) => {
										if (entry.type === "message") return renderMessage(entry);
										if (entry.type === "factors") return renderFactorsTable();
										if (entry.type === "comparison")
											return renderComparisonTables(entry.side ?? "ai", key);
										if (entry.type === "choices") return renderChoices(key);
										return null;
									})}
							</div>
						)}
					</div>
					<div ref={messagesEndRef} />
				</div>
				{(canProceed || isView || !hideAdjustRegenerate) && (
					<div className="flex flex-wrap justify-end gap-4 mt-4">
						<button
							type="button"
							className="site-btn border-btn gray v2"
							onClick={onBack}
							disabled={isAnyDisabled}
						>
							Back
						</button>
						<button
							type="button"
							className="site-btn"
							disabled={isAnyDisabled || (!canProceed && !isView)}
							onClick={() => {
								if (isView) {
									onNextStep();
									return;
								}
								setSelectedOption(3);
								void submitFinal();
							}}
						>
							{isProcessingChoice
								? "Processing..."
								: `Continue to ${
										stepLabels[currentStepIndex + 1]?.replace(/^\d+\.\s*/, "") || "Next Step"
									}`}
						</button>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
