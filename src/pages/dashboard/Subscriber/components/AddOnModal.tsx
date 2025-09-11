import {
	CircularProgress,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	IconButton,
	FormControlLabel,
	Checkbox,
} from "@mui/material";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import CloseIcon from "@mui/icons-material/Close";

const AddOnModal = (props: any) => {
	const {
		addonsModalOpen,
		handleCloseAddonsModal,
		upgradeFlowStep,
		currentPlanChange,
		plansCatalog,
		isLoadingAddons,
		isPurchasing,
		templateStates,
		handlePurchaseAddons,
		planDetails,
		addonsCatalog,
		isLoadingPlanDetails,
		addonsError,
		planDetailsError,
		isAddonPurchased,
		handleAddonChange,
		getAddonQuantityRestrictions,
		selectedAddons,
		setSelectedAddons,
	} = props;
	return (
		<Dialog
			open={addonsModalOpen}
			onClose={handleCloseAddonsModal}
			maxWidth="md"
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "800px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="with-close">
				{upgradeFlowStep === "addons" ? "Step 3: Add Optional Services" : "Addon Services"}
				<IconButton aria-label="close" onClick={handleCloseAddonsModal} className="absolute top-0 right-0">
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
				{upgradeFlowStep === "addons" && (
					<div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
						<div className="flex items-center gap-2 mb-2">
							<div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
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
										d="M5 13l4 4L19 7"
									/>
								</svg>
							</div>
							<h3 className="font-semibold text-green-800 dark:text-green-300 capitalize">
								{currentPlanChange?.changeType || "plan change"} in Progress
							</h3>
						</div>
						<div className="text-green-700 dark:text-green-300 text-sm">
							You can optionally add services to your {currentPlanChange?.changeType || "plan change"}.
							These are not required and can be added later.
							<div className="mt-2 space-y-1">
								<div>
									<strong>Target Plan:</strong>{" "}
									{plansCatalog?.find((p: any) => p.key === currentPlanChange?.targetPlanKey)?.name ||
										"Loading..."}
								</div>
								{(() => {
									const activeTemplateCount = Object.values(templateStates).filter(
										(state) => state === "KEEP" || state === "ADD"
									).length;
									return (
										activeTemplateCount > 0 && (
											<div>
												<strong>Templates configured:</strong> {activeTemplateCount}
											</div>
										)
									);
								})()}
							</div>
						</div>
					</div>
				)}

				{isLoadingAddons || isLoadingPlanDetails ? (
					<div className="flex justify-center items-center py-8">
						<CircularProgress size={24} />
					</div>
				) : addonsError || planDetailsError ? (
					<div className="text-center py-8">
						<div className="text-red-500">Error loading data. Please try again.</div>
					</div>
				) : (
					<div className="w-full space-y-6">
						{/* Current Plan Features */}
						{/* {planDetails && (
                                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-700">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                            Your Current Plan: {planDetails.name}
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                                            <div>
                                                <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Template Limit</h4>
                                                <div className="text-purple-600 dark:text-purple-400 font-semibold">
                                                    {planDetails.defaultTemplateLimit} template{planDetails.defaultTemplateLimit !== 1 ? 's' : ''}
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Credit Limit</h4>
                                                <div className="text-purple-600 dark:text-purple-400 font-semibold">
                                                    {planDetails.defaultCreditLimit?.toLocaleString()} credits
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Agent Limit</h4>
                                                <div className="text-purple-600 dark:text-purple-400 font-semibold">
                                                    {planDetails.defaultAgentLimit} agent{planDetails.defaultAgentLimit !== 1 ? 's' : ''}
                                                </div>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Available Features</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {planDetails.features && planDetails.features.length > 0 ? (
                                                    planDetails.features.map((feature, index) => (
                                                        <span 
                                                            key={index}
                                                            className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium"
                                                        >
                                                            {feature.name}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-gray-500 dark:text-gray-400 text-sm">No features available</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )} */}

						{/* Add-ons Section */}
						{upgradeFlowStep === "addons" && (
							<div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
								<div className="text-blue-700 dark:text-blue-300 text-sm">
									<strong>Showing add-ons available for:</strong> {planDetails?.name || "Loading..."}
								</div>
							</div>
						)}

						{addonsCatalog && addonsCatalog.length > 0 ? (
							<TableContainer>
								<Table>
									<TableHead>
										<TableRow>
											<TableCell>Add-On</TableCell>
											<TableCell>Quantity</TableCell>
											<TableCell>Price</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{(() => {
											const eligibleAddons = Array.from(addonsCatalog)
												.filter(
													(addon: any) =>
														!planDetails?.eligibleAddonKeys ||
														planDetails.eligibleAddonKeys.includes(addon.key)
												)
												.sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0));

											return eligibleAddons.map((addon: any, index) => {
												const getPrice = () => {
													if (addon.key === "additional_user_seat")
														return "$24.00/user/month";
													if (addon.key === "agent_template") return "$58.50 Per template";
													if (addon.key === "credit_pack_10k") return "$72.00/month";
													if (addon.key === "view_logs_addon") return "$19.00/month";
													return "Contact Sales";
												};

												const getDisplayName = () => {
													if (addon.key === "credit_pack_10k")
														return "Credit Pack (10,000 credits)";
													return addon.name;
												};

												const isPurchased = isAddonPurchased(addon.key);
												const restrictions = getAddonQuantityRestrictions(addon.key);
												const isViewLogsAndPurchased =
													addon.key === "view_logs_addon" && isPurchased;

												return (
													<TableRow
														key={addon.id}
														className={`${
															index !== eligibleAddons.length - 1
																? "border-b border-gray-200 dark:border-neutral-600"
																: ""
														} ${isViewLogsAndPurchased ? "bg-gray-50 dark:bg-neutral-750 opacity-75" : ""}`}
													>
														{/* Add-On Column */}
														<TableCell>
															{isViewLogsAndPurchased ? (
																<div className="flex items-center gap-3">
																	<div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center">
																		<svg
																			className="w-3 h-3 text-white"
																			fill="none"
																			stroke="currentColor"
																			viewBox="0 0 24 24"
																		>
																			<path
																				strokeLinecap="round"
																				strokeLinejoin="round"
																				strokeWidth="2"
																				d="M5 13l4 4L19 7"
																			></path>
																		</svg>
																	</div>
																	<span className="text-gray-700 dark:text-neutral-200 font-medium">
																		{getDisplayName()}
																	</span>
																	<span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-semibold rounded-full">
																		Already Purchased
																	</span>
																</div>
															) : (
																<>
																	<FormControlLabel
																		control={
																			<Checkbox
																				checked={
																					selectedAddons[addon.key]
																						?.selected || false
																				}
																				onChange={(e) =>
																					handleAddonChange(
																						addon.key,
																						"selected",
																						e.target.checked
																					)
																				}
																			/>
																		}
																		label={getDisplayName()}
																		className="whitespace-nowrap"
																	/>
																	{isPurchased && addon.key !== "view_logs_addon" && (
																		<span className="px-2 py-1 bg-brand-100 dark:bg-brand-900 text-brand-800 dark:text-brand-200 text-xs font-semibold rounded-full">
																			Add More
																		</span>
																	)}
																	{addon.key === "view_logs_addon" &&
																		!isPurchased && (
																			<span className="px-2 py-1 bg-brand-100 dark:bg-brand-900 text-brand-800 dark:text-brand-200 text-xs font-semibold rounded-full">
																				Max: {restrictions.maxQuantity}
																			</span>
																		)}
																</>
															)}
														</TableCell>

														{/* Quantity Column */}
														<TableCell className="!align-middle">
															{isViewLogsAndPurchased ? (
																<div className="w-16 px-3 py-2 bg-gray-100 dark:bg-neutral-600 text-gray-500 dark:text-neutral-400 rounded-md text-center font-medium">
																	-
																</div>
															) : (
																<input
																	type="number"
																	className="w-16 h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-center disabled:opacity-50"
																	value={selectedAddons[addon.key]?.quantity || 0}
																	min="0"
																	max={
																		addon.key === "view_logs_addon" && !isPurchased
																			? restrictions.maxQuantity
																			: 999
																	}
																	disabled={!selectedAddons[addon.key]?.selected}
																	onChange={(e) => {
																		const value = parseInt(e.target.value) || 0;
																		const maxValue =
																			addon.key === "view_logs_addon" &&
																			!isPurchased
																				? restrictions.maxQuantity
																				: 999;
																		const clampedValue = Math.min(value, maxValue);
																		handleAddonChange(
																			addon.key,
																			"quantity",
																			clampedValue
																		);
																	}}
																/>
															)}
														</TableCell>

														{/* Price Column */}
														<TableCell className="!align-middle">
															{isViewLogsAndPurchased ? (
																<span className="text-green-600 dark:text-green-400 font-semibold">
																	✓ Owned
																</span>
															) : (
																getPrice()
															)}
														</TableCell>
													</TableRow>
												);
											});
										})()}
									</TableBody>
								</Table>
							</TableContainer>
						) : (
							<div className="text-center py-8">
								<div className="text-gray-500 dark:text-neutral-400">
									No add-ons available at the moment.
								</div>
							</div>
						)}
					</div>
				)}
			</DialogContent>
			<DialogActions className="!p-6 !pt-4 !justify-center !bg-white dark:!bg-neutral-800 capitalize">
				{upgradeFlowStep === "addons" ? (
					<div className="flex gap-3">
						<button
							className="px-6 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-neutral-600 hover:bg-gray-200 dark:hover:bg-neutral-500 font-medium rounded-lg transition-colors"
							onClick={() => {
								setSelectedAddons({});
								handlePurchaseAddons();
							}}
						>
							Skip Add-ons
						</button>
						<button
							className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-2 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
							onClick={handlePurchaseAddons}
						>
							{isPurchasing
								? "Processing..."
								: `Continue with ${currentPlanChange?.changeType || "Plan Change"}`}
						</button>
					</div>
				) : (
					<button
						className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
						onClick={handlePurchaseAddons}
					>
						{isPurchasing ? "Processing..." : "Buy Now"}
					</button>
				)}
			</DialogActions>
		</Dialog>
	);
};

export default AddOnModal;
