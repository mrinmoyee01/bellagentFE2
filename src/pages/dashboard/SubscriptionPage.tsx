import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";

import {
	useGetCreditsQuery,
	useGetCurrentSubscriptionQuery,
	useGetPlansCatalogQuery,
} from "@/store/api/subscriptionApi";

const SubscriptionPage: React.FC = () => {
	const navigate = useNavigate();
	const [billingCadence, setBillingCadence] = useState<"monthly" | "annual">("monthly");

	const { data: credits, isLoading: isLoadingCredits } = useGetCreditsQuery();
	const { data: currentSubscription, isLoading: isLoadingSubscription } = useGetCurrentSubscriptionQuery();
	const { data: plansCatalog, isLoading: isLoadingPlans } = useGetPlansCatalogQuery();

	// ---------------------------
	// Hooks must be called unconditionally here
	// ---------------------------
	const getCurrentPlan = useCallback(() => {
		if (!currentSubscription?.subscription || !plansCatalog) return null;
		return plansCatalog.find((plan) => plan.key === currentSubscription.subscription.planKey);
	}, [currentSubscription?.subscription, plansCatalog]);

	const getPlanChangeType = useCallback(
		(currentPlan: any, targetPlan: any): "upgrade" | "downgrade" | "same" | "reactivate" => {
			if (!currentPlan || !targetPlan) return "same";

			if (currentSubscription?.subscription?.status === "canceled" && currentPlan.key === targetPlan.key) {
				return "reactivate";
			}

			const currentSortOrder = currentPlan.sortOrder || 0;
			const targetSortOrder = targetPlan.sortOrder || 0;

			if (targetSortOrder > currentSortOrder) return "upgrade";
			if (targetSortOrder < currentSortOrder) return "downgrade";
			return "same";
		},
		[currentSubscription?.subscription?.status]
	);

	const currentPlan = getCurrentPlan();

	const isLoading = isLoadingSubscription || isLoadingPlans || isLoadingCredits;

	// Loading state
	if (isLoading) {
		return (
			<div className="flex justify-center items-center h-64">
				<CircularProgress />
				<div className="ml-4 text-sm text-gray-600 dark:text-gray-300">Loading subscription data...</div>
			</div>
		);
	}

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const FeatureItem = ({ text }: { text: string }) => (
		<div className="flex items-start gap-2 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2">
			<img src="/images/icons/check-icon-green.svg" alt="" className="h-5 w-5" />
			<span className="text-sm text-gray-700 dark:text-gray-200">{text}</span>
		</div>
	);

	return (
		<div className="py-8">
			{/* ─── Current Plan ───────────────────────────── */}
			{currentSubscription?.subscription && (
				<div className="mb-12 text-center">
					<h2 className="text-2xl font-semibold mb-6">My Current Plan</h2>

					<div className="wh-box max-w-2xl mx-auto text-left">
						<div className="p-6 md:p-8 flex flex-col space-y-6">
							<div>
								<h3 className="text-xl font-semibold text-center mb-2">
									{currentSubscription.subscription.planName}
								</h3>
								<p className="text-center text-gray-500 dark:text-gray-400 text-sm">
									Active subscription details
								</p>
							</div>

							<div className="flex justify-between border-y border-gray-200 dark:border-gray-700 py-3">
								<span className="text-sm text-gray-700 dark:text-gray-300">
									Started on {formatDate(currentSubscription.subscription.window.start)}
								</span>
								<span className="text-sm text-gray-700 dark:text-gray-300">
									Expires on {formatDate(currentSubscription.subscription.window.end)}
								</span>
							</div>

							{/* Current Plan Features */}
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
								<FeatureItem
									text={`${currentSubscription.subscription.limits.agentLimit || 0} Premium AI Agent${
										currentSubscription.subscription.limits.agentLimit > 1 ? "s" : ""
									}`}
								/>
								<FeatureItem text="Access Integrations" />
								<FeatureItem
									text={`${
										currentSubscription.subscription.limits.creditsLimit?.toLocaleString() ||
										credits?.limit?.toLocaleString() ||
										"0"
									} Credits (Tasks ran)`}
								/>
								<FeatureItem text="Basic Support" />
								<FeatureItem
									text={`${currentSubscription.subscription.limits.templateLimit || "Unlimited"} Knowledge Templates`}
								/>
								{currentSubscription.subscription.features?.map((f: string, idx: number) => (
									<FeatureItem key={idx} text={f} />
								))}
							</div>

							<div className="pt-2 text-center">
								<button
									disabled
									className="inline-flex items-center justify-center gap-1.5 py-2 px-4 min-h-11
                  bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-semibold rounded-md
                  cursor-not-allowed"
								>
									Current Plan
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* ─── Billing Toggle ───────────────────────────── */}
			<div className="flex justify-center mb-8">
				<div className="inline-flex rounded-md border border-gray-300 dark:border-gray-600">
					<button
						onClick={() => setBillingCadence("monthly")}
						className={`px-4 py-2 text-sm font-medium rounded-l-md transition ${
							billingCadence === "monthly"
								? "bg-brand-600 text-white"
								: "bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
						}`}
					>
						Monthly
					</button>
					<button
						onClick={() => setBillingCadence("annual")}
						className={`px-4 py-2 text-sm font-medium rounded-r-md transition ${
							billingCadence === "annual"
								? "bg-brand-600 text-white"
								: "bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
						}`}
					>
						Yearly
					</button>
				</div>
			</div>

			{/* ─── Available Plans ───────────────────────────── */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{plansCatalog
					?.filter((plan: any) => plan.key !== currentSubscription?.subscription?.planKey)
					?.filter((plan: any) => {
						if (plan.key === "custom") return true;
						return plan.pricing.some((p: any) => p.cadence === billingCadence);
					})
					?.map((plan: any) => {
						const isCustom = plan.key === "custom";
						const selectedPricing =
							plan.pricing.find((p: any) => p.cadence === billingCadence) || plan.pricing[0];
						const changeType = getPlanChangeType(currentPlan, plan);

						const buttonText = isCustom
							? "Speak with Sales"
							: !currentPlan
								? plan.trialFirstForFirstTime
									? "Start Trial"
									: "Buy Plan"
								: changeType === "upgrade"
									? "Upgrade"
									: changeType === "downgrade"
										? "Downgrade"
										: changeType === "reactivate"
											? "Reactivate"
											: "Select Plan";

						return (
							<div
								key={plan.key}
								className={`wh-box flex flex-col p-4 ${
									isCustom ? "border-2 border-dashed border-gray-400" : ""
								}`}
							>
								<h3 className="text-gray-900 dark:text-white text-[18px] font-semibold">{plan.name}</h3>
								{plan.subtitle && (
									<p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{plan.subtitle}</p>
								)}

								{/* Pricing */}
								<div className="mt-3 pb-3 border-b border-gray-200 dark:border-gray-700 mb-3">
									<span className="text-gray-900 dark:text-white text-[28px] font-bold">
										{isCustom ? "Contact Sales" : selectedPricing?.pricingText || "N/A"}
									</span>
								</div>

								{/* Features */}
								<div className="flex flex-wrap py-1 -m-2 text-md text-gray-600 dark:text-gray-200 flex-grow">
									{plan.publicFeatures && plan.publicFeatures.length > 0 ? (
										plan.publicFeatures.map((f: string, idx: number) => (
											<div key={idx} className="flex items-start gap-3 p-2 w-full md:w-1/2">
												<img
													src="/images/icons/check-icon-green.svg"
													alt=""
													className="h-5 w-auto"
												/>
												<div>{f}</div>
											</div>
										))
									) : isCustom ? (
										<>
											<div className="flex items-start gap-3 p-2 w-full">
												<img
													src="/images/icons/check-icon-green.svg"
													alt=""
													className="h-6 w-auto"
												/>
												<div>
													Personalized setup of intelligent agents tailored to your workflows
												</div>
											</div>
											<div className="flex items-start gap-3 p-2 w-full">
												<img
													src="/images/icons/check-icon-green.svg"
													alt=""
													className="h-6 w-auto"
												/>
												<div>One-on-one support from a dedicated customer success expert</div>
											</div>
											<div className="flex items-start gap-3 p-2 w-full">
												<img
													src="/images/icons/check-icon-green.svg"
													alt=""
													className="h-6 w-auto"
												/>
												<div>
													Assurance your workflows will meet expectations or we'll make it
													right
												</div>
											</div>
											<div className="flex items-start gap-3 p-2 w-full">
												<img
													src="/images/icons/check-icon-green.svg"
													alt=""
													className="h-6 w-auto"
												/>
												<div>Real-time assistance and hands-on onboarding</div>
											</div>
										</>
									) : (
										<div className="flex items-start gap-3 p-2 w-full">
											<img
												src="/images/icons/check-icon-green.svg"
												alt=""
												className="h-5 w-auto"
											/>
											<div>Contact us for feature details</div>
										</div>
									)}
								</div>

								{/* Button */}
								<div
									className={`flex ${isCustom ? "" : "justify-end"} mt-3 pt-3 border-t border-gray-200 dark:border-gray-700`}
								>
									<button
										className={`py-2 px-3 min-h-11 cursor-pointer ${
											isCustom
												? "w-full text-gray-700 border border-gray-400"
												: "bg-brand-600 text-white"
										} font-semibold rounded-[8px]`}
										onClick={() => {
											navigate("/dashboard/subscription-plans");
										}}
									>
										{buttonText}
									</button>
								</div>
							</div>
						);
					})}
			</div>
		</div>
	);
};

export default SubscriptionPage;
