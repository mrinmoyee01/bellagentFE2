import * as React from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

import {
	useGetPlansCatalogQuery,
	useCheckoutIntentMutation,
	useCheckoutResolveMutation,
} from "@/store/api/subscriptionApi";
import { getDashboardBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import TemplateSelectorModal from "@/components/TemplateSelectorModal";

const CustomCheckout = () => {
	const { data: plansCatalog } = useGetPlansCatalogQuery();

	const [checkoutIntent, { isLoading: isCreatingIntent }] = useCheckoutIntentMutation();
	const [checkoutResolve, { isLoading: isResolvingCheckout }] = useCheckoutResolveMutation();

	const [showTemplateModal, setShowTemplateModal] = React.useState(false);
	const [selectedTemplateIds, setSelectedTemplateIds] = React.useState<string[]>([]);

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [billingCadence, _setBillingCadence] = React.useState<"monthly" | "annual">("monthly");

	// Default Starter only for monthly
	const [selectedPlanKey, setSelectedPlanKey] = React.useState<string>("starter");
	// const [selectedPlanKey, setSelectedPlanKey] = React.useState<string>("");

	// When switching billing cadence: remove selected plan
	// const handleCadenceChange = (cadence: "monthly" | "annual") => {
	// 	setBillingCadence(cadence);

	// 	if (cadence === "annual") {
	// 		setSelectedPlanKey("");
	// 	}

	// 	if (cadence === "monthly") {
	// 		setSelectedPlanKey("starter");
	// 	}
	// };

	// Checkout handler
	const handleSubscribe = async () => {
		if (!selectedPlanKey) return; // safety

		// Starter requires template selection
		if (selectedPlanKey === "starter" && selectedTemplateIds.length === 0) {
			setShowTemplateModal(true);
			return;
		}

		try {
			const successUrl = getDashboardBillingSuccessUrl();
			const cancelUrl = getDashboardBillingCancelUrl();

			const intentPayload = {
				planKey: selectedPlanKey,
				cadence: billingCadence,
				successUrl,
				cancelUrl,

				// ⬅️ Add templates only if provided
				...(selectedTemplateIds.length > 0 && {
					preselectedTemplateIds: selectedTemplateIds,
				}),
			};

			const intentRes = await checkoutIntent(intentPayload).unwrap();
			const resolveRes = await checkoutResolve({
				intentId: intentRes.intentId,
				successUrl,
				cancelUrl,
			}).unwrap();

			if (resolveRes?.stripeCheckoutSessionUrl) {
				window.location.href = resolveRes.stripeCheckoutSessionUrl;
			}
		} catch {
			toast.error("Checkout failed. Try again.");
		}
	};

	{
		/* Dynamic plan icon */
	}
	const getPlanIcon = (key: string) => {
		switch (key) {
			case "starter":
				return "/images/icons/layer-single.svg";
			case "pro":
				return "/images/icons/layers-two.svg";
			case "business":
				return "/images/icons/layers-three.svg";
			default:
				return "/images/icons/layer-single.svg";
		}
	};

	return (
		<>
			<header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between bg-[var(--background)] px-4 border-b-1 border-b-gray-200 dark:border-b-gray-700">
				<Link className="inline-flex items-center space-x-2" to="/">
					<img src="/images/bellagent-logo.svg" alt="" className="h-7.5 dark:hidden" />
					<img src="/images/bellagent-white-logo.svg" alt="" className="h-7.5 hidden dark:block" />
				</Link>
				<div className="inline-flex ml-auto pl-4">
					<ThemeSwitcher2 />
				</div>
			</header>
			<div className="w-full max-w-[612px] px-4 py-12 mx-auto">
				<h2 className="text-[24px] leading-[32px] font-semibold text-gray-900 dark:text-white">Plan Summary</h2>
				<div className="mt-7">
					<h3 className="text-[18px] leading-[28px] font-semibold text-gray-900 dark:text-white">
						Choose your plan
					</h3>
					{/* <div className="inline-flex items-center bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-[8px] text-gray-500 dark:text-gray-300 text-sm leading-[20px] font-semibold mt-3">
						<button
							onClick={() => handleCadenceChange("monthly")}
							className={`border rounded-[8px] min-h-9 px-4 py-1.5 -my-0.25 -ml-0.25 sm:min-w-[154px] transition-all duration-300 ${
								billingCadence === "monthly"
									? "text-gray-700 dark:text-white border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700 cursor-default"
									: "cursor-pointer border-transparent"
							}`}
						>
							Monthly
						</button>

						<button
							onClick={() => handleCadenceChange("annual")}
							className={`border rounded-[8px] min-h-9 px-4 py-1.5 -my-0.25 -ml-0.25 sm:min-w-[154px] transition-all duration-300 ${
								billingCadence === "annual"
									? "text-gray-700 dark:text-white border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700 cursor-default"
									: "cursor-pointer border-transparent"
							}`}
						>
							Yearly <span className="text-brand-500">(Save XX%)</span>
						</button>
					</div> */}
				</div>

				{/* Plans */}
				<div className="space-y-4 mt-4">
					{plansCatalog
						?.filter((p) => p.key !== "custom")
						?.filter((p) => {
							if (billingCadence === "annual") {
								return p.key !== "starter";
							}
							return true;
						})
						?.map((plan) => {
							const pricing = plan.pricing.find((p) => p.cadence === billingCadence);

							return (
								<div
									key={plan.key}
									className={`flex flex-wrap items-start  rounded-[12px] p-4 transition-all duration-300 relative before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-[12px] before:border before:transition-all before:duration-300  ${
										selectedPlanKey === plan.key
											? "before:border-2 before:border-[var(--brand-600)] cursor-default"
											: "before:border-gray-200 dark:before:border-gray-600 cursor-pointer"
									}`}
									// onClick={() => setSelectedPlanKey(plan.key)}
									onClick={() => {
										setSelectedPlanKey(plan.key);

										if (plan.key === "starter") {
											setShowTemplateModal(true);
										}
									}}
								>
									<span className="inline-flex justify-center items-center w-10 h-10 border border-gray-300 dark:border-gray-500 rounded-[8px]">
										<img
											src={getPlanIcon(plan.key)}
											alt=""
											className="h-5 w-auto max-w-5 dark:filter dark:brightness-0 dark:invert"
										/>
									</span>
									<div className="flex flex-col flex-1 max-w-[calc(100%-60px)] px-4 text-[16px] leading-[24px] text-gray-600 dark:text-gray-200">
										<span>
											<span className="font-semibold text-gray-700 dark:text-white">
												{plan.name}
											</span>{" "}
											{pricing?.pricingText}
										</span>
										<p className="mt-1">{plan.subtitle}</p>
									</div>

									{/* Round radio */}
									<div
										className={`w-5 h-5 rounded-[6px] border overflow-hidden transition-all duration-200 ${
											selectedPlanKey === plan.key
												? "border-brand-600 bg-brand-600"
												: "border-gray-400 dark:border-gray-500"
										}`}
									>
										{selectedPlanKey === plan.key && (
											<img
												src="/images/icons/tick-color-icon.svg"
												className="w-7 h-auto filter brightness-0 invert"
											/>
										)}
									</div>

									<p className="font-semibold text-gray-900"></p>
									<p className="text-gray-600 text-sm mt-1"></p>

									<div className="mt-2 text-brand-600 font-bold text-lg"></div>
								</div>
							);
						})}
				</div>

				{/* ===== Selected Plan Features ===== */}
				{selectedPlanKey && (
					<>
						<h3 className="text-[18px] leading-[28px] font-semibold text-gray-900 dark:text-white mt-4">
							Your Selected Plan Includes
						</h3>
						<div className="mt-4 text-[16px] leading-[24px] text-gray-600 dark:text-gray-200">
							{plansCatalog
								?.find((p) => p.key === selectedPlanKey)
								?.publicFeatures?.map((feature: string, idx: number) => (
									<div key={idx} className="flex items-start gap-3 mb-3.5">
										<img src="/images/icons/check-icon-green.svg" className="h-autu w-6" alt="" />
										<p>{feature}</p>
									</div>
								))}
						</div>
					</>
				)}

				<div className="mt-10">
					{/* Subscribe Button */}
					<button
						disabled={!selectedPlanKey || isCreatingIntent || isResolvingCheckout}
						onClick={handleSubscribe}
						className={`site-btn md w-full ${
							!selectedPlanKey ? "!bg-gray-400 dark:!bg-gray-800 cursor-not-allowed" : ""
						}`}
					>
						{isCreatingIntent || isResolvingCheckout ? "Processing..." : "Subscribe Now"}
					</button>
				</div>

				{showTemplateModal && (
					<TemplateSelectorModal
						isOpen={showTemplateModal}
						onClose={() => {
							setShowTemplateModal(false);
							setSelectedTemplateIds([]);
						}}
						// selectedPlan={{ key: selectedPlanKey, name: "Starter" } as any}
						selectedTemplateIds={selectedTemplateIds}
						onTemplateSelect={setSelectedTemplateIds}
						onProceed={() => {
							setShowTemplateModal(false);
							handleSubscribe();
						}}
						isProcessing={isCreatingIntent || isResolvingCheckout}
					/>
				)}
			</div>
		</>
	);
};

export default CustomCheckout;
