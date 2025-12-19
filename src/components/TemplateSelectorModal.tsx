import { useEffect, useMemo } from "react";
import { Dialog, DialogContent, Skeleton } from "@mui/material";

import { useGetTemplatesQuery } from "@/store/api/templateApi";

interface PlanData {
	key: string;
	name: string;
	subtitle: string | null;
	publicFeatures: string[] | null;
	trialFirstForFirstTime: boolean;
	minTermMonths: number;
	defaultCreditLimit: number | null;
	defaultAgentLimit: number | null;
	defaultTemplateLimit: number | null;
	isDefault: boolean;
	defaultCorrectionGraceDays: number | null;
	autoAdjustOnGraceEnd: boolean;
	autoAdjustPolicy: string;
	stripeProductId: string | null;
	isSelfServe: boolean;
	includedMemberSeats: number | null;
	sortOrder: number;
	isActive: boolean;
	pricing: Array<{
		cadence: string;
		currency: string;
		pricingText: string;
		isDefault: boolean;
		discountPercent: number | null;
	}>;
}

interface TemplateSelectorModalProps {
	isOpen: boolean;
	/** If number => modal is relevant and selection max is this limit. If null/undefined => unlimited (but modal should not be opened by parent). */
	templateLimit?: number | null;
	onClose: () => void;
	selectedPlan: PlanData;
	selectedTemplateIds: string[];
	onTemplateSelect: (templateIds: string[]) => void;
	onProceed: () => void;
	isProcessing?: boolean;
}

export default function TemplateSelectorModal({
	isOpen,
	templateLimit = null,
	onClose,
	selectedPlan,
	selectedTemplateIds,
	onTemplateSelect,
	onProceed,
	isProcessing = false,
}: TemplateSelectorModalProps) {
	// RTK Query fetch
	const { data, isLoading, isError } = useGetTemplatesQuery();

	// Filter templates (LeadLens remove) — safe default to []
	// const templates = useMemo(() => {
	// 	return (data ?? []).filter((t) => t.name !== "LeadLens");
	// }, [data]);

	const templates = useMemo(() => {
		return data ?? [];
	}, [data]);

	const limitIsNumber = typeof templateLimit === "number" && Number.isFinite(templateLimit);

	const minimumRequiredTemplates = useMemo(() => {
		if (!limitIsNumber) return 1;

		// If available templates are less than limit,
		// user must select all available templates
		return Math.min(templateLimit!, templates.length);
	}, [limitIsNumber, templateLimit, templates.length]);

	/**
	 * Auto-selection rules (only when modal opens):
	 * - If limit is a number AND templatesCount <= limit => auto-select all templates
	 * - If templatesCount > limit => do NOT auto-select any
	 */
	useEffect(() => {
		if (!isOpen) return;
		if (!limitIsNumber) return;
		if (selectedTemplateIds.length > 0) return; // respect user's existing selection
		if (isLoading || isError) return;

		const count = templates.length;
		if (count === 0) return;

		if (count <= (templateLimit as number)) {
			onTemplateSelect(templates.map((t) => t.id));
		} else {
			// explicitly keep empty; user must choose
			onTemplateSelect([]);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen, limitIsNumber, templateLimit, isLoading, isError, templates]);

	const handleTemplateToggle = (templateId: string) => {
		const isSelected = selectedTemplateIds.includes(templateId);

		// If no limit provided (should not happen if parent follows rules), behave as unlimited multi-select
		if (!limitIsNumber) {
			if (isSelected) {
				onTemplateSelect(selectedTemplateIds.filter((id) => id !== templateId));
			} else {
				onTemplateSelect([...selectedTemplateIds, templateId]);
			}
			return;
		}

		const limit = templateLimit as number;

		// Limit = 1 => radio-like behavior
		if (limit === 1) {
			if (isSelected) onTemplateSelect([]);
			else onTemplateSelect([templateId]);
			return;
		}

		// Multi-select up to limit
		if (isSelected) {
			onTemplateSelect(selectedTemplateIds.filter((id) => id !== templateId));
		} else {
			if (selectedTemplateIds.length >= limit) return; // reached max; ignore extra clicks
			onTemplateSelect([...selectedTemplateIds, templateId]);
		}
	};

	const canProceed = selectedTemplateIds.length >= minimumRequiredTemplates && !isProcessing;

	const subtitleText = useMemo(() => {
		if (!limitIsNumber) {
			return `Choose templates for your ${selectedPlan.name} plan`;
		}

		const minRequired = Math.min(templateLimit!, templates.length);

		// When available templates are equal to or greater than the limit
		if (minRequired === templateLimit) {
			return `Choose up to ${templateLimit} templates for your ${selectedPlan.name} plan`;
		}

		// When available templates are fewer than the limit (minimum selection required)
		return `You must select at least ${minRequired} templates for your ${selectedPlan.name} plan (up to ${templateLimit})`;
	}, [limitIsNumber, templateLimit, templates.length, selectedPlan.name]);

	// const subtitleText = useMemo(() => {
	// 	if (!limitIsNumber) return "Choose templates for your plan";
	// 	const limit = templateLimit as number;
	// 	if (limit === 1) return "Choose one template for your plan";
	// 	return `Choose up to ${limit} templates for your plan`;
	// }, [limitIsNumber, templateLimit]);

	return (
		<Dialog
			open={isOpen} // <-- use `open` (not isOpen)
			onClose={(_, reason) => {
				if (reason === "backdropClick" || reason === "escapeKeyDown") {
					return;
				}
				onClose(); // ✅ only explicit close
			}}
			aria-labelledby="template-modal-title"
			aria-describedby="template-modal-description"
			// you can add other Modal props here (disableBackdropClick etc.)
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1140px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogContent className="text-gray-900 dark:text-white !pt-10 md:!px-12">
				{/* modal content wrapper - center with fixed width */}
				<div className="text-center mb-12 pr-8">
					<h2 id="template-modal-title" className="inner-page-title md !text-center !mb-4">
						Select Your <span>Template</span>
					</h2>
					<p id="template-modal-description" className="inner-page-sm-text !text-center !mt-0">
						{subtitleText}
					</p>
					{limitIsNumber && !isLoading && !isError && (
						<p className="text-sm mt-2 text-gray-600 dark:text-gray-300">
							Selected: {selectedTemplateIds.length}/{templateLimit}
						</p>
					)}
				</div>

				{/* Loading */}
				{isLoading && (
					<>
						<div className="flex justify-center -mt-4 mb-8">
							<Skeleton variant="text" width={140} height={20} />
						</div>
						<div className="flex flex-wrap -m-3 lg:-m-4">
							{Array.from({ length: 6 }).map((_, idx) => (
								<div key={idx} className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-3 lg:p-4">
									<div className="flex flex-col border rounded-[10px] p-3 lg:p-5.5 h-full bg-white dark:bg-gray-800 border-[#b9b9b9] dark:border-gray-500">
										<Skeleton variant="text" width="70%" height={28} />
										<Skeleton variant="text" width="95%" height={20} />
										<Skeleton variant="text" width="92%" height={20} />
										<Skeleton variant="text" width="80%" height={20} />
									</div>
								</div>
							))}
						</div>
						<div className="max-w-[500px] mx-auto mt-10">
							<div className="flex flex-wrap justify-end -mx-2">
								<div className="w-1/2 p-2">
									<Skeleton variant="rounded" height={44} />
								</div>
								<div className="w-1/2 p-2">
									<Skeleton variant="rounded" height={44} />
								</div>
							</div>
						</div>
					</>
				)}

				{/* Error */}
				{isError && (
					<div className="flex justify-center py-12">
						<div className="text-error-500 text-lg">Failed to load templates</div>
					</div>
				)}

				{/* Templates */}
				{!isLoading && !isError && (
					<>
						<div className="flex flex-wrap -m-3 lg:-m-4">
							{templates.map((template) => {
								const isSelected = selectedTemplateIds.includes(template.id);

								return (
									<div
										key={template.id}
										className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-3 lg:p-4"
									>
										<div
											className={`flex flex-col border rounded-[10px] p-3 lg:p-5.5 h-full relative ${
												isSelected
													? "bg-brand-25 dark:bg-gray-800 border-brand-600 shadow-lg"
													: "bg-white dark:bg-gray-800 border-[#b9b9b9] dark:border-gray-500 hover:border-brand-300 shadow hover:shadow-lg cursor-pointer"
											}`}
											onClick={() => handleTemplateToggle(template.id)}
										>
											{isSelected && (
												<div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
													<div className="site-btn xxs !rounded-full">Selected</div>
												</div>
											)}

											<h5
												className={`text-[18px] sm:text-[20px] leading-[24px] sm:leading-[26px] font-semibold mb-3 ${
													isSelected
														? "text-brand-700 dark:text-[var(--brand-500)]"
														: "text-gray-900 dark:text-white"
												}`}
											>
												{template.name}
											</h5>

											<p className="text-gray-600 dark:text-gray-300">{template.description}</p>
										</div>
									</div>
								);
							})}
						</div>
						<div className="max-w-[500px] mx-auto mt-10">
							<div className="flex flex-wrap justify-end -mx-2">
								{/* <div className="w-1/2 p-2">
									<button
										className="site-btn w-full md border-btn gray v2"
										onClick={onClose}
										disabled={isProcessing}
									>
										Cancel
									</button>
								</div> */}
								{/* <div className="w-1/2 p-2"> */}
								<button
									className={`site-btn w-full md ${
										!canProceed ? "opacity-50 cursor-not-allowed" : ""
									}`}
									onClick={onProceed}
									disabled={!canProceed}
								>
									{isProcessing ? "Processing..." : "Continue"}
								</button>
								{/* </div> */}
							</div>
						</div>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}
