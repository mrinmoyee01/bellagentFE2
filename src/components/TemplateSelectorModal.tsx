import { useMemo } from "react";
import { Modal } from "@mui/material";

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
		<Modal
			open={isOpen} // <-- use `open` (not isOpen)
			onClose={onClose}
			aria-labelledby="template-modal-title"
			aria-describedby="template-modal-description"
			// you can add other Modal props here (disableBackdropClick etc.)
		>
			{/* modal content wrapper - center with fixed width */}
			<div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] max-w-[95vw] bg-white dark:bg-gray-900 rounded-lg shadow-lg outline-none">
				<div className="py-[60px] px-8 md:px-12">
					<div className="text-center mb-12 pr-8">
						<h2 id="template-modal-title" className="inner-page-title !text-center !mb-4">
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
							<div className="flex flex-wrap -m-[15px] mb-12 max-h-[50vh] overflow-y-auto pr-2">
								{templates.map((template) => {
									const isSelected = selectedTemplateIds.includes(template.id);

									return (
										<div
											key={template.id}
											className="w-full p-[15px] md:max-w-[50%] lg:max-w-[33.33%]"
										>
											<div
												className={`relative h-full p-8 rounded-[16px] border border-solid cursor-pointer transition-all duration-300 flex flex-col
                          ${
								isSelected
									? "bg-brand-25 dark:bg-gray-800 border-brand-600 shadow-lg"
									: "bg-white dark:bg-gray-800 border-gray-200 hover:border-brand-300 shadow hover:shadow-lg"
							}`}
												onClick={() => handleTemplateToggle(template.id)}
											>
												{isSelected && (
													<div className="absolute -top-3 left-1/2 -translate-x-1/2">
														<div className="bg-brand-600 text-white px-4 py-1 rounded-full text-sm font-medium">
															Selected
														</div>
													</div>
												)}

												<h5
													className={`font-semibold text-xl mb-3 ${
														isSelected ? "text-brand-700" : "text-gray-900 dark:text-white"
													}`}
												>
													{template.name}
												</h5>

												<p className="text-gray-600 dark:text-gray-300">
													{template.description}
												</p>
											</div>
										</div>
									);
								})}
							</div>

							{/* Footer */}
							<div className="border-t border-gray-200 dark:border-gray-700 pt-8">
								<div className="flex flex-col sm:flex-row gap-4 justify-center">
									<button
										className="site-btn !bg-gray-100 dark:!bg-gray-700 !text-gray-700 dark:!text-gray-200"
										onClick={onClose}
										disabled={isProcessing}
									>
										Cancel
									</button>

									<button
										className={`site-btn ${
											!canProceed
												? "opacity-50 cursor-not-allowed"
												: "!bg-brand-600 hover:!bg-brand-700"
										}`}
										onClick={onProceed}
										disabled={!canProceed}
									>
										{isProcessing ? "Processing..." : "Continue"}
									</button>
								</div>
							</div>
						</>
					)}
				</div>
			</div>
		</Modal>
	);
}
