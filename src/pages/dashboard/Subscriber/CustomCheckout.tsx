import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Skeleton } from "@mui/material";
import { toast } from "react-toastify";

import {
	useGetPlansCatalogQuery,
	useCheckoutIntentMutation,
	useCheckoutResolveMutation,
	type typeBillingCadence,
} from "@/store/api/subscriptionApi";
import { getDashboardBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";
import { performLogout } from "@/store/authHelpers";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import TemplateSelectorModal from "@/components/TemplateSelectorModal";

const CustomCheckout = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const toastShownRef = useRef(false);

	const { data: plansCatalog, isLoading: isPlansLoading, isError: isPlansError } = useGetPlansCatalogQuery();

	const [checkoutIntent, { isLoading: isCreatingIntent }] = useCheckoutIntentMutation();
	const [checkoutResolve, { isLoading: isResolvingCheckout }] = useCheckoutResolveMutation();

	const [showTemplateModal, setShowTemplateModal] = useState(false);
	const [selectedTemplateIds, setSelectedTemplateIds] = useState<string[]>([]);

	// drive defaults from API (plan.isDefault + pricing.isDefault)
	const [selectedPlanKey, setSelectedPlanKey] = useState<string>("");
	const [billingCadence, setBillingCadence] = useState<typeBillingCadence>("monthly");

	const ENABLE_PURCHASE = import.meta.env.VITE_ENABLE_PURCHASE === "true";
	// Handle Payment Failure Toast
	useEffect(() => {
		const status = searchParams.get("payment_status");
		const msg = searchParams.get("message");

		if (status === "failed" && msg && !toastShownRef.current) {
			toast.error(msg);
			toastShownRef.current = true;
		}
	}, [searchParams]);

	const selectedPlan = useMemo(
		() => plansCatalog?.find((p: any) => p?.key === selectedPlanKey),
		[plansCatalog, selectedPlanKey]
	);

	const selectedPlanPricing = Array.isArray(selectedPlan?.pricing) ? selectedPlan!.pricing : [];

	const templateLimit = selectedPlan?.defaultTemplateLimit as number | null | undefined;

	// const needsTemplateModal = useMemo(() => {
	// 	return typeof templateLimit === "number" && Number.isFinite(templateLimit);
	// }, [templateLimit]);

	// Checkout handler
	const handleSubscribe = async () => {
		if (!selectedPlan || !selectedPlanKey) return; // safety

		const resolvedPricing =
			selectedPlan.pricing.find((p: any) =>
				cadenceGroupMap[billingCadence === "annual" ? "annual" : "monthly"].includes(p.cadence)
			) ?? getDefaultPricing(selectedPlan);

		if (!resolvedPricing) return;

		/**
		 * Template modal appearance rules:
		 * - Only opens when "Subscribe Now" is clicked
		 * - Opens ONLY if plan.defaultTemplateLimit is a number
		 * - If null/undefined => treat as unlimited => no modal
		 */
		// if (needsTemplateModal && selectedTemplateIds.length === 0) {
		// 	setShowTemplateModal(true);
		// 	return;
		// }

		try {
			const successUrl = getDashboardBillingSuccessUrl();
			const cancelUrl = getDashboardBillingCancelUrl();

			const intentPayload = {
				planKey: selectedPlanKey,
				cadence: resolvedPricing.cadence,
				successUrl,
				cancelUrl,

				// ⬅️ Add templates only if provided
				// ...(selectedTemplateIds.length > 0 && {
				// 	preselectedTemplateIds: selectedTemplateIds,
				// }),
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
			// toast.error("Checkout failed. Try again.");
			console.error("Checkout failed. Try again.");
		}
	};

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

	// pick plan default pricing (pricing.isDefault) else first pricing
	const getDefaultPricing = useCallback((plan: any) => {
		const list = Array.isArray(plan?.pricing) ? plan.pricing : [];
		return list.find((x: any) => x?.isDefault) ?? list[0] ?? null;
	}, []);

	const availableCadences: typeBillingCadence[] = selectedPlanPricing
		.map((x: any) => x?.cadence as typeBillingCadence)
		.filter(Boolean);

	const visiblePlans = useMemo(() => {
		const list = Array.isArray(plansCatalog) ? plansCatalog : [];
		return list.filter((p: any) => p?.key !== "custom");
	}, [plansCatalog]);

	// initialize default selected plan + cadence based on API response
	useEffect(() => {
		if (!plansCatalog?.length) return;

		if (!visiblePlans.length) return;

		const defaultPlan = visiblePlans.find((p: any) => p?.isDefault) ?? visiblePlans[0];
		setSelectedPlanKey(defaultPlan.key);

		const defPricing = getDefaultPricing(defaultPlan);
		if (defPricing?.cadence) {
			setBillingCadence(defaultPlan.pricing?.length > 1 ? "monthly" : defPricing.cadence);
		}
	}, [plansCatalog, visiblePlans, getDefaultPricing]);

	// when plan changes, auto-switch cadence to that plan's default cadence
	useEffect(() => {
		if (!selectedPlan) return;

		// Reset template selections when switching plan (avoid carrying prior plan choices)
		setSelectedTemplateIds([]);
		// IMPORTANT: modal must not open on plan click; only on Subscribe Now.
		setShowTemplateModal(false);

		const defPricing = getDefaultPricing(selectedPlan);
		if (defPricing?.cadence) {
			setBillingCadence(selectedPlan.pricing?.length > 1 ? "monthly" : defPricing.cadence);
		}
	}, [selectedPlanKey, selectedPlan, getDefaultPricing]);

	const formatPrice = (value: number, currencySymbol: string = "$") => {
		return (
			currencySymbol +
			new Intl.NumberFormat("en-US", {
				minimumFractionDigits: 0,
				maximumFractionDigits: 2,
			}).format(value)
		);
	};

	const handleLogout = async () => {
		await performLogout(dispatch, navigate);
	};

	const cadenceGroupMap: Record<"monthly" | "annual", typeBillingCadence[]> = {
		monthly: ["monthly", "quarterly"],
		annual: ["annual"],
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
			<div className="w-full max-w-[612px] px-4 py-12 mx-auto">
				<h2 className="text-[24px] leading-[32px] font-semibold text-gray-900 dark:text-white">Plan Summary</h2>
				<div className="mt-7">
					<h3 className="text-[18px] leading-[28px] font-semibold text-gray-900 dark:text-white">
						Choose your plan
					</h3>
				</div>

				{/* Cadence options should come from selected plan pricing list */}
				{!isPlansLoading && selectedPlanKey && availableCadences.length > 1 && (
					<div className="mt-4 flex flex-wrap gap-2">
						{["monthly", "annual"].map((uiCadence) => (
							<button
								key={uiCadence}
								type="button"
								onClick={() => setBillingCadence(uiCadence as typeBillingCadence)}
								className={`px-3 py-1.5 rounded-[10px] border text-sm transition-all ${
									billingCadence === uiCadence
										? "border-[var(--brand-600)] text-[var(--brand-600)]"
										: "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-200"
								}`}
							>
								{uiCadence === "monthly" ? "Monthly" : "Yearly"}
							</button>
						))}
					</div>
				)}

				{/* Plans */}
				<div className="space-y-4 mt-4">
					{isPlansLoading && (
						<>
							{Array.from({ length: 3 }).map((_, idx) => (
								<div
									key={idx}
									className="flex flex-wrap items-start rounded-[12px] p-4 relative before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-[12px] before:border before:border-gray-200 dark:before:border-gray-600"
								>
									<span className="inline-flex justify-center items-center w-10 h-10 border border-gray-300 dark:border-gray-500 rounded-[8px]">
										<Skeleton variant="rounded" width={20} height={20} />
									</span>
									<div className="flex flex-col flex-1 max-w-[calc(100%-60px)] px-4">
										<Skeleton variant="text" width="70%" height={24} />
										<Skeleton variant="text" width="40%" height={18} />
									</div>
									<div className="w-5 h-5 rounded-[6px] border border-gray-300 dark:border-gray-600 overflow-hidden">
										<Skeleton variant="rounded" width={18} height={18} />
									</div>
								</div>
							))}
						</>
					)}

					{!isPlansLoading &&
						visiblePlans?.map((plan: any) => {
							// show default price for each plan card (from API), not from fixed cadence
							const defaultPricing = getDefaultPricing(plan);

							// For selected plan, show currently selected cadence pricing (fallback default)
							const pricingForSelectedPlan =
								plan.key === selectedPlanKey
									? (plan.pricing.find((p: any) =>
											cadenceGroupMap[
												billingCadence === "annual" ? "annual" : "monthly"
											].includes(p.cadence)
										) ?? defaultPricing)
									: defaultPricing;

							return (
								<div
									key={plan.key}
									className={`flex flex-wrap items-start  rounded-[12px] p-4 transition-all duration-300 relative before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded-[12px] before:border before:transition-all before:duration-300  ${
										selectedPlanKey === plan.key
											? "before:border-2 before:border-[var(--brand-600)] cursor-default"
											: "before:border-gray-200 dark:before:border-gray-600 cursor-pointer"
									}`}
									onClick={() => {
										setSelectedPlanKey(plan.key);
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
											{(() => {
												const currencySymbol =
													pricingForSelectedPlan.currency?.toUpperCase() === "USD"
														? "$"
														: (pricingForSelectedPlan.currency ?? "");

												const rawPrice = Number(pricingForSelectedPlan.pricingText);

												return formatPrice(rawPrice, currencySymbol);
											})()}
											<span className="text-gray-500">
												&nbsp;/
												{pricingForSelectedPlan.cadence === "annual" ? "year" : "month"}
												{pricingForSelectedPlan.cadence === "quarterly" && <span>*</span>}
											</span>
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
				{isPlansError && <div className="mt-6 text-error-500">Failed to load plans. Please refresh.</div>}

				{!isPlansLoading && selectedPlanKey && (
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

				{isPlansLoading && (
					<>
						<h3 className="text-[18px] leading-[28px] font-semibold text-gray-900 dark:text-white mt-4">
							Your Selected Plan Includes
						</h3>
						<div className="mt-4 space-y-3">
							{Array.from({ length: 5 }).map((_, idx) => (
								<div key={idx} className="flex items-start gap-3">
									<Skeleton variant="circular" width={24} height={24} />
									<div className="flex-1">
										<Skeleton variant="text" width="85%" height={22} />
									</div>
								</div>
							))}
						</div>
					</>
				)}

				<div className="mt-10">
					{/* Subscribe Button */}
					<button
						disabled={!ENABLE_PURCHASE || !selectedPlanKey || isCreatingIntent || isResolvingCheckout}
						onClick={() => {
							if (!ENABLE_PURCHASE) return;
							handleSubscribe();
						}}
						className={`site-btn md w-full ${
							!ENABLE_PURCHASE || !selectedPlanKey
								? "!bg-gray-400 dark:!bg-gray-800 !cursor-not-allowed opacity-50"
								: ""
						}`}
					>
						{!ENABLE_PURCHASE
							? "Purchases Disabled"
							: isCreatingIntent || isResolvingCheckout
								? "Processing..."
								: "Subscribe Now"}
					</button>
				</div>

				<div className="w-full text-center py-12">
					<p className="text-gray-600 dark:text-gray-300 text-[16px] leading-[20px] font-semibold italic">
						*Billed Quarterly
					</p>
				</div>

				{showTemplateModal && (
					<TemplateSelectorModal
						isOpen={showTemplateModal}
						templateLimit={templateLimit}
						onClose={() => {
							setShowTemplateModal(false);
							setSelectedTemplateIds([]);
						}}
						selectedPlan={selectedPlan!}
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
