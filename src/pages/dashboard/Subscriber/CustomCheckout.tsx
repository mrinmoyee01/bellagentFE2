import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

import {
	useGetPlansCatalogQuery,
	useCheckoutIntentMutation,
	useCheckoutResolveMutation,
	type typeBillingCadence,
	type PlanCatalogItem,
	type PlanPricing,
	useFreeSubscriptionMutation,
} from "@/store/api/subscriptionApi";
import { getDashboardBillingSuccessUrl, envConfig } from "@/configs/env";
import { performLogout } from "@/store/authHelpers";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";

const CustomCheckout = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const toastShownRef = useRef(false);

	const { data: plansCatalog, isLoading: isPlansLoading } = useGetPlansCatalogQuery();
	const [freeSubscription] = useFreeSubscriptionMutation();

	const [checkoutIntent] = useCheckoutIntentMutation();
	const [checkoutResolve] = useCheckoutResolveMutation();

	const [billingCadence, setBillingCadence] = useState<typeBillingCadence>("monthly");
	const [submittingPlanKey, setSubmittingPlanKey] = useState<string | null>(null);

	// const isTrialLoading = submittingPlanKey === "starter";

	// Handle Payment Failure Toast
	useEffect(() => {
		const status = searchParams.get("payment_status");
		const msg = searchParams.get("message");

		if (status === "failed" && msg && !toastShownRef.current) {
			toast.error(msg);
			toastShownRef.current = true;
		}
	}, [searchParams]);

	// Checkout handler
	const handleSubscribe = async (plan: PlanCatalogItem, pricing: PlanPricing) => {
		setSubmittingPlanKey(plan.key);
		try {
			const successUrl = getDashboardBillingSuccessUrl();
			// const cancelUrl = getDashboardBillingCancelUrl();
			const cancelUrl =
				`${envConfig.CURRENT_URL}/dashboard` +
				`?payment_status=failed&message=${encodeURIComponent("Payment failed. Please try again.")}`;

			const intentPayload = {
				planKey: plan.key,
				cadence: pricing.cadence,
				successUrl,
				cancelUrl,
			};

			//  STEP 1: create intent
			const intentRes = await checkoutIntent(intentPayload).unwrap();

			// STEP 2: FREE PLAN FLOW
			if (plan.key === "free") {
				await freeSubscription({ intentId: intentRes.intentId }).unwrap();

				// redirect directly (no stripe)
				navigate("/dashboard");
				return;
			}

			//  STEP 3: PAID FLOW (existing)
			const resolveRes = await checkoutResolve({
				intentId: intentRes.intentId,
				successUrl,
				cancelUrl,
			}).unwrap();

			if (resolveRes?.stripeCheckoutSessionUrl) {
				window.location.href = resolveRes.stripeCheckoutSessionUrl;
			}
		} catch {
			// toast.error("Checkout failed. Try again.");
			console.error("Checkout failed. Try again.");
		} finally {
			setSubmittingPlanKey(null);
		}
	};

	// pick plan default pricing (pricing.isDefault) else first pricing
	const getDefaultPricing = useCallback((plan: PlanCatalogItem): PlanPricing | null => {
		const list = plan.pricing;

		return list.find((p) => p.isDefault) ?? list[0] ?? null;
	}, []);

	const visiblePlans = useMemo(() => {
		const list = Array.isArray(plansCatalog) ? plansCatalog : [];
		return list.filter((p) => p?.key !== "custom");
	}, [plansCatalog]);

	const handleLogout = async () => {
		await performLogout(dispatch, navigate);
	};

	const cadenceGroupMap: Record<"monthly" | "annual", typeBillingCadence[]> = {
		monthly: ["monthly", "quarterly"],
		annual: ["annual"],
	};

	const resolvePricingForUI = (plan: PlanCatalogItem) => {
		const defaultPricing = getDefaultPricing(plan);

		return (
			plan.pricing.find((p) =>
				cadenceGroupMap[billingCadence === "annual" ? "annual" : "monthly"].includes(p.cadence)
			) ?? defaultPricing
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
		<>
			<header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between bg-[var(--background)] px-4 border-b-1 border-b-gray-200 dark:border-b-gray-700">
				<Link className="inline-flex items-center space-x-2" to="/">
					<img src="/images/bellagent-logo.svg" alt="" className="h-7.5 dark:hidden" />
					<img src="/images/bellagent-white-logo.svg" alt="" className="h-7.5 hidden dark:block" />
				</Link>
				<div className="inline-flex ml-auto pl-4 items-center gap-4">
					<button
						onClick={handleLogout}
						className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors cursor-pointer"
					>
						Logout
					</button>
					<ThemeSwitcher2 />
				</div>
			</header>

			<div className="w-full max-w-[1272px] px-4 pt-6 pb-[60px] md:pb-46 mx-auto">
				<h2 className="text-[36px] sm:text-[42px] md:text-[48px] lg:text-[57px] leading-[44px] sm:leading-[50px] md:leading-[56px] lg:leading-[64px] font-semibold text-gray-900 dark:text-white text-center">
					Choose your plan
				</h2>

				<div className="mt-8 flex items-center justify-center">
					<div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg flex">
						{(["monthly", "annual"] as typeBillingCadence[]).map((cadence) => (
							<button
								key={cadence}
								onClick={() => setBillingCadence(cadence)}
								className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-200 outline-0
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
				{/* Discount badge */}
				{billingCadence === "annual" && (
					<div className="mt-8 flex items-center justify-center px-3.25">
						<div className="inline-flex items-center px-5 py-1.5 rounded-full bg-gradient-to-r from-[#EEF2FF] to-[#E0E7FF] text-[#4338CA] text-sm font-medium border border-[#C7D2FE]">
							Save 30% with annual billing!
						</div>
					</div>
				)}

				<div className="flex flex-wrap -m-[15px] pt-[80px] justify-center">
					{isPlansLoading &&
						Array.from({ length: 3 }).map((_, idx) => (
							<div key={idx} className="w-full p-[15px] md:max-w-1/2 lg:max-w-1/3">
								<div className="h-[520px] rounded-[16px] bg-gray-200 dark:bg-gray-800 animate-pulse" />
							</div>
						))}

					{!isPlansLoading &&
						visiblePlans
							.filter((plan) => hasPricingForCadence(plan, billingCadence))
							.map((plan: PlanCatalogItem) => {
								const pricing = resolvePricingForUI(plan);
								if (!pricing) return null;

								const currencySymbol = getCurrencySymbol(pricing.currency);
								const priceValue = parsePriceSafely(pricing.pricingText);
								const isThisPlanLoading = submittingPlanKey === plan.key;

								return (
									<div
										key={plan.key}
										// className={`w-full p-[15px] md:max-w-1/2 ${
										// 	billingCadence === "annual" ? "" : "lg:max-w-1/3"
										// }`}
										className={`w-full p-[15px]
										${plan.key === "business" && billingCadence === "monthly" ? "md:max-w-[50%]" : " md:max-w-[50%] lg:max-w-[33.33%]"}`}
									>
										{/* PLAN CARD */}
										<div className="h-full shadow-[0px_2px_2px_-1px_rgba(10,13,18,0.04),0px_4px_6px_-2px_rgba(10,13,18,0.03),0px_12px_16px_-4px_rgba(10,13,18,0.08)] rounded-[16px] border border-solid p-8 flex flex-col relative bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-400">
											<h5 className="flex gap-2 text-gray-900 dark:text-[#FCFCFD] font-semibold text-xl leading-[30px]">
												{plan.name}{" "}
												{plan.key === "pro" && (
													<span className="inline-flex items-center bg-[var(--brand-600)] rounded-[10px] px-4 py-1 min-h-[34px] text-white text-[16px] sm:text-[18px] md:text-[20px] leading-[22px] sm:leading-[24px] md:leading-[26px] font-medium ml-auto">
														Most Popular
													</span>
												)}
											</h5>

											<div className="mt-2 flex items-baseline">
												<h2 className="font-normal text-4xl leading-[44px] tracking-[-2%] text-gray-900 dark:text-[#FCFCFD]">
													{plan.key === "free" ? (
														<>
															14 Days{" "}
															<span className="ml-1 text-[24px] font-normal text-gray-500">
																Trial
															</span>
														</>
													) : (
														(() => {
															const discountedPrice =
																billingCadence === "annual"
																	? getDiscountedPrice(priceValue)
																	: priceValue;

															return (
																<div className="flex items-baseline gap-2">
																	{/* ORIGINAL PRICE */}
																	{billingCadence === "annual" && (
																		<span className="text-lg text-gray-400 line-through">
																			{formatPrice(priceValue, currencySymbol)}
																		</span>
																	)}

																	{/* DISCOUNTED PRICE */}
																	<span className="text-4xl font-semibold">
																		{formatPrice(discountedPrice, currencySymbol)}
																	</span>

																	{/* /year or /month */}
																	<span className="text-[24px] text-gray-500">
																		/
																		{billingCadence === "annual" ? "year" : "month"}
																		{pricing.cadence === "quarterly" && (
																			<span>*</span>
																		)}
																	</span>
																</div>
															);
														})()
													)}
												</h2>
											</div>

											{plan.key !== "starter" && plan.key !== "free" && (
												<div className="mt-4">
													<div className="inline-flex items-center gap-1.5 text-brand-700 text-[12px] leading-[18px] font-semibold p-0.75 pr-3 bg-brand-50 border border-[var(--brand-200)] rounded-full">
														<span className="inline-flex items-center bg-white min-h-5.5 py-0.25 px-2.5 border border-[var(--brand-200)] rounded-full">
															Just for you
														</span>{" "}
														30% discount for annual signup
													</div>
												</div>
											)}

											{/* FEATURES */}
											<div className="flex flex-col mt-6 gap-y-4 pb-8">
												{(plan.publicFeatures ?? []).map((feature, idx) => (
													<div key={idx} className="flex gap-x-2">
														<div className="w-6 h-6 min-w-6 rounded-full bg-success-100 flex items-center justify-center">
															<svg
																xmlns="http://www.w3.org/2000/svg"
																width={13}
																height={11}
																viewBox="0 0 13 11"
																fill="none"
															>
																<path
																	fillRule="evenodd"
																	clipRule="evenodd"
																	d="M11.0964 0.390037L3.93641 7.30004L2.03641 5.27004C1.68641 4.94004 1.13641 4.92004 0.736412 5.20004C0.346412 5.49004 0.236412 6.00004 0.476412 6.41004L2.72641 10.07C2.94641 10.41 3.32641 10.62 3.75641 10.62C4.16641 10.62 4.55641 10.41 4.77641 10.07C5.13641 9.60004 12.0064 1.41004 12.0064 1.41004C12.9064 0.490037 11.8164 -0.319963 11.0964 0.380037V0.390037Z"
																	fill="#17B26A"
																/>
															</svg>
														</div>
														<p className="text-gray-600 dark:text-white">{feature}</p>
													</div>
												))}
											</div>

											{/* CTA */}
											<div className="mt-auto">
												<button
													onClick={() => {
														handleSubscribe(plan, pricing);
													}}
													disabled={isThisPlanLoading}
													className={`site-btn w-full md2 ${
														isThisPlanLoading ? "opacity-60 cursor-not-allowed" : ""
													}`}
												>
													{isThisPlanLoading
														? "Processing..."
														: plan.key === "free"
															? "Select Free Trial"
															: "Get Started"}
												</button>
											</div>
										</div>
									</div>
								);
							})}

					{/* ITEM-4 */}
					<div
						className={`w-full p-[15px] ${
							billingCadence === "monthly"
								? "md:max-w-[70%] lg:max-w-[50%]"
								: "md:max-w-[70%] lg:max-w-[60%]"
						}`}
					>
						<div className="h-full shadow-[0px_2px_2px_-1px_rgba(10,13,18,0.04),0px_4px_6px_-2px_rgba(10,13,18,0.03),0px_12px_16px_-4px_rgba(10,13,18,0.08)] rounded-[16px] border border-solid p-8 flex flex-col relative bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-400">
							<div className="text-center">
								<h5 className="text-gray-900 font-semibold text-xl leading-[30px] dark:text-white">
									Custom Plan
								</h5>
								<h4 className="font-normal text-base leading-6 text-gray-600 dark:text-gray-300 mt-1">
									Flexible Pricing Options
								</h4>
							</div>
							<div className="flex flex-col mt-6 gap-y-4 pb-8">
								<div className="flex gap-x-2">
									<div className="w-6 h-6 min-w-6 rounded-full bg-success-100 flex items-center justify-center">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											width={13}
											height={11}
											viewBox="0 0 13 11"
											fill="none"
										>
											<path
												fillRule="evenodd"
												clipRule="evenodd"
												d="M11.0964 0.390037L3.93641 7.30004L2.03641 5.27004C1.68641 4.94004 1.13641 4.92004 0.736412 5.20004C0.346412 5.49004 0.236412 6.00004 0.476412 6.41004L2.72641 10.07C2.94641 10.41 3.32641 10.62 3.75641 10.62C4.16641 10.62 4.55641 10.41 4.77641 10.07C5.13641 9.60004 12.0064 1.41004 12.0064 1.41004C12.9064 0.490037 11.8164 -0.319963 11.0964 0.380037V0.390037Z"
												fill="#17B26A"
											/>
										</svg>
									</div>
									<div className="font-normal text-base leading-6 text-gray-600 dark:text-white">
										Unlimited agent capacity
									</div>
								</div>

								<div className="flex gap-x-2">
									<div className="w-6 h-6 rounded-full flex-[0_0_auto] bg-success-100 flex items-center justify-center">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											width={13}
											height={11}
											viewBox="0 0 13 11"
											fill="none"
										>
											<path
												fillRule="evenodd"
												clipRule="evenodd"
												d="M11.0964 0.390037L3.93641 7.30004L2.03641 5.27004C1.68641 4.94004 1.13641 4.92004 0.736412 5.20004C0.346412 5.49004 0.236412 6.00004 0.476412 6.41004L2.72641 10.07C2.94641 10.41 3.32641 10.62 3.75641 10.62C4.16641 10.62 4.55641 10.41 4.77641 10.07C5.13641 9.60004 12.0064 1.41004 12.0064 1.41004C12.9064 0.490037 11.8164 -0.319963 11.0964 0.380037V0.390037Z"
												fill="#17B26A"
											/>
										</svg>
									</div>
									<div className="font-normal text-base leading-6 text-gray-600 dark:text-white">
										Personalized setup of intelligent agents tailored to your workflows
									</div>
								</div>

								<div className="flex gap-x-2">
									<div className="w-6 h-6 rounded-full flex-[0_0_auto] bg-success-100 flex items-center justify-center">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											width={13}
											height={11}
											viewBox="0 0 13 11"
											fill="none"
										>
											<path
												fillRule="evenodd"
												clipRule="evenodd"
												d="M11.0964 0.390037L3.93641 7.30004L2.03641 5.27004C1.68641 4.94004 1.13641 4.92004 0.736412 5.20004C0.346412 5.49004 0.236412 6.00004 0.476412 6.41004L2.72641 10.07C2.94641 10.41 3.32641 10.62 3.75641 10.62C4.16641 10.62 4.55641 10.41 4.77641 10.07C5.13641 9.60004 12.0064 1.41004 12.0064 1.41004C12.9064 0.490037 11.8164 -0.319963 11.0964 0.380037V0.390037Z"
												fill="#17B26A"
											/>
										</svg>
									</div>
									<div className="font-normal text-base leading-6 text-gray-600 dark:text-white">
										One-on-one support from a dedicated customer success expert
									</div>
								</div>

								<div className="flex gap-x-2">
									<div className="w-6 h-6 rounded-full flex-[0_0_auto] bg-success-100 flex items-center justify-center">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											width={13}
											height={11}
											viewBox="0 0 13 11"
											fill="none"
										>
											<path
												fillRule="evenodd"
												clipRule="evenodd"
												d="M11.0964 0.390037L3.93641 7.30004L2.03641 5.27004C1.68641 4.94004 1.13641 4.92004 0.736412 5.20004C0.346412 5.49004 0.236412 6.00004 0.476412 6.41004L2.72641 10.07C2.94641 10.41 3.32641 10.62 3.75641 10.62C4.16641 10.62 4.55641 10.41 4.77641 10.07C5.13641 9.60004 12.0064 1.41004 12.0064 1.41004C12.9064 0.490037 11.8164 -0.319963 11.0964 0.380037V0.390037Z"
												fill="#17B26A"
											/>
										</svg>
									</div>
									<div className="font-normal text-base leading-6 text-gray-600 dark:text-white">
										Assurance your workflows will meet expectations or we’ll make it right
									</div>
								</div>

								<div className="flex gap-x-2">
									<div className="w-6 h-6 rounded-full flex-[0_0_auto] bg-success-100 flex items-center justify-center">
										<svg
											xmlns="http://www.w3.org/2000/svg"
											width={13}
											height={11}
											viewBox="0 0 13 11"
											fill="none"
										>
											<path
												fillRule="evenodd"
												clipRule="evenodd"
												d="M11.0964 0.390037L3.93641 7.30004L2.03641 5.27004C1.68641 4.94004 1.13641 4.92004 0.736412 5.20004C0.346412 5.49004 0.236412 6.00004 0.476412 6.41004L2.72641 10.07C2.94641 10.41 3.32641 10.62 3.75641 10.62C4.16641 10.62 4.55641 10.41 4.77641 10.07C5.13641 9.60004 12.0064 1.41004 12.0064 1.41004C12.9064 0.490037 11.8164 -0.319963 11.0964 0.380037V0.390037Z"
												fill="#17B26A"
											/>
										</svg>
									</div>
									<div className="font-normal text-base leading-6 text-gray-600 dark:text-white">
										Real-time assistance and hands-on onboarding
									</div>
								</div>
							</div>

							<div className="mt-auto">
								<button
									onClick={() => {
										window.open(`${envConfig.PUBLIC_URL}/calendly`);
									}}
									className="site-btn gray-bg w-full md2"
								>
									Speak with Sales
								</button>
							</div>
						</div>
					</div>

					{billingCadence !== "annual" && (
						<div className="w-full text-center pt-12">
							<p className="text-gray-600 dark:text-gray-300 text-[16px] leading-[24px] font-medium italic">
								*Billed Quarterly
							</p>
						</div>
					)}
				</div>

				{/* <div className="w-full text-center mt-12">
					<p className="text-gray-900 dark:text-[#FCFCFD] text-[14px] leading-[20px]">
						Not sure how it’ll work for you?{" "}
						<button
							type="button"
							onClick={() => {
								const trialPlan = visiblePlans.find((p) => p.key === "starter");
								if (!trialPlan) return;

								const pricing = resolvePricingForUI(trialPlan);
								if (!pricing) return;

								handleSubscribe(trialPlan, pricing);
							}}
							disabled={isTrialLoading}
							className="text-[16px] leading-[24px] text-brand-600 font-semibold hover:underline cursor-pointer"
						>
							Try it free for 14 days and see for yourself.
							{isTrialLoading && (
								<span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
							)}
						</button>
					</p>
				</div> */}
			</div>

			<footer className="overflow-hidden border-t border-t-gray-200 dark:border-t-gray-700 mt-5">
				<div className="w-full max-w-[1272px] px-4 py-6 mx-auto">
					<div className="py-[60px] flex flex-col md:flex-row justify-between items-center gap-4">
						<div className="flex flex-col items-center md:items-start">
							<Link to="#" className="flex items-center cursor-pointer">
								<img
									src="/images/bellagent-logo.svg"
									alt=""
									className="max-w-[140px] block dark:hidden"
								/>
								<img
									src="/images/bellagent-white-logo.svg"
									alt=""
									className="max-w-[140px] hidden dark:block"
								/>
							</Link>
							<div className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-8 mt-7">
								<a
									href={`${envConfig.PUBLIC_URL}/contact-us`}
									target="_blank"
									rel="noopener noreferrer"
									className="font-semibold text-base leading-6 text-gray-600 dark:text-gray-300 hover:text-[var(--brand-700)] dark:hover:text-[var(--brand-500)]"
								>
									Contact
								</a>
								<a
									href={`${envConfig.PUBLIC_URL}/terms-of-service`}
									target="_blank"
									rel="noopener noreferrer"
									className="font-semibold text-base leading-6 text-gray-600 dark:text-gray-300 hover:text-[var(--brand-700)] dark:hover:text-[var(--brand-500)]"
								>
									Terms of Service
								</a>
								<a
									href={`${envConfig.PUBLIC_URL}/privacy-policy`}
									target="_blank"
									rel="noopener noreferrer"
									className="font-semibold text-base leading-6 text-gray-600 dark:text-gray-300 hover:text-[var(--brand-700)] dark:hover:text-[var(--brand-500)]"
								>
									Privacy Policy
								</a>
							</div>
						</div>
						<div className="flex flex-col items-center md:items-start">
							<p className="font-extralight text-sm leading-5 text-gray-900 dark:text-gray-200 text-center">
								<span className="font-semibold">Interested in learning more?</span> Chat with the
								Bellagent team
							</p>
							<div className="w-full flex flex-wrap items-center justify-center sm:justify-between gap-3 mt-5">
								<a
									href={`${envConfig.PUBLIC_URL}/calendly`}
									target="_blank"
									rel="noopener noreferrer"
									className="site-btn border-btn gray v2"
								>
									Schedule a demo here
								</a>
							</div>
						</div>
					</div>

					<div className="border-t border-gray-200 dark:border-gray-700 py-6">
						<div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center">
							<p className="text-sm text-gray-500 dark:text-gray-400">
								&copy; {new Date().getFullYear()} Bellagent. All rights reserved.
							</p>
							<div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
								<Link
									to="https://x.com/BellagentAI"
									target="_blank"
									className="flex items-center justify-between bg-transparent cursor-pointer w-[24px] h-[24px]"
								>
									<img
										className="w-full filter grayscale opacity-50 transition duration-300 hover:grayscale-0 hover:opacity-100 dark:filter dark:brightness-0 dark:invert dark:hover:filter-none"
										src="/images/icons/social-icon-x.svg"
										alt=""
									/>
								</Link>
								<Link
									to="https://www.linkedin.com/company/bellagent/"
									target="_blank"
									className="flex items-center justify-between bg-transparent cursor-pointer w-[24px] h-[24px]"
								>
									<img
										className="w-full filter grayscale opacity-50 transition duration-300 hover:grayscale-0 hover:opacity-100 dark:filter dark:brightness-0 dark:invert dark:hover:filter-none"
										src="/images/icons/social-icon-linkdin.svg"
										alt=""
									/>
								</Link>
							</div>
						</div>
					</div>
				</div>
			</footer>
		</>
	);
};

export default CustomCheckout;
