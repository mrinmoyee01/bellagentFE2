import * as React from "react";

import { useGetCurrentSubscriptionQuery, useGetPlansCatalogQuery } from "@/store/api/subscriptionApi";

import {
	useCheckoutIntentMutation,
	useCheckoutResolveMutation,
	useFreeSubscriptionMutation,
	type typeBillingCadence,
	type PlanCatalogItem,
	type PlanPricing,
} from "@/store/api/subscriptionApi";
import { envConfig, getDashboardBillingSuccessUrl } from "@/configs/env";

const FreePlanView = () => {
	const {
		data: currentSubscription,
		// isLoading: isLoadingSubscription,
	} = useGetCurrentSubscriptionQuery();
	const {
		data: plansCatalog,
		// isLoading: isLoadingPlans,
		// error: plansError
	} = useGetPlansCatalogQuery();

	const [billingCadence, setBillingCadence] = React.useState<typeBillingCadence>("monthly");
	const [submittingPlanKey, setSubmittingPlanKey] = React.useState<string | null>(null);

	const [checkoutIntent] = useCheckoutIntentMutation();
	const [checkoutResolve] = useCheckoutResolveMutation();
	const [freeSubscription] = useFreeSubscriptionMutation();

	// Helper functions
	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const getSelectedPlan = React.useMemo(() => {
		if (!currentSubscription || !plansCatalog) return null;

		const currentPlanKey = currentSubscription.subscription?.planKey;
		if (!currentPlanKey) return null;

		return plansCatalog.find((plan) => plan.key === currentPlanKey) || null;
	}, [currentSubscription, plansCatalog]);

	const selectedPlanFeatures = React.useMemo<string[]>(() => {
		if (!getSelectedPlan) return [];
		return getSelectedPlan.publicFeatures ?? [];
	}, [getSelectedPlan]);

	const handleSubscribe = async (plan: PlanCatalogItem, pricing: PlanPricing) => {
		setSubmittingPlanKey(plan.key);
		try {
			const successUrl = getDashboardBillingSuccessUrl();

			const cancelUrl =
				`${envConfig.CURRENT_URL}/dashboard` +
				`?payment_status=failed&message=${encodeURIComponent("Payment failed. Please try again.")}`;

			const intentRes = await checkoutIntent({
				planKey: plan.key,
				cadence: pricing.cadence,
				successUrl,
				cancelUrl,
			}).unwrap();

			// FREE FLOW
			if (plan.key === "free") {
				await freeSubscription({ intentId: intentRes.intentId }).unwrap();
				return;
			}

			// PAID FLOW
			const resolveRes = await checkoutResolve({
				intentId: intentRes.intentId,
				successUrl,
				cancelUrl,
			}).unwrap();

			if (resolveRes?.stripeCheckoutSessionUrl) {
				window.location.href = resolveRes.stripeCheckoutSessionUrl;
			}
		} finally {
			setSubmittingPlanKey(null);
		}
	};

	const visiblePlans = React.useMemo(() => {
		const currentPlanKey = currentSubscription?.subscription?.planKey;

		return (plansCatalog || []).filter((p) => p.key !== "custom" && p.key !== currentPlanKey);
	}, [plansCatalog, currentSubscription]);

	const cadenceGroupMap = {
		monthly: ["monthly", "quarterly"],
		annual: ["annual"],
	};

	const resolvePricingForUI = (plan: PlanCatalogItem) => {
		const list = plan.pricing || [];

		return (
			list.find((p) => cadenceGroupMap[billingCadence === "annual" ? "annual" : "monthly"].includes(p.cadence)) ||
			list[0]
		);
	};

	const hasPricingForCadence = (
		plan: { pricing: { cadence: typeBillingCadence }[] },
		cadence: typeBillingCadence
	): boolean => {
		if (cadence !== "monthly" && cadence !== "annual") {
			return false;
		}

		return plan.pricing.some((p) => cadenceGroupMap[cadence].includes(p.cadence));
	};

	const parsePriceSafely = (value: string): number => {
		const num = Number(value);
		return Number.isFinite(num) ? num : 0;
	};

	const getCurrencySymbol = (currency: string): string => {
		if (!currency) return "$";

		return currency.toUpperCase() === "USD" ? "$" : currency;
	};

	const formatPrice = (value: number, currencySymbol: string = "$"): string => {
		return `${currencySymbol}${new Intl.NumberFormat("en-US", {
			minimumFractionDigits: 0,
			maximumFractionDigits: 2,
		}).format(value)}`;
	};

	return (
		<div className="plane-c">
			{/* Only show My Current Plan if subscription exists */}
			{currentSubscription?.subscription && (
				<div className="wh-box">
					<div className="flex items-center justify-between">
						<h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">
							My Current Plan
						</h3>

						{currentSubscription?.subscription?.status && (
							<span
								className={`inline-flex items-center text-sm font-semibold rounded-[10px] px-3 py-1 min-h-[34px] border ${
									currentSubscription?.subscription?.status === "active"
										? "text-green-600 border-green-600 bg-transparent"
										: currentSubscription?.subscription?.status === "trialing"
											? "text-blue-600 border-blue-600 bg-transparent"
											: currentSubscription?.subscription?.status === "past_due"
												? "text-orange-600 border-orange-600 bg-transparent"
												: currentSubscription?.subscription?.status === "canceled"
													? "text-red-600 border-red-600 bg-transparent"
													: "text-gray-600 border-gray-600 bg-transparent"
								}`}
							>
								{currentSubscription?.subscription?.status.charAt(0).toUpperCase() +
									currentSubscription?.subscription?.status.slice(1)}
							</span>
						)}
					</div>
					<div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
						<div className="inline-flex flex-wrap gap-3">
							<span className="inline-flex items-center text-md leading-[20px] font-semibold text-center bg-[#E5DDFF] dark:bg-[#433b5f] text-brand-600 dark:text-[var(--brand-400)] rounded-[10px] px-3 py-1 min-h-[34px]">
								{currentSubscription?.subscription?.planName}
							</span>
							<span className="inline-flex items-center text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-100 rounded-[10px] px-3 py-1 min-h-[34px]">
								Started on - {formatDate(currentSubscription?.subscription?.window.start)}
							</span>
						</div>
						<div className="inline-flex flex-wrap gap-3 ml-auto">
							<span className="inline-flex items-center text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-100 rounded-[10px] px-3 py-1 min-h-[34px]">
								{currentSubscription?.subscription?.status === "canceled"
									? "Expired"
									: `Expires On - ${formatDate(currentSubscription?.subscription?.window.end)}`}
							</span>
						</div>
					</div>

					<div className="flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200">
						{selectedPlanFeatures.map((item, index) => (
							<div
								key={index}
								className="flex items-start gap-3 p-2 w-full md:w-[60%] md:[&:nth-child(2n)]:w-[40%]"
							>
								<img
									src="/images/icons/check-circle-dark.svg"
									alt=""
									className="h-6 w-auto dark:filter dark:brightness-0 dark:invert"
								/>
								<div className="inline-flex flex-wrap">{item}</div>
							</div>
						))}
					</div>
				</div>
			)}

			{/* plan list */}
			<div className="w-full max-w-[1272px] px-4 py-6 mx-auto">
				<div className="flex flex-col items-center justify-center space-y-3">
					<h3 className="text-gray-900 dark:text-white text-lg font-semibold">Choose your plan</h3>
					<div className="mt-8 flex items-center px-3.25">
						<div className="bg-gray-50 dark:bg-gray-800 p-1.25 rounded-lg flex border border-[#E9EAEB] dark:border-gray-600">
							{(["monthly", "annual"] as typeBillingCadence[]).map((cadence) => (
								<button
									key={cadence}
									onClick={() => setBillingCadence(cadence)}
									className={`px-6 py-2 rounded-md text-[16px] font-medium min-h-11 transition-all
                                                ${
													billingCadence === cadence
														? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
														: "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white cursor-pointer"
												}`}
								>
									{cadence === "monthly" ? "Monthly" : "Yearly"}
								</button>
							))}
						</div>
					</div>

					<div className="flex flex-wrap -m-[15px] pt-8 justify-center">
						{visiblePlans
							.filter((plan) => hasPricingForCadence(plan, billingCadence))
							.map((plan) => {
								if (!hasPricingForCadence(plan, billingCadence)) return null;

								const pricing = resolvePricingForUI(plan);
								if (!pricing) return null;

								const currencySymbol = getCurrencySymbol(pricing.currency);
								const priceValue = parsePriceSafely(pricing.pricingText);
								const isLoading = submittingPlanKey === plan.key;

								return (
									<div key={plan.key} className="w-full p-[15px] md:max-w-1/2 lg:max-w-1/3">
										<div className="rounded-[16px] p-6 border border-gray-200 dark:border-gray-600 flex flex-col">
											<h5 className="text-lg font-semibold">{plan.name}</h5>

											<h2 className="text-3xl mt-2">
												{plan.key === "free" ? (
													"Free"
												) : (
													<>
														{formatPrice(priceValue, currencySymbol)}
														<span className="text-[20px] text-gray-500">
															/{pricing.cadence === "annual" ? "year" : "month"}
															{pricing.cadence === "quarterly" && (
																<span className="ml-0.5">*</span>
															)}
														</span>
													</>
												)}
											</h2>

											<h5 className="text-lg font-semibold flex items-center gap-2">
												{plan.name}

												{plan.key === "pro" && (
													<span className="bg-brand-600 text-white px-2 py-1 rounded text-xs ml-auto">
														Most Popular
													</span>
												)}
											</h5>

											<div className="mt-4 space-y-2">
												{(plan.publicFeatures ?? []).map((f, i) => (
													<p key={i} className="text-sm text-gray-600">
														✔ {f}
													</p>
												))}
											</div>

											<button
												onClick={() => handleSubscribe(plan, pricing)}
												disabled={isLoading}
												className="site-btn mt-6"
											>
												{isLoading ? "Processing..." : "Get Started"}
											</button>
										</div>
									</div>
								);
							})}
					</div>
				</div>
			</div>
		</div>
	);
};

export default FreePlanView;
