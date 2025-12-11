import { Link } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";

import CreditPackModal from "./CreditPackModal";
import AddExtraAgentModal from "./AddExtraAgentModal";

import { useGetCurrentSubscriptionQuery, usePurchaseAddonsMutation } from "@/store/api/subscriptionApi";
import { getBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";
import AddAdditionalSeatModal from "./AddAdditionalSeatModal";

interface AddonSelection {
	selected: boolean;
	quantity: number;
}

// Determine bar color based on percentage
const getProgressColor = (percentage: number) => {
	if (percentage < 70) return "bg-brand-600";
	if (percentage < 90) return "bg-warning-600";
	return "bg-error-600"; // including 90–100%
};

const PlanTab = () => {
	const [showCreditModal, setShowCreditModal] = useState(false);
	const [showAgentModal, setShowAgentModal] = useState(false);
	const [moreLicenseModal, setMoreLicenseModal] = useState(false);

	// Addon Logic
	const [selectedAddons, setSelectedAddons] = useState<Record<string, AddonSelection>>({});
	const [isRedirecting, setIsRedirecting] = useState(false);
	const [purchaseAddons, { isLoading: isPurchasing }] = usePurchaseAddonsMutation();

	const { data: currentSubscription, isLoading } = useGetCurrentSubscriptionQuery(undefined, {
		refetchOnMountOrArgChange: true,
	});

	if (isLoading) {
		return <p className="text-gray-500">Loading subscription...</p>;
	}

	const sub = currentSubscription?.subscription;
	const currentPlan = sub?.planName || "free-trial";

	// Usage values
	const agentsUsed = sub?.usage?.agentsUsed || 0;
	const agentsLimit = sub?.limits?.agentLimit || 1;
	const agentsPercent = Math.min((agentsUsed / agentsLimit) * 100, 100);

	const creditsUsed = Number(sub?.usage?.creditsUsed || 0);
	const creditsLimit = Number(sub?.limits?.creditsLimit || 1);
	const creditsPercent = Math.min((creditsUsed / creditsLimit) * 100, 100);

	const handlePurchaseAddons = async (customLines?: { addonKey: string; quantity: number }[]) => {
		try {
			setIsRedirecting(true);
			const lines =
				customLines ??
				(Object.entries(selectedAddons) as [string, AddonSelection][])
					.filter(([, addon]) => addon.selected && addon.quantity > 0)
					.map(([addonKey, addon]) => ({
						addonKey,
						quantity: addon.quantity,
					}));

			if (lines.length === 0) {
				toast.warning("Please select at least one add-on");
				return;
			}

			const response = await purchaseAddons({
				lines,
				successUrl: getBillingSuccessUrl(),
				cancelUrl: getDashboardBillingCancelUrl(),
			}).unwrap();

			if (response.stripeCheckoutSessionUrl) {
				window.location.href = response.stripeCheckoutSessionUrl;
			} else {
				toast.success("Add-ons added successfully");
				handleCloseAddonsModal();
			}
		} catch (error) {
			console.error("Failed to purchase addons:", error);
			toast.error("Failed to purchase addons. Please try again.");
		}
	};

	const handleCloseAddonsModal = () => {
		setShowCreditModal(false);
		setSelectedAddons({});
	};

	return (
		<div className="space-y-6">
			{/* Page Title */}
			<div className="border-b border-b-[#E9EAEB] dark:border-b-gray-600 pb-6">
				<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Your Plan</h3>
				<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
					See your current package and upgrade or modify as needed.
				</p>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* LEFT — Current Plan Card */}
				<div className="wh-box border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col">
					<h4 className="text-lg font-semibold text-gray-900 dark:text-white">{currentPlan} Plan</h4>
					<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
						Explore Bellagent with limited usage during your trial.
					</p>

					{/* Agents Remaining */}
					<div className="mt-6">
						<span className="text-sm font-medium text-gray-700 dark:text-gray-300">
							Agents Remaining:{" "}
							<span className="text-[var(--error-600)] font-bold">
								{agentsUsed}/{agentsLimit}
							</span>
						</span>

						<div className="w-full bg-[#E9EAEB] dark:bg-gray-800 h-2 rounded mt-1">
							<div
								className={`h-2 rounded ${getProgressColor(agentsPercent)}`}
								style={{ width: `${agentsPercent}%` }}
							></div>
						</div>
					</div>

					{/* Credits Remaining */}
					<div className="mt-6">
						<p className="text-sm font-medium text-gray-700 dark:text-gray-300">
							Credit remaining: {creditsUsed.toLocaleString()}/{creditsLimit.toLocaleString()}
						</p>

						<div className="w-full bg-[#E9EAEB] dark:bg-gray-800 h-2 rounded mt-1">
							<div
								className={`h-2 rounded ${getProgressColor(creditsPercent)}`}
								style={{ width: `${creditsPercent}%` }}
							></div>
						</div>
					</div>

					{/* Upgrade Link */}
					<div className="mt-8 -mx-5">
						<div className="flex flex-wrap justify-end pt-4 px-5 border-t border-t-gray-200 dark:border-gray-700">
							<Link to="/dashboard/subscription-plans" className="link-text">
								Upgrade plan{" "}
								<img src="/images/icons/arrow-up-right-blue.svg" alt="" className="h-5 w-auto" />
							</Link>
						</div>
					</div>
				</div>

				{/* RIGHT — Add-ons Card */}
				<div className="wh-box border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col">
					<h4 className="text-lg font-semibold text-gray-900 dark:text-white">Add-ons</h4>

					<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
						Change how you pay for your plan.
					</p>

					<div className="mt-6 space-y-4">
						{/* Add-on 1 */}
						<div className="flex flex-wrap flex-col sm:flex-row items-start sm:items-center gap-4 pl-11 relative min-h-8">
							<span className="bg-gray-100 w-8 h-8 rounded-full inline-flex justify-center items-center absolute top-1 left-0">
								<img
									src="/images/icons/inbound-icon.svg"
									alt=""
									className="h-4 w-auto filter grayscale"
								/>
							</span>
							<p className="text-sm font-medium text-gray-700 dark:text-white md:max-w-[calc(100%-176px)]">
								Keep running without interruptions
							</p>
							<button
								className="site-btn border-btn gray v2 sm:ml-auto min-w-40"
								onClick={() => setShowCreditModal(true)}
							>
								Buy More Credits
							</button>
						</div>

						<div className="flex flex-wrap flex-col sm:flex-row items-start sm:items-center gap-4 pl-11 relative min-h-8">
							<span className="bg-gray-100 w-8 h-8 rounded-full inline-flex justify-center items-center absolute top-1 left-0">
								<img
									src="/images/icons/expand-icon.svg"
									alt=""
									className="h-4 w-auto filter grayscale"
								/>
							</span>
							<p className="text-sm font-medium text-gray-700 dark:text-white md:max-w-[calc(100%-176px)]">
								Scale as you grow
							</p>
							<button
								className="site-btn border-btn gray v2 sm:ml-auto min-w-40"
								onClick={() => setShowAgentModal(true)}
							>
								Add More Agents
							</button>
						</div>

						<div className="flex flex-wrap items-center gap-4 pl-11 relative min-h-8">
							<span className="bg-gray-100 w-8 h-8 rounded-full inline-flex justify-center items-center absolute top-1 left-0">
								<img
									src="/images/icons/expand-icon.svg"
									alt=""
									className="h-4 w-auto filter grayscale"
								/>
							</span>
							<p className="text-sm font-medium text-gray-700 dark:text-white">
								Add seats for your growing team
							</p>
							<button
								className="site-btn border-btn gray v2 ml-auto"
								onClick={() => setMoreLicenseModal(true)}
							>
								Buy More Licenses
							</button>
						</div>
					</div>
				</div>
			</div>

			<CreditPackModal
				open={showCreditModal}
				onClose={() => setShowCreditModal(false)}
				isPurchasing={isPurchasing}
				isRedirecting={isRedirecting}
				onCheckout={(packs) => handlePurchaseAddons([{ addonKey: "credit_pack_10k", quantity: packs }])}
			/>

			<AddExtraAgentModal
				open={showAgentModal}
				onClose={() => setShowAgentModal(false)}
				isPurchasing={isPurchasing}
				isRedirecting={isRedirecting}
				onCheckout={(qty) => handlePurchaseAddons([{ addonKey: "additional_agent", quantity: qty }])}
			/>

			<AddAdditionalSeatModal
				open={moreLicenseModal}
				onClose={() => setMoreLicenseModal(false)}
				isPurchasing={isPurchasing}
				isRedirecting={isRedirecting}
				onCheckout={(qty) => handlePurchaseAddons([{ addonKey: "additional_user_seat", quantity: qty }])}
			/>
		</div>
	);
};

export default PlanTab;
