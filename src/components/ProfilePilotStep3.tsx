// src/components/ProfilepilotStep3.tsx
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
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { useProfilePilotQualificationsFlowMutation } from "@/store/api/aiApisViaBackend";

import WorkflowStepper from "./WorkflowStepper";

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

type DeterministicStep3Props = {
	open: boolean;
	onClose: () => void;
	onNextStep: (data?: { flowRunId?: string; nodeRunId?: string }) => void;
	onBack?: () => void; // added
	stepLabels?: string[]; // added
	currentStepIndex?: number; // added
	industry?: string;
	subIndustry?: string;
	onFactorsResolved?: (factors: Factor[]) => void;
	onExamplesResolved?: (strong: LeadExample[], poor: LeadExample[]) => void;
	flowRunId: string;
	initialQualificationData?: any;
	initialScoringData?: any;
	isLoading?: boolean;
	isDisabled?: boolean;
};

type AiQualificationResponse = {
	msg?: string;
	msg_2?: string | null;
	factors?: Factor[];
	strong_qualified_lead?: LeadExample[];
	poor_fit_lead?: LeadExample[];
	continue_chat?: 0 | 1;
	completeChat?: TimelineEntry[];
};

type TimelineEntry =
	| { id: string; type: "message"; text: string }
	| { id: string; type: "factors" }
	| { id: "comparison"; type: "comparison"; strong: LeadExample[]; poor: LeadExample[]; uid: string }
	| { id: string; type: "choices"; prompt: string };

type ScoresPayload = {
	agentId: string;
	nodeCatalogKey: string;
	nodeOrder: number;
	isActive: boolean;
	config: {
		flowRunId: string;
		industry: string;
		sub_industry: string;
		factors: Factor[];
		strong_qualified_lead: LeadExample[];
		poor_fit_lead: LeadExample[];
		index: number;
		user_response: number;
		completeChat: TimelineEntry[];
	};
};

const FLOW_CATALOG_KEY = "template_3_chat_with_ai";
// const STEP_LABELS = ["1. Industry", "2. Customer", "3. Scoring"]; // REMOVED
// const CURRENT_STEP_INDEX = 2; // REMOVED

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

const uniqueId = (prefix = "id") => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const buildMessageEntry = (text?: string | null): TimelineEntry | null =>
	text ? { id: uniqueId("msg"), type: "message", text } : null;

const createBasePayload = (opts: {
	agentId: string;
	flowRunId: string;
	industry: string;
	subIndustry: string;
	factors: Factor[];
	strong_qualified_lead: LeadExample[];
	poor_fit_lead: LeadExample[];
	index: number;
	user_response: number;
	completeChat: TimelineEntry[];
}): ScoresPayload => ({
	agentId: opts.agentId,
	nodeCatalogKey: FLOW_CATALOG_KEY,
	nodeOrder: 2,
	isActive: true,
	config: {
		flowRunId: opts.flowRunId,
		industry: opts.industry,
		sub_industry: opts.subIndustry,
		factors: opts.factors,
		strong_qualified_lead: opts.strong_qualified_lead,
		poor_fit_lead: opts.poor_fit_lead,
		index: opts.index,
		user_response: opts.user_response,
		completeChat: opts.completeChat,
	},
});

export default function ProfilepilotStep3({
	open,
	onClose,
	onNextStep,
	onBack,
	stepLabels = [],
	currentStepIndex = 2,
	industry,
	subIndustry,
	onFactorsResolved,
	onExamplesResolved,
	flowRunId,
	initialQualificationData,
	isLoading: externalLoading = false,
	isDisabled = false,
}: DeterministicStep3Props) {
	const { id } = useParams<{ id: string }>();
	const agentId = useMemo(() => id || "", [id]);
	const resolvedIndustry = industry || "";
	const resolvedSubIndustry = subIndustry || "";

	const [localFlowRunId, setLocalFlowRunId] = useState(flowRunId);
	const [localNodeRunId, setLocalNodeRunId] = useState("");
	const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
	const [isInitialLoading, setIsInitialLoading] = useState(false);
	const [isSavingFactors, setIsSavingFactors] = useState(false);
	const [isProcessingChoice, setIsProcessingChoice] = useState(false);
	const [factorsLocked, setFactorsLocked] = useState(false);
	const [finalized, setFinalized] = useState(false);
	const isAnyLoading = isInitialLoading || isSavingFactors || isProcessingChoice || externalLoading;
	const isAnyDisabled = isDisabled || isAnyLoading;

	const [showBottomEditor, setShowBottomEditor] = useState(false);
	const [comparisonHeaderText, setComparisonHeaderText] = useState<string | null>(null);

	// editing inline state:
	// uidOfEditableComparison -> uid string of the latest comparison entry that is in edit mode
	const [uidOfEditableComparison, setUidOfEditableComparison] = useState<string | null>(null);

	// store latest examples (so when user clicks "Adjust" we preload them)

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [_latestExamples, setLatestExamples] = useState<ExamplesFormValues>({ strong: [], poor: [] });

	const [canProceed, setCanProceed] = useState(false);

	// const canProceedRef = useRef(false); // unused
	const messagesEndRef = useRef<HTMLDivElement>(null);
	// Ref to control auto-scrolling
	const shouldScrollRef = useRef(false);
	const chatContainerRef = useRef<HTMLDivElement | null>(null);
	const [qualificationsFlow] = useProfilePilotQualificationsFlowMutation();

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
		shouldUnregister: false,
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
		// formState: { errors: exampleErrors },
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

	// Auto-scroll whenever timeline updates
	useEffect(() => {
		if (shouldScrollRef.current && messagesEndRef.current) {
			messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
		}
	}, [timeline]);

	useEffect(() => {
		if (!open) {
			// reset all UI state
			setTimeline([]);
			setIsInitialLoading(false);
			setIsSavingFactors(false);
			setIsProcessingChoice(false);
			setFactorsLocked(false);
			setUidOfEditableComparison(null);
			resetFactorsForm({ factors: [] });
			resetExamplesForm({ strong: [], poor: [] });
			setLatestExamples({ strong: [], poor: [] });
			setCanProceed(false);
			setFinalized(false);
			return;
		}

		if (Number(initialQualificationData?.completeChat?.length) > 0) {
			// Resuming -> allow scroll
			shouldScrollRef.current = true;
			loadSavedState(initialQualificationData);
		} else {
			// Starting fresh -> NO auto scroll
			shouldScrollRef.current = false;
			void fetchInitialCase();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, agentId, resolvedIndustry, resolvedSubIndustry, initialQualificationData]);

	const loadSavedState = (data: any) => {
		// Populate UI from saved data
		const entries: TimelineEntry[] = [];

		// 0. Restore Full Chat if available
		if (data.completeChat && Array.isArray(data.completeChat) && data.completeChat.length > 0) {
			setTimeline(data.completeChat);
		} else {
			// Fallback: Reconstruct from partials if completeChat missing (legacy support)
			// 1. Initial Message
			if (data.msg) {
				const intro = buildMessageEntry(formatMessage(data.msg));
				if (intro) entries.push(intro);
			}
		}

		if (!data.completeChat || data.completeChat.length === 0) {
			// 2. Factors
			if (data.factors && data.factors.length > 0) {
				entries.push({ id: uniqueId("factors-block"), type: "factors" } as any);
			}
		}

		// Rehydrate Forms regardless of timeline source
		if (data.factors && data.factors.length > 0) {
			// 2. Factors
			const factors = data.factors;
			resetFactorsForm({
				factors: factors.map((f: any) => ({
					name: f.name,
					description: f.description,
					influence: f.influence || "",
				})),
			});
			onFactorsResolved?.(factors);
			// Assume factors are locked if we have them saved in this context
			setFactorsLocked(true);
		}

		// 3. Comparisons / Examples
		if (data.strong_qualified_lead || data.poor_fit_lead) {
			const strong = data.strong_qualified_lead || [];
			const poor = data.poor_fit_lead || [];

			// Append comparison block only if we are reconstructing (no completeChat)
			if (!data.completeChat || data.completeChat.length === 0) {
				entries.push({ id: "comparison", type: "comparison", strong, poor, uid: uniqueId("cmp") });
			}

			resetExamplesForm({ strong, poor });
			setLatestExamples({ strong, poor });
			onExamplesResolved?.(strong, poor);
		}

		// 4. Final message / Continuation
		if (data.continue_chat) {
			setCanProceed(true);
			// Treat as finalized if continue_chat is 1 (completed), allowing Next Step
			setFinalized(true);
		} else if (data.final_result) {
			// Fallback if continue_chat is missing but final_result exists
			setFinalized(true);
		}

		if (!data.completeChat || data.completeChat.length === 0) {
			setTimeline(entries);
		}

		if (data.flowRunId) {
			setLocalFlowRunId(data.flowRunId);
		}
		if (data.nodeRunId) {
			setLocalNodeRunId(data.nodeRunId);
		}
	};

	const callQualificationsFlow = async (payload: ScoresPayload) => {
		const res = (await qualificationsFlow(payload).unwrap()) as any;
		// backend sometimes returns aiResponse nested differently - try common shapes
		const aiResponse = res?.aiResponse ?? res?.data ?? res;
		if (!aiResponse) throw new Error("No data returned from server.");
		return aiResponse as AiQualificationResponse;
	};

	const fetchInitialCase = async () => {
		setIsInitialLoading(true);
		setFactorsLocked(false);
		setUidOfEditableComparison(null);
		resetFactorsForm({ factors: [] });
		resetExamplesForm({ strong: [], poor: [] });
		setLatestExamples({ strong: [], poor: [] });
		setTimeline([]);

		if (!resolvedIndustry || !resolvedSubIndustry) {
			toast.error("Industry details missing. Please complete the previous step.");
			setIsInitialLoading(false);
			return;
		}

		try {
			const payload = createBasePayload({
				agentId,
				flowRunId: localFlowRunId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 0,
				user_response: 0,
				factors: [],
				strong_qualified_lead: [],
				poor_fit_lead: [],
				completeChat: [],
			});

			const aiResponse = await callQualificationsFlow(payload);
			setCanProceed(Boolean(aiResponse.continue_chat));

			// Build timeline: intro message (if present) + factors block
			const entries: TimelineEntry[] = [];
			const intro = buildMessageEntry(formatMessage(aiResponse.msg));
			if (intro) entries.push(intro);

			// push factors block marker
			entries.push({ id: uniqueId("factors-block"), type: "factors" } as any);

			// reset factor form with returned factors (if any)
			const factors = aiResponse.factors || [];
			resetFactorsForm({
				factors: factors.map((f) => ({
					name: f.name,
					description: f.description,
					influence: f.influence || "",
				})),
			});

			onFactorsResolved?.(
				factors.map((f) => ({
					name: f.name,
					description: f.description,
					influence: f.influence || "",
				}))
			);

			// set examples if returned (so comparison blocks later can use defaults)
			const strongDefaults = aiResponse.strong_qualified_lead || [];
			const poorDefaults = aiResponse.poor_fit_lead || [];
			resetExamplesForm({ strong: strongDefaults, poor: poorDefaults });
			setLatestExamples({ strong: strongDefaults, poor: poorDefaults });

			setTimeline(entries);
		} catch (err: any) {
			toast.error(err?.message || "Unable to start qualification flow.");
		} finally {
			setIsInitialLoading(false);
		}
	};

	const appendEntry = (entry: TimelineEntry) => {
		setTimeline((prev) => [...prev, entry]);
	};

	const handleSaveFactors = async (values: FactorsFormValues) => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		if (!ensureContextReady()) return;
		setIsSavingFactors(true);
		setUidOfEditableComparison(null);

		try {
			const sanitizedFactors = values.factors.map((factor) => ({
				name: factor.name,
				description: factor.description,
				influence: factor.influence,
			}));

			const payload = createBasePayload({
				agentId,
				flowRunId: localFlowRunId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 1,
				user_response: 0,
				factors: sanitizedFactors,
				strong_qualified_lead: [],
				poor_fit_lead: [],
				completeChat: timeline,
			});

			const aiResponse = await callQualificationsFlow(payload);
			setCanProceed(Boolean(aiResponse.continue_chat));

			// Append comparison/message blocks (preserve history)
			const comparisonMsg = buildMessageEntry(formatMessage(aiResponse.msg));
			if (comparisonMsg) appendEntry(comparisonMsg);

			// Append comparison block with returned examples (if any)
			const strong = aiResponse.strong_qualified_lead || [];
			const poor = aiResponse.poor_fit_lead || [];
			appendEntry({ id: "comparison", type: "comparison", strong, poor, uid: uniqueId("cmp") });

			// Append choices / prompt if available
			const prompt = aiResponse.msg_2 ? formatMessage(aiResponse.msg_2) : "";
			if (prompt) {
				appendEntry({ id: uniqueId("choices"), type: "choices", prompt });
			}

			// store examples for editing and default display
			resetExamplesForm({ strong, poor });
			setLatestExamples({ strong, poor });

			setFactorsLocked(true);
			onFactorsResolved?.(sanitizedFactors);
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

		const factors = getFactorValues().factors;
		const examples = getExampleValues();

		setIsProcessingChoice(true);
		try {
			const payload = createBasePayload({
				agentId,
				flowRunId: localFlowRunId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 1,
				user_response: 3,
				factors,
				strong_qualified_lead: examples.strong,
				poor_fit_lead: examples.poor,
				completeChat: timeline,
			});

			const aiResponse = await callQualificationsFlow(payload);
			setCanProceed(Boolean(aiResponse.continue_chat));

			if (!aiResponse.continue_chat) {
				toast.error("Please complete the conversation before proceeding.");
				return;
			}

			// append assistant confirmation message (if any)
			const confirm = buildMessageEntry(formatMessage(aiResponse.msg));
			if (confirm) appendEntry(confirm);

			onFactorsResolved?.(factors);
			// ⭐ SEND TO PARENT
			onExamplesResolved?.(examples.strong, examples.poor);
			//   onNextStep();
			onNextStep?.({ flowRunId: localFlowRunId, nodeRunId: localNodeRunId });
			setFinalized(true);
		} catch (err: any) {
			toast.error(err?.message || "Unable to proceed to the next step.");
		} finally {
			setIsProcessingChoice(false);
		}
	};

	const handleSeeAnotherComparison = async () => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		if (!ensureContextReady()) return;
		const valid = await triggerExamples();
		if (!valid) return;

		const factors = getFactorValues().factors;
		const examples = getExampleValues();

		setIsProcessingChoice(true);
		try {
			const payload = createBasePayload({
				agentId,
				flowRunId: localFlowRunId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 1,
				user_response: 2,
				factors,
				strong_qualified_lead: examples.strong,
				poor_fit_lead: examples.poor,
				completeChat: timeline,
			});

			const aiResponse = await callQualificationsFlow(payload);
			setCanProceed(Boolean(aiResponse.continue_chat));

			// Append the AI comparison message (keeps history)
			const comparisonMsg = buildMessageEntry(formatMessage(aiResponse.msg));
			if (comparisonMsg) appendEntry(comparisonMsg);

			// Append comparison block
			const strong = aiResponse.strong_qualified_lead || [];
			const poor = aiResponse.poor_fit_lead || [];
			appendEntry({ id: "comparison", type: "comparison", strong, poor, uid: uniqueId("cmp") });

			// Append choices block if present
			const prompt = aiResponse.msg_2 ? formatMessage(aiResponse.msg_2) : "";
			if (prompt) appendEntry({ id: uniqueId("choices"), type: "choices", prompt });

			// update latest examples for editing
			resetExamplesForm({ strong, poor });
			setLatestExamples({ strong, poor });
			setUidOfEditableComparison(null);
		} catch (err: any) {
			toast.error(err?.message || "Unable to fetch another comparison.");
		} finally {
			setIsProcessingChoice(false);
		}
	};

	// When user clicks "Adjust qualification examples" we open the EDIT mode for the **last comparison entry**
	// const openAdjustExamplesForLastComparison = () => {
	// 	// find last comparison entry
	// 	for (let i = timeline.length - 1; i >= 0; i--) {
	// 		const e = timeline[i] as any;
	// 		if (e?.type === "comparison") {
	// 			// set editable uid
	// 			setUidOfEditableComparison(e.uid);
	// 			// preload examples form with that entry
	// 			resetExamplesForm({ strong: e.strong || [], poor: e.poor || [] });
	// 			return;
	// 		}
	// 	}
	// 	// if none found, fallback to latestExamples (defaults)
	// 	resetExamplesForm(latestExamples);
	// 	setUidOfEditableComparison(null); // will create new comparison on save if user edits
	// };

	const openAdjustExamplesForLastComparison = () => {
		for (let i = timeline.length - 1; i >= 0; i--) {
			const e = timeline[i] as any;
			if (e?.type === "comparison") {
				resetExamplesForm({
					strong: e.strong || [],
					poor: e.poor || [],
				});
				setShowBottomEditor(true);
				return;
			}
		}
	};

	useEffect(() => {
		if (showBottomEditor && messagesEndRef.current) {
			messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
		}
	}, [showBottomEditor]);

	// Save inline edited examples for the editable comparison block
	const saveEditedExamplesInline = async () => {
		shouldScrollRef.current = true; // User interaction -> scroll enabled
		if (!ensureContextReady()) return;
		const valid = await triggerExamples();
		if (!valid) return;

		const examples = getExampleValues();
		const factors = getFactorValues().factors;

		setIsProcessingChoice(true);
		try {
			const payload = createBasePayload({
				agentId,
				flowRunId: localFlowRunId,
				industry: resolvedIndustry,
				subIndustry: resolvedSubIndustry,
				index: 1,
				user_response: 1, // user_response 1 -> user modified examples (interpreted)
				factors,
				strong_qualified_lead: examples.strong,
				poor_fit_lead: examples.poor,
				completeChat: timeline,
			});

			const aiResponse = await callQualificationsFlow(payload);
			setComparisonHeaderText(
				"Operational feasibility now reflects a prospect with limited internal structure or insufficient transaction volume for adoption."
			);

			setCanProceed(Boolean(aiResponse.continue_chat));

			// replace the specific comparison block if uid exists, otherwise append new
			setTimeline((prev) => {
				const uid = uidOfEditableComparison;
				const strong = examples.strong;
				const poor = examples.poor;
				const newComparison: TimelineEntry = {
					id: "comparison",
					type: "comparison",
					strong,
					poor,
					uid: uid || uniqueId("cmp"),
				} as any;

				if (uid) {
					// replace the entry with matching uid
					return prev.map((entry) => {
						if ((entry as any).uid && (entry as any).uid === uid && entry.type === "comparison") {
							return newComparison;
						}
						return entry;
					});
				} else {
					// append if no uid (rare)
					return [...prev, newComparison];
				}
			});

			// update latestExamples
			setLatestExamples(examples);
			setUidOfEditableComparison(null);

			// append assistant response message if any (aiResponse.msg)
			// const assistantMsg = buildMessageEntry(formatMessage(aiResponse.msg));
			// if (assistantMsg) appendEntry(assistantMsg);

			// if ai provided new examples, update them too
			// if (aiResponse.strong_qualified_lead || aiResponse.poor_fit_lead) {
			// 	// overwrite the comparison block we just saved with AI's returned examples (append new one)
			// 	const strongAI = aiResponse.strong_qualified_lead || [];
			// 	const poorAI = aiResponse.poor_fit_lead || [];
			// 	appendEntry({
			// 		id: "comparison",
			// 		type: "comparison",
			// 		strong: strongAI,
			// 		poor: poorAI,
			// 		uid: uniqueId("cmp"),
			// 	});
			// 	resetExamplesForm({ strong: strongAI, poor: poorAI });
			// 	setLatestExamples({ strong: strongAI, poor: poorAI });
			// }
		} catch (err: any) {
			toast.error(err?.message || "Unable to save examples.");
		} finally {
			setIsProcessingChoice(false);
		}
	};

	// const cancelInlineEdit = () => {
	// 	// revert form to latestExamples and exit edit mode
	// 	resetExamplesForm(latestExamples);
	// 	setUidOfEditableComparison(null);
	// };

	// Render helpers
	const renderMessage = (entry: Extract<TimelineEntry, { type: "message" }>) => (
		<Fragment key={entry.id}>
			{/* <div className="message-box ai"> */}
			<ReactMarkdown
				remarkPlugins={[remarkGfm]}
				components={{
					a: LinkRenderer,
				}}
			>
				{entry.text}
			</ReactMarkdown>
			{/* </div> */}
		</Fragment>
	);

	const renderFactorsTable = () => (
		<Fragment key="factors-table">
			<div className="flex items-center justify-between mt-4">
				<div>
					<p className="text-base font-semibold text-gray-900 dark:text-white">Qualification factors</p>
					<p className="text-sm text-gray-600 dark:text-gray-200">
						Set the influence for each factor. These stay read-only after you save.
					</p>
				</div>
				{factorsLocked && <span className="text-sm font-medium text-green-700">Saved</span>}
			</div>
			<div className="overflow-x-auto mt-4">
				<table className="w-full text-sm sm-view">
					<thead>
						<tr className="text-left text-gray-500 dark:text-gray-300">
							<th className="py-2 pr-3 font-medium">Factor</th>
							{/* <th className="py-2 pr-3 font-medium">Description</th> */}
							<th className="py-2 font-medium">Influence</th>
						</tr>
					</thead>
					<tbody>
						{factorFields.map((field, index) => (
							<tr key={field.id} className="align-top">
								<td className="py-3 pr-3 w-3/4">
									<input
										type="hidden"
										defaultValue={(field as any).name}
										{...registerFactors(`factors.${index}.name` as const)}
									/>
									<p className="font-semibold">{(field as any).name}</p>
									{/* </td>
								<td className="py-3 pr-3 w-[50%]"> */}
									<input
										type="hidden"
										defaultValue={(field as any).description}
										{...registerFactors(`factors.${index}.description` as const)}
									/>
									<p className="text-gray-700 dark:text-gray-200 leading-relaxed">
										{(field as any).description}
									</p>
								</td>
								<td className="py-3 w-1/4">
									<TextField
										select
										size="small"
										fullWidth
										className="field"
										disabled={factorsLocked || isAnyLoading}
										{...registerFactors(`factors.${index}.influence` as const)}
										defaultValue={(field as any).influence}
										error={Boolean(factorErrors.factors?.[index]?.influence)}
										helperText={factorErrors.factors?.[index]?.influence?.message || ""}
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
			{!factorsLocked && (
				<div className="flex gap-2 mt-4">
					<button
						type="button"
						className="site-btn w-full mt-4"
						onClick={handleSubmitFactors(handleSaveFactors)}
						disabled={isAnyLoading}
					>
						{isSavingFactors ? "Saving..." : "Save factors and generate examples"}
					</button>
				</div>
			)}
		</Fragment>
	);

	// Static (non-editable) comparison render
	const renderStaticComparison = (entry: Extract<TimelineEntry, { type: "comparison" }>) => (
		<Fragment key={(entry as any).uid}>
			{/* <div className="flex flex-wrap items-center justify-between mb-4 mt-4">
				<p className="text-base font-semibold text-gray-900 dark:text-white">Lead comparison</p>
				<p className="text-sm text-gray-600 dark:text-gray-200">
					Examples of a strong qualified lead vs. a poor-fit lead.
				</p>
			</div> */}
			{comparisonHeaderText && (
				<div className="mb-4 rounded-lg bg-[#EEF2FF] px-4 py-3">
					{/* AI dynamic text */}
					<p className="text-sm text-gray-900 mb-1">{comparisonHeaderText}</p>

					{/* Static subtext */}
					<p className="text-sm text-gray-700">Do these examples look correct to you?</p>
				</div>
			)}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
				<div className="rounded-[8px] border border-[var(--success-600)] bg-gray-50 dark:bg-gray-800 p-4 shadow-sm">
					<span className="block text-sm font-bold text-[var(--success-700)] dark:text-[var(--success-500)] mb-2">
						{/* Strong qualified lead */}
						Score 100
					</span>
					<div className="space-y-3">
						{entry.strong.map((field, idx) => (
							<div key={`${(entry as any).uid}-s-${idx}`} className="flex flex-col gap-1">
								<p className="text-sm font-semibold text-gray-900 dark:text-white">
									{field.factor_name}
								</p>
								<p className="text-sm text-gray-700 dark:text-gray-300">{field.example}</p>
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
						{entry.poor.map((field, idx) => (
							<div key={`${(entry as any).uid}-p-${idx}`} className="flex flex-col gap-1">
								<p className="text-sm font-semibold text-gray-900 dark:text-white">
									{field.factor_name}
								</p>
								<p className="text-sm text-gray-700 dark:text-gray-300">{field.example}</p>
							</div>
						))}
					</div>
				</div>
			</div>
		</Fragment>
	);

	// Editable comparison: only rendered inline for the comparison entry whose uid === uidOfEditableComparison
	// const renderEditableComparison = (entry: Extract<TimelineEntry, { type: "comparison" }>) => {
	// 	const isEditable = uidOfEditableComparison && (entry as any).uid === uidOfEditableComparison;
	// 	if (!isEditable) return renderStaticComparison(entry);

	// 	// When editable: show textareas wired to examples form (strongFields/poorFields)
	// 	return (
	// 		<Fragment key={`${(entry as any).uid}-editable`}>
	// 			<div className="flex items-center justify-between mt-4">
	// 				<div>
	// 					<p className="text-base font-semibold text-gray-900 dark:text-white">
	// 						Lead comparison — Edit examples
	// 					</p>
	// 					<p className="text-sm text-gray-600 dark:text-gray-200">
	// 						Modify the examples for each factor and Save or Cancel.
	// 					</p>
	// 				</div>
	// 			</div>

	// 			<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
	// 				{/* Strong column */}
	// 				<div className="rounded-[8px] border border-[var(--success-600)] bg-gray-50 dark:bg-gray-800 p-4 shadow-sm">
	// 					<span className="block text-sm font-bold text-[var(--success-700)] dark:text-[var(--success-500)] mb-2">
	// 						Strong qualified lead
	// 					</span>
	// 					<div className="space-y-3">
	// 						{strongFields.map((field, idx) => (
	// 							<div key={`${(entry as any).uid}-s-edit-${field.id}`} className="flex flex-col gap-1">
	// 								<p className="text-sm font-semibold text-gray-900 dark:text-white">
	// 									{field.factor_name}
	// 								</p>
	// 								<input
	// 									type="hidden"
	// 									defaultValue={field.factor_name}
	// 									{...registerExamples(`strong.${idx}.factor_name` as const)}
	// 								/>
	// 								<textarea
	// 									rows={3}
	// 									className="field"
	// 									{...registerExamples(`strong.${idx}.example` as const)}
	// 									defaultValue={field.example}
	// 								/>
	// 								{exampleErrors.strong?.[idx]?.example?.message && (
	// 									<span className="text-sm text-red-500">
	// 										{exampleErrors.strong?.[idx]?.example?.message}
	// 									</span>
	// 								)}
	// 							</div>
	// 						))}
	// 					</div>
	// 				</div>

	// 				{/* Poor column */}
	// 				<div className="rounded-[8px] border border-[var(--error-600)] bg-gray-50 dark:bg-gray-800 p-4 shadow-sm">
	// 					<span className="block text-sm font-bold text-[var(--error-700)] dark:text-[var(--error-500)] mb-2">
	// 						Poor-fit lead
	// 					</span>
	// 					<div className="space-y-3">
	// 						{poorFields.map((field, idx) => (
	// 							<div key={`${(entry as any).uid}-p-edit-${field.id}`} className="flex flex-col gap-1">
	// 								<p className="text-sm font-semibold text-gray-900 dark:text-white">
	// 									{field.factor_name}
	// 								</p>
	// 								<input
	// 									type="hidden"
	// 									defaultValue={field.factor_name}
	// 									{...registerExamples(`poor.${idx}.factor_name` as const)}
	// 								/>
	// 								<textarea
	// 									rows={3}
	// 									className="field"
	// 									{...registerExamples(`poor.${idx}.example` as const)}
	// 									defaultValue={field.example}
	// 								/>
	// 								{exampleErrors.poor?.[idx]?.example?.message && (
	// 									<span className="text-sm text-red-500">
	// 										{exampleErrors.poor?.[idx]?.example?.message}
	// 									</span>
	// 								)}
	// 							</div>
	// 						))}
	// 					</div>
	// 				</div>
	// 			</div>

	// 			<div className="flex flex-wrap justify-end gap-2 mt-4">
	// 				<button
	// 					type="button"
	// 					className="site-btn border-btn gray"
	// 					disabled={isProcessingChoice}
	// 					onClick={() => cancelInlineEdit()}
	// 				>
	// 					Cancel
	// 				</button>
	// 				<button
	// 					type="button"
	// 					className="site-btn"
	// 					disabled={isProcessingChoice}
	// 					onClick={async () => {
	// 						await saveEditedExamplesInline(); // 1️⃣ save edited examples
	// 						await submitFinal(); // 2️⃣ go to next step
	// 					}}
	// 				>
	// 					{isProcessingChoice ? "Saving..." : "Save & continue"}
	// 				</button>
	// 			</div>
	// 		</Fragment>
	// 	);
	// };

	const renderChoices = (entry: Extract<TimelineEntry, { type: "choices" }>) => (
		<Fragment key={entry.id}>
			{entry.prompt && <p className="mt-4">{entry.prompt}</p>}
			<div className="grid gap-3 sm:grid-cols-3 mt-4">
				<button
					type="button"
					className="site-btn border-btn gray v2"
					disabled={isProcessingChoice || finalized || isAnyDisabled}
					onClick={() => void handleSeeAnotherComparison()}
				>
					See another comparison
				</button>
				<button
					type="button"
					className="site-btn border-btn gray v2"
					disabled={isProcessingChoice || finalized || isAnyDisabled}
					onClick={() => {
						// open editor for examples for the last comparison
						openAdjustExamplesForLastComparison();
					}}
				>
					Adjust qualification examples
				</button>

				<button
					type="button"
					className="site-btn border-btn gray v2"
					disabled={isProcessingChoice || finalized || isAnyDisabled}
					onClick={() => void submitFinal()}
				>
					{isProcessingChoice ? "Processing..." : "Proceed to next step"}
				</button>
			</div>
			{!canProceed && (
				<p className="text-xs text-gray-500 dark:text-gray-300 mt-2">
					Next step unlocks once the assistant marks this conversation complete.
				</p>
			)}
		</Fragment>
	);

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
					maxWidth: "1000px",
					borderRadius: "14px",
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

			<DialogContent>
				<span>Follow the steps below to configure your agent&apos;s qualification logic.</span>

				<div className="agentCreate-steps mt-4 !mb-0 pb-2.5 !justify-start [&_.agentCreate-steps]:!mb-0">
					<WorkflowStepper steps={stepLabels || []} currentStepIndex={currentStepIndex} />
				</div>

				<div className="n-border-box mt-4">
					<div className="ai-chat-container">
						<div className="chat-list justify-start pl-14">
							<Avatar
								src="/images/bellagent-logo-icon2.svg"
								sx={{ width: 40, height: 40 }}
								className="chat-avatar left-0"
							/>
							<span className="nm sm-view">Bellagent</span>
							<div className="message-area w-full">
								<div className="message-top">
									<span className="nm ai-nm">Bellagent</span>
								</div>
								<div className="message-box ai w-full">
									{isInitialLoading && (
										<>
											<p>
												Next, we’ll generate qualification factors so that precise scores are
												generated for individual leads using your ideal customer profile as a
												baseline.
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
													Analyzing your responses to generate qualification factors unique to
													your business…
												</span>
											</div>
										</>
									)}
									<div ref={chatContainerRef}>
										{externalLoading && timeline.length === 0 ? (
											<div className="flex justify-center py-8 w-full">
												<CircularProgress size={32} />
											</div>
										) : (
											!isInitialLoading &&
											timeline.map((entry) => {
												if (entry.type === "message") return renderMessage(entry as any);
												if (entry.type === "factors") return renderFactorsTable();
												if (entry.type === "comparison") {
													return renderStaticComparison(entry as any);
												}
												if (entry.type === "choices") return renderChoices(entry as any);
												return null;
											})
										)}
									</div>

									{showBottomEditor && (
										<div className="mt-6 pt-6">
											<p className="text-sm text-gray-600 mb-4">
												Of course. Please make any updates needed to the qualification factors,
												their descriptions or the influence levels. Once everything reflects how
												you evaluate opportunities, go ahead and save your changes.
											</p>

											<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
												{/* Strong */}
												<div className="rounded-[8px] border border-[var(--success-600)] p-4">
													<p className="font-semibold mb-2">Strong qualified lead</p>
													{strongFields.map((field, idx) => (
														<div key={field.id} className="mb-3">
															<p className="text-sm font-medium">{field.factor_name}</p>
															<textarea
																rows={3}
																className="field"
																{...registerExamples(`strong.${idx}.example` as const)}
																disabled={isAnyDisabled}
															/>
														</div>
													))}
												</div>

												{/* Poor */}
												<div className="rounded-[8px] border border-[var(--error-600)] p-4">
													<p className="font-semibold mb-2">Poor-fit lead</p>
													{poorFields.map((field, idx) => (
														<div key={field.id} className="mb-3">
															<p className="text-sm font-medium">{field.factor_name}</p>
															<textarea
																rows={3}
																className="field"
																{...registerExamples(`poor.${idx}.example` as const)}
																disabled={isAnyDisabled}
															/>
														</div>
													))}
												</div>
											</div>

											<div className="flex justify-end mt-4">
												<button
													type="button"
													className="site-btn border-btn gray v2 w-full"
													disabled={isAnyDisabled}
													onClick={async () => {
														await saveEditedExamplesInline();
														setShowBottomEditor(false);
														appendEntry({
															id: uniqueId("choices"),
															type: "choices",
															prompt: "Just let me know how you would like to continue.",
														});
													}}
												>
													{isProcessingChoice ? "Saving..." : "Save Updates"}
												</button>
											</div>
										</div>
									)}

									<div ref={messagesEndRef} />
								</div>
							</div>
						</div>
					</div>
				</div>

				{(finalized || onBack) && (
					<div className={`flex ${finalized ? "justify-end gap-4" : "justify-between"} mt-4`}>
						{onBack && (
							<button type="button" className="site-btn border-btn gray v2" onClick={onBack}>
								Back
							</button>
						)}
						{finalized && (
							<button
								type="button"
								className="site-btn"
								onClick={() => {
									// onClose();      // modal close
									onNextStep({ flowRunId: localFlowRunId, nodeRunId: localNodeRunId }); // go next step
								}}
							>
								{stepLabels?.[(currentStepIndex || 0) + 1]
									? `Continue to ${stepLabels[(currentStepIndex || 0) + 1].replace(/^\d+\.\s*/, "")}`
									: "Finish & Generate Scores"}
							</button>
						)}
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
