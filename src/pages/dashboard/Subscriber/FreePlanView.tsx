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

	const DISCOUNT = 0.3;

	const getDiscountedPrice = (price: number) => {
		return price - price * DISCOUNT;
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
			<div className="wh-box">
				<div className="flex flex-col items-center justify-center space-y-3">
					<h3 className="text-gray-900 dark:text-white text-lg font-semibold">Choose Billing Frequency</h3>
					<div className="flex items-center bg-gray-100 dark:bg-neutral-700 rounded-lg p-1">
						{(["monthly", "annual"] as typeBillingCadence[]).map((cadence) => (
							<button
								key={cadence}
								onClick={() => setBillingCadence(cadence)}
								className={`px-6 py-3 text-sm font-medium rounded-md transition-all duration-200 ${
									billingCadence === cadence
										? "bg-white dark:bg-neutral-600 text-gray-900 dark:text-white shadow-sm scale-105"
										: "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
								}`}
							>
								{cadence === "monthly" ? "Monthly" : "Yearly"}
								{/* Active dot indicator */}
								{billingCadence === cadence && (
									<span className="ml-2 w-2 h-2 bg-blue-500 rounded-full inline-block"></span>
								)}
							</button>
						))}
					</div>
					{/* ✅ Discount Badge */}
					{billingCadence === "annual" && (
						<div className="mt-2">
							<div className="inline-flex items-center px-5 py-1.5 rounded-full bg-gradient-to-r from-[#EEF2FF] to-[#E0E7FF] text-[#4338CA] text-sm font-medium border border-[#C7D2FE]">
								Save 30% with annual billing!
							</div>
						</div>
					)}
				</div>
			</div>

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
						<div key={plan.key} className="wh-box">
							<h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">
								{plan.name}
							</h3>

							{plan.subtitle && (
								<p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{plan.subtitle}</p>
							)}

							<div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
								<div className="flex flex-col space-y-3 w-full">
									{/* Current selected pricing with animation */}
									<div className="flex flex-col transition-all duration-300 ease-in-out">
										<div className="flex items-baseline gap-2 mb-1">
											{plan.key === "free"
												? "Free"
												: (() => {
														const discountedPrice =
															pricing.cadence === "annual"
																? getDiscountedPrice(priceValue)
																: priceValue;

														return (
															<>
																{/* ORIGINAL PRICE (cut) */}
																{pricing.cadence === "annual" && (
																	<span className="text-gray-400 text-[18px] line-through">
																		{formatPrice(priceValue, currencySymbol)}
																	</span>
																)}

																{/* MAIN PRICE */}
																<span className="text-gray-900 dark:text-white text-[24px] md:text-[30px] lg:text-[36px] font-bold">
																	{formatPrice(discountedPrice, currencySymbol)}
																</span>

																{/* /year or /month */}
																<span className="text-gray-500 text-[20px] font-normal">
																	/{pricing.cadence === "annual" ? "year" : "month"}
																	{pricing.cadence === "quarterly" && (
																		<span className="ml-0.5">*</span>
																	)}
																</span>
															</>
														);
													})()}
										</div>
										{/* (
												<>
													<span className="text-gray-900 dark:text-white text-[24px] md:text-[30px] lg:text-[36px] font-bold">
														{formatPrice(priceValue, currencySymbol)}
														<span className="text-gray-500 text-[20px] font-normal">
															/{pricing.cadence === "annual" ? "year" : "month"}
															{pricing.cadence === "quarterly" && (
																<span className="ml-0.5">*</span>
															)}
														</span>
													</span>
												</>
											)}
										</div> */}
									</div>
								</div>
							</div>

							<div
								className={`flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200`}
							>
								{plan.publicFeatures?.map((feature, index) => (
									<div key={index} className={`flex items-start gap-3 p-2 w-full`}>
										<img
											src={`/images/icons/check-circle-dark.svg`}
											alt=""
											className="h-6 w-auto"
										/>
										<div className="inline-flex flex-wrap">{feature}</div>
									</div>
								))}
							</div>

							<div
								className={`flex items-center justify-between
									mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700`}
							>
								{pricing?.cadence === "quarterly" && (
									<p className="text-gray-600 dark:text-gray-300 text-[16px] leading-[20px] font-semibold italic">
										*Billed Quarterly
									</p>
								)}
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
	);
};

export default FreePlanView;
