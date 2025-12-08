import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const TemplateSelectionModal = (props: any) => {
	const {
		currentPlanChange,
		plansCatalog,
		templateStates,
		handleTemplateStateChange,
		handleTemplateConfirmation,
		templateModalOpen,
		currentSubscription,
		handleTemplateModalClose,
		selectedTemplatesData,
		templatesData,
		isCreatingIntent,
		isResolvingCheckout,
	} = props;
	return (
		<Dialog
			open={templateModalOpen}
			onClose={handleTemplateModalClose}
			maxWidth="md"
			fullWidth
			PaperProps={{
				className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl",
			}}
		>
			<DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
				<div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
					<h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
						{currentSubscription?.subscription === null
							? "Select Templates to Get Started"
							: "Select Required Templates"}
					</h2>
					<IconButton
						onClick={handleTemplateModalClose}
						className="!absolute !top-4 !right-4 !bg-purple-600 hover:!bg-purple-700 !text-white !w-8 !h-8"
					>
						<CloseIcon fontSize="small" />
					</IconButton>
				</div>
			</DialogTitle>
			<DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
				{currentPlanChange && (
					<div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
						<div className="flex items-center gap-2 mb-2">
							<div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
								<svg
									className="w-3 h-3 text-white"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
							</div>
							<h3 className="font-semibold text-blue-800 dark:text-blue-300">
								{currentPlanChange.changeType === "upgrade"
									? "Upgrade Information"
									: "Downgrade Information"}
							</h3>
						</div>
						<div className="text-blue-700 dark:text-blue-300 text-sm">
							{(() => {
								// NOTE: defaultTemplateLimit === null => Unlimited (no exact-count requirement)
								const limit =
									plansCatalog?.find((p: any) => p.key === currentPlanChange.targetPlanKey)
										?.defaultTemplateLimit ?? null;
								if (limit !== null && limit > 0) {
									return (
										<>
											You must select exactly{" "}
											<strong>
												{limit} template{limit > 1 ? "s" : ""}
											</strong>{" "}
											for this plan.
										</>
									);
								}
								// For Unlimited (null) we don't force exact count
								return <>You can select any number of templates (Unlimited).</>;
							})()}
							This selection is mandatory to proceed with your {currentPlanChange.changeType}.
						</div>
					</div>
				)}

				{/* Current Templates Section */}
				{selectedTemplatesData?.templates && selectedTemplatesData.templates.length > 0 && (
					<div className="mb-6">
						<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Current Templates</h3>
						<div className="space-y-3">
							{selectedTemplatesData.templates.map((selectedTemplate: any) => {
								const currentState = templateStates[selectedTemplate.id] || "KEEP";
								// Find the full template data from templatesData
								const fullTemplate = templatesData?.find((t: any) => t.id === selectedTemplate.id);

								return (
									<div
										key={selectedTemplate.id}
										className="flex items-center gap-4 p-4 border border-gray-200 dark:border-neutral-600 rounded-lg bg-blue-50 dark:bg-blue-900/20"
									>
										<div className="flex-1">
											<div className="flex items-center gap-2">
												<h4 className="font-semibold text-gray-900 dark:text-white">
													{fullTemplate?.name || `Template ${selectedTemplate.id}`}
												</h4>
												<span className="text-xs bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
													Current
												</span>
											</div>
											<p className="text-gray-600 dark:text-gray-300 text-sm mt-1">
												{fullTemplate?.description || "No description available"}
											</p>
											{fullTemplate && (
												<div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
													<span>Burn Rate: {fullTemplate.burnRate}/task</span>
													<span>
														Selected:{" "}
														{new Date(selectedTemplate.selectedAt).toLocaleDateString()}
													</span>
												</div>
											)}
										</div>
										<div className="flex gap-2">
											<button
												className={`px-3 py-1 text-sm rounded ${currentState === "KEEP" ? "bg-green-600 text-white" : "bg-gray-200 dark:bg-neutral-600 text-gray-700 dark:text-gray-300"}`}
												onClick={() => handleTemplateStateChange(selectedTemplate.id, "KEEP")}
											>
												KEEP
											</button>
											<button
												className={`px-3 py-1 text-sm rounded ${currentState === "DROP" ? "bg-red-600 text-white" : "bg-gray-200 dark:bg-neutral-600 text-gray-700 dark:text-gray-300"}`}
												onClick={() => handleTemplateStateChange(selectedTemplate.id, "DROP")}
											>
												DROP
											</button>
										</div>
									</div>
								);
							})}
						</div>
					</div>
				)}

				{/* Available Templates Section */}
				<div>
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Available Templates</h3>
					<div className="space-y-3">
						{templatesData && templatesData.length > 0 ? (
							(() => {
								// For starter plan trial with null subscription, show first 3 templates
								if (
									currentSubscription?.subscription === null &&
									currentPlanChange?.targetPlanKey === "starter" &&
									plansCatalog?.find((p: any) => p.key === "starter")?.trialFirstForFirstTime &&
									currentPlanChange?.changeType === "upgrade"
								) {
									// Remove ProfilePilot & LeadLens
									const filtered = templatesData.filter(
										(t: any) =>
											t.name !== "Intelligent Meeting Preparation" && t.name !== "LeadLens"
									);
									// Show first 3 templates from all available templates
									// return templatesData.slice(0, 3);
									return filtered.slice(0, 3);
								}

								// For all other cases, filter out already selected templates
								return templatesData.filter(
									(template: any) =>
										!selectedTemplatesData?.templates?.some(
											(currentTemplate: any) => currentTemplate.id === template.id
										)
								);
							})().map((template: any) => {
								const currentState = templateStates[template.id] || "NONE";
								const isAdded = currentState === "ADD";

								return (
									<div
										key={template.id}
										className="flex items-center gap-4 p-4 border border-gray-200 dark:border-neutral-600 rounded-lg hover:bg-gray-50 dark:hover:bg-neutral-700"
									>
										<div className="flex-1">
											<h4 className="font-semibold text-gray-900 dark:text-white">
												{template.name}
											</h4>
											<p className="text-gray-600 dark:text-gray-300 text-sm mt-1">
												{template.description}
											</p>
											<div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
												<span>Burn Rate: {template.burnRate}/task</span>
												<span>
													Created: {new Date(template.createdAt).toLocaleDateString()}
												</span>
											</div>
										</div>
										<button
											className={`px-4 py-2 text-sm rounded font-medium transition-colors cursor-pointer ${
												isAdded
													? "bg-purple-600 text-white hover:bg-purple-700"
													: "bg-gray-200 dark:bg-neutral-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-neutral-500"
											}`}
											onClick={() =>
												handleTemplateStateChange(template.id, isAdded ? "NONE" : "ADD")
											}
										>
											{isAdded ? "Remove" : "Add"}
										</button>
									</div>
								);
							})
						) : (
							<div className="text-center py-8">
								<div className="text-gray-500 dark:text-neutral-400">
									No additional templates available
								</div>
							</div>
						)}
					</div>
				</div>
			</DialogContent>
			<DialogActions className="!p-6 !pt-4 !justify-between !bg-white dark:!bg-neutral-800">
				<div className="text-sm">
					{(() => {
						const activeTemplateCount = Object.values(templateStates).filter(
							(state) => state === "KEEP" || state === "ADD"
						).length;
						const requiredCount =
							plansCatalog?.find((p: any) => p.key === currentPlanChange?.targetPlanKey)
								?.defaultTemplateLimit ?? null; // null => Unlimited
						const isValid = requiredCount === null || activeTemplateCount === requiredCount;

						return (
							<div
								className={`${isValid ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"}`}
							>
								Active Templates: {activeTemplateCount}
								{" / "}
								{requiredCount === null ? "Unlimited" : `${requiredCount} required`}
							</div>
						);
					})()}
				</div>
				<div className="flex gap-3">
					<button
						className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-neutral-600 hover:bg-gray-200 dark:hover:bg-neutral-500 font-medium rounded-lg transition-colors"
						onClick={handleTemplateModalClose}
					>
						Cancel
					</button>
					<button
						className={`py-2 px-6 font-semibold rounded-lg transition-all duration-200 flex items-center gap-2 ${(() => {
							const activeTemplateCount = Object.values(templateStates).filter(
								(state) => state === "KEEP" || state === "ADD"
							).length;
							const requiredCount =
								plansCatalog?.find((p: any) => p.key === currentPlanChange?.targetPlanKey)
									?.defaultTemplateLimit ?? null; // null => Unlimited
							const isValidSelection = requiredCount === null || activeTemplateCount === requiredCount;
							const isLoading = isCreatingIntent || isResolvingCheckout;

							if (isLoading) {
								return "bg-gray-400 text-white cursor-not-allowed";
							}

							return isValidSelection
								? "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white transform hover:scale-105 shadow-lg"
								: "bg-gray-300 text-gray-500 cursor-not-allowed";
						})()}`}
						onClick={handleTemplateConfirmation}
						disabled={(() => {
							const activeTemplateCount = Object.values(templateStates).filter(
								(state) => state === "KEEP" || state === "ADD"
							).length;
							const requiredCount =
								plansCatalog?.find((p: any) => p.key === currentPlanChange?.targetPlanKey)
									?.defaultTemplateLimit ?? null; // null => Unlimited
							const isValidSelection = requiredCount === null || activeTemplateCount === requiredCount;
							const isLoading = isCreatingIntent || isResolvingCheckout;

							return !isValidSelection || isLoading;
						})()}
					>
						{(isCreatingIntent || isResolvingCheckout) && (
							<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
						)}
						{isCreatingIntent ? "Creating Intent..." : isResolvingCheckout ? "Processing..." : "Continue"}
					</button>
				</div>
			</DialogActions>
		</Dialog>
	);
};

export default TemplateSelectionModal;
