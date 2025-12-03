import { useMemo } from "react";
import { Dialog, DialogContent } from "@mui/material";

import { useGetTemplatesQuery } from "@/store/api/templateApi";

interface TemplateSelectorModalProps {
	isOpen: boolean;
	onClose: () => void;
	selectedTemplateIds: string[];
	onTemplateSelect: (templateIds: string[]) => void;
	onProceed: () => void;
	isProcessing?: boolean;
}

export default function TemplateSelectorModal({
	isOpen,
	onClose,
	selectedTemplateIds,
	onTemplateSelect,
	onProceed,
	isProcessing = false,
}: TemplateSelectorModalProps) {
	// RTK Query fetch
	const { data, isLoading, isError } = useGetTemplatesQuery();

	// Filter templates (LeadLens remove) — safe default to []
	const templates = useMemo(() => {
		return (data ?? []).filter((t) => t.name !== "LeadLens");
	}, [data]);

	const handleTemplateToggle = (templateId: string) => {
		const isSelected = selectedTemplateIds.includes(templateId);

		if (isSelected) {
			onTemplateSelect([]); // single selection → deselect
		} else {
			onTemplateSelect([templateId]); // select new one
		}
	};

	const canProceed = selectedTemplateIds.length > 0 && !isProcessing;

	return (
		<Dialog
			open={isOpen} // <-- use `open` (not isOpen)
			onClose={onClose}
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
						Choose one template for your plan
					</p>
				</div>

				{/* Loading */}
				{isLoading && (
					<div className="flex justify-center py-12">
						<div className="text-gray-600 dark:text-gray-300 text-lg">Loading templates...</div>
					</div>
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
								<div className="w-1/2 p-2">
									<button
										className="site-btn w-full md border-btn gray v2"
										onClick={onClose}
										disabled={isProcessing}
									>
										Cancel
									</button>
								</div>
								<div className="w-1/2 p-2">
									<button
										className={`site-btn w-full md ${
											!canProceed ? "opacity-50 cursor-not-allowed" : ""
										}`}
										onClick={onProceed}
										disabled={!canProceed}
									>
										{isProcessing ? "Processing..." : "Continue"}
									</button>
								</div>
							</div>
						</div>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}
