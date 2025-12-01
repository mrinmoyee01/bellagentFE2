import * as React from "react";
import { toast } from "react-toastify";

import {
	useGetPlansCatalogQuery,
	useCheckoutIntentMutation,
	useCheckoutResolveMutation,
} from "@/store/api/subscriptionApi";
import { getDashboardBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";

const CustomCheckout = () => {
	const { data: plansCatalog } = useGetPlansCatalogQuery();

	const [checkoutIntent, { isLoading: isCreatingIntent }] = useCheckoutIntentMutation();
	const [checkoutResolve, { isLoading: isResolvingCheckout }] = useCheckoutResolveMutation();

	const [billingCadence, setBillingCadence] = React.useState<"monthly" | "annual">("monthly");

	// Default Starter only for monthly
	const [selectedPlanKey, setSelectedPlanKey] = React.useState<string>("starter");

	// When switching billing cadence: remove selected plan
	const handleCadenceChange = (cadence: "monthly" | "annual") => {
		setBillingCadence(cadence);

		if (cadence === "annual") {
			setSelectedPlanKey("");
		}

		if (cadence === "monthly") {
			setSelectedPlanKey("starter");
		}
	};

	// Checkout handler
	const handleSubscribe = async () => {
		if (!selectedPlanKey) return; // safety

		try {
			const successUrl = getDashboardBillingSuccessUrl();
			const cancelUrl = getDashboardBillingCancelUrl();

			const intentPayload = {
				planKey: selectedPlanKey,
				cadence: billingCadence,
				successUrl,
				cancelUrl,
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

	return (
		<div className="plane-c space-y-8 max-w-3xl">
			<h2 className="text-xl font-semibold text-gray-900">Plan Summary</h2>

			{/* Billing Toggle */}
			<div className="wh-box">
				<div className="flex flex-col items-center space-y-3">
					<h3 className="text-gray-900 font-semibold text-lg">Choose your plan</h3>

					<div className="flex items-center bg-gray-100 rounded-lg p-1">
						<button
							onClick={() => handleCadenceChange("monthly")}
							className={`px-6 py-2 text-sm font-medium rounded-md ${
								billingCadence === "monthly" ? "bg-white shadow text-gray-900" : "text-gray-500"
							}`}
						>
							Monthly
						</button>

						<button
							onClick={() => handleCadenceChange("annual")}
							className={`px-6 py-2 text-sm font-medium rounded-md ${
								billingCadence === "annual" ? "bg-white shadow text-gray-900" : "text-gray-500"
							}`}
						>
							Yearly (Save XX%)
						</button>
					</div>
				</div>
			</div>

			{/* Plans */}
			<div className="space-y-4">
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
								className={`border rounded-xl p-4 cursor-pointer relative transition ${
									selectedPlanKey === plan.key ? "border-brand-600 bg-brand-50/40" : "border-gray-300"
								}`}
								onClick={() => setSelectedPlanKey(plan.key)}
							>
								{/* Round radio */}
								<div
									className={`absolute top-4 right-4 h-5 w-5 rounded-full border flex items-center justify-center ${
										selectedPlanKey === plan.key
											? "border-brand-600 bg-brand-600"
											: "border-gray-400"
									}`}
								>
									{selectedPlanKey === plan.key && <div className="h-2 w-2 bg-white rounded-full" />}
								</div>

								<p className="font-semibold text-gray-900">{plan.name}</p>
								<p className="text-gray-600 text-sm mt-1">{plan.subtitle}</p>

								<div className="mt-2 text-brand-600 font-bold text-lg">{pricing?.pricingText}</div>
							</div>
						);
					})}
			</div>

			{/* ===== Selected Plan Features ===== */}
			{selectedPlanKey && (
				<div className="mt-6 p-5 border border-brand-300 rounded-xl bg-white">
					<h3 className="font-semibold text-gray-900 mb-4">Your Selected Plan Includes</h3>

					{plansCatalog
						?.find((p) => p.key === selectedPlanKey)
						?.publicFeatures?.map((feature: string, idx: number) => (
							<div key={idx} className="flex items-start gap-3 mb-2">
								<img src="/images/icons/check-icon-green.svg" className="h-5 w-5 mt-0.5" alt="" />
								<p className="text-gray-700 text-sm">{feature}</p>
							</div>
						))}
				</div>
			)}

			{/* Subscribe Button */}
			<button
				disabled={!selectedPlanKey || isCreatingIntent || isResolvingCheckout}
				onClick={handleSubscribe}
				className={`w-full py-3 rounded-md font-semibold text-white ${
					!selectedPlanKey ? "bg-gray-400 cursor-not-allowed" : "bg-brand-600 hover:bg-brand-500"
				}`}
			>
				{isCreatingIntent || isResolvingCheckout ? "Processing..." : "Subscribe Now"}
			</button>
		</div>
	);
};

export default CustomCheckout;
