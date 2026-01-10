import { Avatar, CircularProgress, Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

import WorkflowStepper from "./WorkflowStepper";

import {
	type GenerateCustomerIcpRequest,
	type IcpData,
	useGenerateCustomerIcpMutation,
} from "@/store/api/aiApisViaBackend";

const DEFAULT_STEP_LABELS = ["1. Instruct", "2. Industry", "3. Customer", "4. Qualifications", "5. Knowledge"];
const FLOW_NODES_CATALOG = "inbound_lead_qualifier_ai_instruction";
const DEFAULT_INDUSTRY = "";
const DEFAULT_SUB_INDUSTRY = "";

type FieldKey = keyof IcpData;
type ChipFieldKey =
	| "buyer_intent_signals"
	| "core_problems"
	| "must_have_criteria"
	| "red_flags"
	| "customer_profiles"
	| "key_buyer_roles"
	| "key_influencers";

/* const TEXT_FIELDS: Array<{ key: FieldKey; label: string; placeholder?: string }> = [
	{ key: "customer_profiles", label: "Customer profiles" },
	{ key: "key_buyer_roles", label: "Key buyer roles" },
	{ key: "key_influencers", label: "Key influencers / stakeholders" },
]; */

const CHIP_FIELDS: Array<{ key: ChipFieldKey; label: string; placeholder?: string }> = [
	{ key: "customer_profiles", label: "Customer profiles", placeholder: "Add more if needed..." },
	{ key: "key_buyer_roles", label: "Key buyer roles", placeholder: "Add more if needed..." },
	{ key: "key_influencers", label: "Key influencers / stakeholders", placeholder: "Add more if needed..." },
	{ key: "buyer_intent_signals", label: "Top 3 buyer intent signals", placeholder: "Add more if needed..." },
	{ key: "core_problems", label: "Core problems you solve", placeholder: "Add more if needed..." },
	{ key: "must_have_criteria", label: "Must-have criteria (non-negotiables)", placeholder: "Add more if needed..." },
	{ key: "red_flags", label: "Red flags / poor-fit indicators", placeholder: "Add more if needed..." },
];

const EMPTY_ICP_DATA: IcpData = {
	customer_profiles: [],
	buyer_intent_signals: [],
	key_buyer_roles: [],
	key_influencers: [],
	core_problems: [],
	must_have_criteria: [],
	red_flags: [],
};

const ensureArray = (value?: string[] | null) => (Array.isArray(value) ? value.filter(Boolean) : []);

const normalizeIcpData = (icp?: Partial<IcpData>): IcpData => ({
	customer_profiles: ensureArray(icp?.customer_profiles),
	buyer_intent_signals: ensureArray(icp?.buyer_intent_signals),
	key_buyer_roles: ensureArray(icp?.key_buyer_roles),
	key_influencers: ensureArray(icp?.key_influencers),
	core_problems: ensureArray(icp?.core_problems),
	must_have_criteria: ensureArray(icp?.must_have_criteria),
	red_flags: ensureArray(icp?.red_flags),
});

const getErrorMessage = (err: any) => err?.data?.message || err?.message || "Something went wrong. Please try again.";

/* type TextAreaFieldProps = {
	label: string;
	value: string[];
	placeholder?: string;
	disabled?: boolean;
	error?: string;
	onChange: (value: string[]) => void;
}; */

/* const TextAreaField = ({ value, onChange, placeholder, disabled, error }: TextAreaFieldProps) => {
	const handleChange = (val: string) => {
		const items = val
			.split(/\n/)
			.map((item) => item.trim())
			.filter(Boolean);
		onChange(items);
	};

	return (
		<>
			<textarea
				className="field !h-[96px]"
				placeholder={placeholder || "Add more if needed..."}
				value={value.join("\n")}
				onChange={(e) => handleChange(e.target.value)}
				disabled={disabled}
				rows={2}
			/>
			{error && <span className="text-sm text-red-500">{error}</span>}
		</>
	);
}; */

type ChipInputProps = {
	label: string;
	value: string[];
	draft: string;
	placeholder?: string;
	error?: string;
	disabled?: boolean;
	onChange: (value: string[]) => void;
	onDraftChange: (val: string) => void;
};

const ChipInput = ({
	// label,
	value,
	draft,
	placeholder = "Add more if needed...",
	error,
	disabled,
	onChange,
	onDraftChange,
}: ChipInputProps) => {
	const addChip = () => {
		if (disabled) return;
		const trimmed = draft.trim();
		if (!trimmed) return;
		if (value.includes(trimmed)) {
			onDraftChange("");
			return;
		}
		onChange([...value, trimmed]);
		onDraftChange("");
	};

	const removeChip = (chip: string) => {
		onChange(value.filter((item) => item !== chip));
	};

	return (
		<>
			{/* <label className="text-sm font-medium text-gray-800">{label}</label> */}
			<div className="field !h-auto">
				<div className="flex flex-wrap items-center gap-2">
					{value.map((chip) => (
						<span
							key={chip}
							className="flex items-center gap-2 rounded-md bg-[#eae9f5] px-2 py-1 text-sm text-gray-800 dark:bg-gray-700 dark:text-gray-100"
						>
							{chip}
							<button
								type="button"
								className="cursor-pointer text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
								onClick={() => removeChip(chip)}
								disabled={disabled}
								aria-label={`Remove ${chip}`}
							>
								&times;
							</button>
						</span>
					))}
					<input
						type="text"
						className="min-w-[160px] flex-1 border-none bg-transparent text-sm text-gray-800 focus:outline-none disabled:cursor-not-allowed"
						placeholder={placeholder}
						value={draft}
						onChange={(e) => onDraftChange(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === ",") {
								e.preventDefault();
								addChip();
							}
						}}
						onBlur={addChip}
						disabled={disabled}
					/>
				</div>
			</div>
			{error && <span className="text-sm text-red-500">{error}</span>}
		</>
	);
};

export default function DeterministicStep2({
	open,
	onClose,
	onNextStep,
	onBack,
	industry: industryFromStep1,
	subIndustry: subIndustryFromStep1,
	// initialConversation,
	previousData,
	customMutationFn,
	stepLabels = DEFAULT_STEP_LABELS,
	currentStepIndex = 2,
}: {
	open: boolean;
	onClose: () => void;
	onNextStep: (icpData?: IcpData) => void;
	onBack?: () => void;
	industry?: string;
	subIndustry?: string;
	previousData?: IcpData;
	// initialConversation?: { industry: string; sub_industry: string };
	customMutationFn?: any;
	stepLabels?: string[];
	currentStepIndex?: number;
}) {
	const { id } = useParams<{ id: string }>();
	const [introMessage, setIntroMessage] = useState("");
	const [icpData, setIcpData] = useState<IcpData>(EMPTY_ICP_DATA);
	const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
	const [chipDrafts, setChipDrafts] = useState<Record<ChipFieldKey, string>>({
		buyer_intent_signals: "",
		core_problems: "",
		must_have_criteria: "",
		red_flags: "",
		customer_profiles: "",
		key_buyer_roles: "",
		key_influencers: "",
	});
	const [industry, setIndustry] = useState(industryFromStep1 || DEFAULT_INDUSTRY);
	const [subIndustry, setSubIndustry] = useState(subIndustryFromStep1 || DEFAULT_SUB_INDUSTRY);
	const [isLoading, setIsLoading] = useState(false);
	const [isSaving, setIsSaving] = useState(false);

	const [defaultMutation] = useGenerateCustomerIcpMutation();
	const generateCustomerIcp = customMutationFn || defaultMutation;

	const agentId = useMemo(() => id || "", [id]);

	const fetchInitialIcp = async (industryValue = industry, subIndustryValue = subIndustry) => {
		setIsLoading(true);
		try {
			const payload: GenerateCustomerIcpRequest = {
				agent_id: agentId,
				flow_nodes_catalog: FLOW_NODES_CATALOG,
				industry: industryValue,
				sub_industry: subIndustryValue,
				action_type: "generate",
			};

			const res = await generateCustomerIcp(payload).unwrap();
			setIntroMessage(res?.ai_output?.msg || "");
			if (res?.ai_output?.icp_data) {
				setIcpData(normalizeIcpData(res.ai_output.icp_data));
			}
			if (res?.saved?.industry) setIndustry(res.saved.industry);
			if (res?.saved?.sub_industry) setSubIndustry(res.saved.sub_industry);
		} catch (err) {
			toast.error(getErrorMessage(err));
		} finally {
			setIsLoading(false);
		}
	};

	const updateField = (key: FieldKey, value: string[]) => {
		setIcpData((prev) => ({
			...prev,
			[key]: value.map((item) => item.trim()).filter(Boolean),
		}));
		setErrors((prev) => ({ ...prev, [key]: "" }));
	};

	const validateForm = () => {
		const newErrors: Partial<Record<FieldKey, string>> = {};
		const requiredFields: FieldKey[] = [
			"customer_profiles",
			"key_buyer_roles",
			"key_influencers",
			"buyer_intent_signals",
			"core_problems",
			"must_have_criteria",
			"red_flags",
		];

		requiredFields.forEach((key) => {
			const hasValue = icpData[key]?.some((item) => item && item.trim().length > 0);
			if (!hasValue) newErrors[key] = "This field is required.";
		});

		return newErrors;
	};

	const handleSave = async () => {
		const validationErrors = validateForm();
		setErrors(validationErrors);
		if (Object.keys(validationErrors).length > 0) return;

		setIsSaving(true);
		try {
			const payload: GenerateCustomerIcpRequest = {
				agent_id: agentId,
				flow_nodes_catalog: FLOW_NODES_CATALOG,
				industry,
				sub_industry: subIndustry,
				action_type: "save",
				final_icp_data: icpData,
			};

			await generateCustomerIcp(payload).unwrap();
			onNextStep(icpData);
		} catch (err) {
			toast.error(getErrorMessage(err));
		} finally {
			setIsSaving(false);
		}
	};

	useEffect(() => {
		if (open) {
			setErrors({});
			setIntroMessage("");
			setChipDrafts({
				buyer_intent_signals: "",
				core_problems: "",
				must_have_criteria: "",
				red_flags: "",
				customer_profiles: "",
				key_buyer_roles: "",
				key_influencers: "",
			});
			const nextIndustry = industryFromStep1 || DEFAULT_INDUSTRY;
			const nextSubIndustry = subIndustryFromStep1 || DEFAULT_SUB_INDUSTRY;

			setIndustry(nextIndustry);
			setSubIndustry(nextSubIndustry);
			if (Number(previousData?.must_have_criteria.length) > 0) {
				setIcpData(normalizeIcpData(previousData));
			} else {
				setIcpData(EMPTY_ICP_DATA);

				void fetchInitialIcp(nextIndustry, nextSubIndustry);
			}
		}
	}, [open, agentId, industryFromStep1, subIndustryFromStep1, previousData]);

	const introParagraphs = introMessage
		.split(/\n{2,}/)
		.map((segment) => segment.trim())
		.filter(Boolean);

	// console.log(initialConversation);

	const messageStartRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (open && introParagraphs.length > 0) {
			// Small timeout to allow render
			setTimeout(() => {
				messageStartRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
			}, 100);
		}
	}, [open, introMessage]);

	const isView = previousData ? true : false;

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
			<DialogTitle className="!text-left relative pr-12">
				Instruct Agent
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
					Define your ideal customer so the AI knows who to target and prioritize.
				</span>

				<div className="agentCreate-steps mt-4 !mb-0">
					<WorkflowStepper
						steps={stepLabels || DEFAULT_STEP_LABELS}
						currentStepIndex={currentStepIndex ?? 0}
					/>
				</div>

				<div className="n-border-box mt-4">
					<div className="ai-chat-container">
						{isLoading ? (
							<div className="flex items-center justify-center py-8">
								<CircularProgress size={28} />
							</div>
						) : (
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
										<span className="text-gray-700 dark:text-gray-200 text-sm leading-[16px]">
											Bellagent
										</span>
									</div>
									<div className="message-box ai">
										<div className="flex flex-col gap-4">
											{introParagraphs.length > 0 && (
												<>
													{introParagraphs.map((paragraph, idx) => (
														<p key={idx} className={idx > 0 ? "mt-3" : ""}>
															{paragraph}
														</p>
													))}
												</>
											)}

											<div className="grid grid-cols-1 gap-4">
												{/* {TEXT_FIELDS.map(({ key, label, placeholder }) => (
													<div key={key}>
														<label htmlFor="" className="field-label">
															{label}
														</label>
														<TextAreaField
															label=""
															value={icpData[key]}
															onChange={(val) => updateField(key, val)}
															placeholder={placeholder}
															error={errors[key]}
															disabled={isSaving}
														/>
													</div>
												))} */}

												{CHIP_FIELDS.map(({ key, label, placeholder }) => (
													<div key={key}>
														<label htmlFor="" className="field-label">
															{label}
														</label>
														<ChipInput
															label=""
															value={icpData[key]}
															draft={chipDrafts[key]}
															onChange={(val) => updateField(key, val)}
															onDraftChange={(val) =>
																setChipDrafts((prev) => ({
																	...prev,
																	[key]: val,
																}))
															}
															placeholder={placeholder}
															error={errors[key]}
															disabled={isSaving}
														/>
													</div>
												))}
											</div>

											<p>
												Please review the details above and make any edits needed to better
												match your ideal customer. Once everything looks accurate, select the
												option below to save and continue to the next step.
											</p>

											<button
												type="button"
												className="site-btn w-full"
												onClick={handleSave}
												disabled={isSaving || isView}
											>
												{isSaving
													? "Saving..."
													: `Save Profile and Continue to ${
															(stepLabels || DEFAULT_STEP_LABELS)[
																(currentStepIndex ?? 0) + 1
															]?.replace(/^\d+\.\s*/, "") || "Next Step"
														}`}
											</button>
										</div>
									</div>
								</div>
							</div>
						)}
					</div>
				</div>

				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2" onClick={onBack} disabled={isSaving}>
						Back
					</button>
					{isView ? (
						<button
							type="button"
							className="site-btn border-btn gray v2"
							onClick={() => onNextStep(icpData)}
						>
							{`Continue to ${
								(stepLabels || DEFAULT_STEP_LABELS)[(currentStepIndex ?? 0) + 1]?.replace(
									/^\d+\.\s*/,
									""
								) || "Next Step"
							}`}
						</button>
					) : (
						<></>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
}
