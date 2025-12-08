import CloseIcon from "@mui/icons-material/Close";
import { CircularProgress, Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
	type IcpData,
	type profilePilotGenerateCustomerIcpRequest,
	useProfilePilotGenerateCustomerIcpMutation,
} from "@/store/api/aiApisViaBackend";

const STEP_LABELS = ["1. Industry", "2. Customer", "3. Scoring"];
const DEFAULT_INDUSTRY = "";
const DEFAULT_SUB_INDUSTRY = "";

type FieldKey = keyof IcpData;
type ChipFieldKey =
	| "buyer_intent_signals"
	| "core_problems"
	| "must_have_criteria"
	| "nice_to_have_criteria"
	| "red_flags";

const TEXT_FIELDS: Array<{ key: FieldKey; label: string; placeholder?: string }> = [
	{ key: "customer_profiles", label: "Customer profiles" },
	{ key: "key_buyer_roles", label: "Key buyer roles" },
	{ key: "key_influencers", label: "Key influencers / stakeholders" },
];

const CHIP_FIELDS: Array<{ key: ChipFieldKey; label: string; placeholder?: string }> = [
	{ key: "buyer_intent_signals", label: "Top 3 buyer intent signals", placeholder: "Add more if needed..." },
	{ key: "core_problems", label: "Core problems you solve", placeholder: "Add more if needed..." },
	{ key: "must_have_criteria", label: "Must-have criteria (non-negotiables)", placeholder: "Add more if needed..." },
	{ key: "nice_to_have_criteria", label: "Nice-to-have criteria", placeholder: "Add more if needed..." },
	{ key: "red_flags", label: "Red flags / poor-fit indicators", placeholder: "Add more if needed..." },
];

const EMPTY_ICP_DATA: IcpData = {
	customer_profiles: [],
	buyer_intent_signals: [],
	key_buyer_roles: [],
	key_influencers: [],
	core_problems: [],
	must_have_criteria: [],
	nice_to_have_criteria: [],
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
	nice_to_have_criteria: ensureArray(icp?.nice_to_have_criteria),
	red_flags: ensureArray(icp?.red_flags),
});

const getErrorMessage = (err: any) => err?.data?.message || err?.message || "Something went wrong. Please try again.";

type TextAreaFieldProps = {
	label: string;
	value: string[];
	placeholder?: string;
	disabled?: boolean;
	error?: string;
	onChange: (value: string[]) => void;
};

const TextAreaField = ({ label, value, onChange, placeholder, disabled, error }: TextAreaFieldProps) => {
	const handleChange = (val: string) => {
		const items = val
			.split(/\n/)
			.map((item) => item.trim())
			.filter(Boolean);
		onChange(items);
	};

	return (
		<div className="flex flex-col gap-1.5">
			<label className="text-sm font-medium text-gray-800">{label}</label>
			<textarea
				className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-[0_1px_2px_rgba(15,23,42,0.08)] focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
				placeholder={placeholder || "Add more if needed..."}
				value={value.join("\n")}
				onChange={(e) => handleChange(e.target.value)}
				disabled={disabled}
				rows={2}
			/>
			{error && <span className="text-sm text-red-600">{error}</span>}
		</div>
	);
};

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
	label,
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
		<div className="flex flex-col gap-1.5">
			<label className="text-sm font-medium text-gray-800">{label}</label>
			<div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.08)]">
				<div className="flex flex-wrap items-center gap-2">
					{value.map((chip) => (
						<span
							key={chip}
							className="flex items-center gap-2 rounded-md bg-[#eae9f5] px-2 py-1 text-sm text-gray-800"
						>
							{chip}
							<button
								type="button"
								className="text-gray-500 hover:text-gray-700"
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
			{error && <span className="text-sm text-red-600">{error}</span>}
		</div>
	);
};

export function ProfilepilotStep2({
	open,
	onClose,
	onNextStep,
	industry: industryFromStep1,
	subIndustry: subIndustryFromStep1,
	flowRunId,
}: {
	open: boolean;
	onClose: () => void;
	onNextStep: (icp: IcpData) => void;
	industry?: string;
	subIndustry?: string;
	flowRunId: string;
}) {
	const { id } = useParams<{ id: string }>();
	const [introMessage, setIntroMessage] = useState("");
	const [icpData, setIcpData] = useState<IcpData>(EMPTY_ICP_DATA);
	const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
	const [chipDrafts, setChipDrafts] = useState<Record<ChipFieldKey, string>>({
		buyer_intent_signals: "",
		core_problems: "",
		must_have_criteria: "",
		nice_to_have_criteria: "",
		red_flags: "",
	});
	const [industry, setIndustry] = useState(industryFromStep1 || DEFAULT_INDUSTRY);
	const [subIndustry, setSubIndustry] = useState(subIndustryFromStep1 || DEFAULT_SUB_INDUSTRY);
	const [isLoading, setIsLoading] = useState(false);
	const [isSaving, setIsSaving] = useState(false);

	const [generateCustomerIcp] = useProfilePilotGenerateCustomerIcpMutation();

	const agentId = useMemo(() => id || "", [id]);

	useEffect(() => {
		if (!open) return;
		setErrors({});
		setIntroMessage("");
		setIcpData(EMPTY_ICP_DATA);
		setChipDrafts({
			buyer_intent_signals: "",
			core_problems: "",
			must_have_criteria: "",
			nice_to_have_criteria: "",
			red_flags: "",
		});
		const nextIndustry = industryFromStep1 || DEFAULT_INDUSTRY;
		const nextSubIndustry = subIndustryFromStep1 || DEFAULT_SUB_INDUSTRY;
		setIndustry(nextIndustry);
		setSubIndustry(nextSubIndustry);
		void fetchInitialIcp(nextIndustry, nextSubIndustry);
	}, [open, agentId, industryFromStep1, subIndustryFromStep1]);

	const fetchInitialIcp = async (industryValue = industry, subIndustryValue = subIndustry) => {
		setIsLoading(true);
		try {
			const payload: profilePilotGenerateCustomerIcpRequest = {
				agentId,
				nodeCatalogKey: "template_3_chat_with_ai",
				nodeOrder: 2,
				isActive: true,
				config: {
					flowRunId,
					industry: industryValue,
					sub_industry: subIndustryValue,
					action_type: "generate",
				},
			};

			const res = await generateCustomerIcp(payload).unwrap();
			setIntroMessage(res?.aiResponse?.msg || "");
			if (res?.aiResponse?.icp_data) {
				setIcpData(normalizeIcpData(res.aiResponse.icp_data));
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
			"nice_to_have_criteria",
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
			const payload: profilePilotGenerateCustomerIcpRequest = {
				agentId,
				nodeCatalogKey: "template_3_chat_with_ai",
				nodeOrder: 2,
				isActive: true,
				config: {
					flowRunId,
					industry: industry,
					sub_industry: subIndustry,
					action_type: "save",
					final_icp_data: icpData,
				},
			};

			await generateCustomerIcp(payload).unwrap();
			onNextStep(icpData);
		} catch (err) {
			toast.error(getErrorMessage(err));
		} finally {
			setIsSaving(false);
		}
	};

	const introParagraphs = introMessage
		.split(/\n{2,}/)
		.map((segment) => segment.trim())
		.filter(Boolean);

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
			<DialogTitle className="!text-left flex items-start justify-between gap-4 !pb-2">
				<div className="flex flex-col gap-1">
					<span className="text-xl font-semibold text-[#1f2937]">Instruct Agent</span>
					<span className="text-sm text-gray-600">Follow the steps below to configure your agent</span>
				</div>
				<IconButton aria-label="Close" onClick={onClose} size="small">
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<DialogContent className="!pt-2">
				<div className="agentCreate-steps mt-2 !mb-0">
					{STEP_LABELS.map((step, index) => (
						<div key={step} className="step-btnset">
							<span className={`step-btn ${index === 1 ? "active" : ""}`}>
								{step}
								{index === 1 && <span className="sr-only">Current step</span>}
							</span>
							{index < STEP_LABELS.length - 1 && (
								<img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />
							)}
						</div>
					))}
				</div>

				<div className="n-border-box mt-4">
					<div className="rounded-xl border border-[#ded9ff] bg-[#f0edff] px-4 py-5 shadow-sm sm:px-6 sm:py-6">
						<div className="flex items-center gap-3">
							<img src="/images/bellagent-logo-icon2.svg" alt="Bellagent" className="h-10 w-10" />
							<div className="text-sm font-semibold text-gray-700">Bellagent</div>
						</div>

						{isLoading ? (
							<div className="flex items-center justify-center py-8">
								<CircularProgress size={28} />
							</div>
						) : (
							<div className="mt-4 flex flex-col gap-4">
								{introParagraphs.length > 0 && (
									<div className="rounded-lg bg-white/70 px-4 py-3 text-sm leading-6 text-gray-800 shadow-sm">
										{introParagraphs.map((paragraph, idx) => (
											<p key={idx} className={idx > 0 ? "mt-3" : ""}>
												{paragraph}
											</p>
										))}
									</div>
								)}

								<div className="grid grid-cols-1 gap-4">
									{TEXT_FIELDS.map(({ key, label, placeholder }) => (
										<TextAreaField
											key={key}
											label={label}
											value={icpData[key]}
											onChange={(val) => updateField(key, val)}
											placeholder={placeholder}
											error={errors[key]}
											disabled={isSaving}
										/>
									))}

									{CHIP_FIELDS.map(({ key, label, placeholder }) => (
										<ChipInput
											key={key}
											label={label}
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
									))}
								</div>

								<div className="rounded-lg bg-white/70 px-4 py-3 text-sm text-gray-800 shadow-sm">
									Please review the details above and make any edits needed to better match your ideal
									customer. Once everything looks accurate, select the option below to save and
									continue to the next step.
								</div>

								<button
									type="button"
									className="site-btn w-full sm:w-auto sm:self-start"
									onClick={handleSave}
									disabled={isSaving}
								>
									{isSaving ? "Saving..." : "Save Profile and Continue to Step 3: Scroing"}
								</button>
							</div>
						)}
					</div>
				</div>

				<div className="flex flex-wrap justify-end gap-4 mt-4">
					<button type="button" className="site-btn border-btn gray v2" onClick={onClose} disabled={isSaving}>
						Save for later
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}

export default ProfilepilotStep2;
