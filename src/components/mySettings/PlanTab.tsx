import { Link } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";

import CreditPackModal from "./CreditPackModal";
import AddExtraAgentModal from "./AddExtraAgentModal";

import { useGetCurrentSubscriptionQuery, usePurchaseAddonsMutation } from "@/store/api/subscriptionApi";
import { getBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";

interface AddonSelection {
	selected: boolean;
	quantity: number;
}

// Determine bar color based on percentage
const getProgressColor = (percentage: number) => {
	if (percentage < 70) return "bg-purple-500";
	if (percentage < 90) return "bg-yellow-500";
	return "bg-red-500"; // including 90–100%
};

const PlanTab = () => {
	const [showCreditModal, setShowCreditModal] = useState(false);
	const [showAgentModal, setShowAgentModal] = useState(false);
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
			<div>
				<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Your Plan</h3>
				<p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
					See your current package and upgrade or modify as needed.
				</p>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* LEFT — Current Plan Card */}
				<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col justify-between">
					<div>
						<h4 className="text-base font-semibold text-gray-900 dark:text-white">{currentPlan} Plan</h4>

						<p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
							Explore Bellagent with limited usage during your trial.
						</p>

						{/* Agents Remaining */}
						<div className="mt-6">
							<p className="text-sm font-medium text-gray-700 dark:text-gray-300">
								Agents Remaining: {agentsUsed}/{agentsLimit}
							</p>

							<div className="w-full bg-gray-200 dark:bg-gray-800 h-2 rounded mt-1">
								<div
									className={`h-2 rounded ${getProgressColor(agentsPercent)}`}
									style={{ width: `${agentsPercent}%` }}
								></div>
							</div>
						</div>

						{/* Credits Remaining */}
						<div className="mt-4">
							<p className="text-sm font-medium text-gray-700 dark:text-gray-300">
								Credit remaining: {creditsUsed.toLocaleString()}/{creditsLimit.toLocaleString()}
							</p>

							<div className="w-full bg-gray-200 dark:bg-gray-800 h-2 rounded mt-1">
								<div
									className={`h-2 rounded ${getProgressColor(creditsPercent)}`}
									style={{ width: `${creditsPercent}%` }}
								></div>
							</div>
						</div>
					</div>

					{/* Upgrade Link */}
					<div className="mt-6 text-right">
						<Link
							to="/dashboard/subscription-plans"
							className="text-brand-600 font-medium hover:underline flex items-center gap-1 ml-auto"
						>
							Upgrade plan <span>↗</span>
						</Link>
					</div>
				</div>

				{/* RIGHT — Add-ons Card */}
				<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
					<h4 className="text-base font-semibold text-gray-900 dark:text-white">Add-ons</h4>

					<p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Change how you pay for your plan.</p>

					<div className="mt-6 space-y-4">
						{/* Add-on 1 */}
						<div className="flex items-center justify-between">
							<div>
								<p className="font-medium text-gray-900 dark:text-white">
									Keep running without interruptions
								</p>
							</div>
							<button
								className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-500"
								onClick={() => setShowCreditModal(true)}
							>
								Buy More Credits
							</button>
						</div>

						{/* Add-on 2 */}
						<div className="flex items-center justify-between">
							<div>
								<p className="font-medium text-gray-900 dark:text-white">Scale as you grow</p>
							</div>
							<button
								className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-500"
								onClick={() => setShowAgentModal(true)}
							>
								Add More Agents
							</button>
						</div>

						{/* Add-on 3 */}
						<div className="flex items-center justify-between">
							<div>
								<p className="font-medium text-gray-900 dark:text-white">
									Add seats for your growing team
								</p>
							</div>
							<button
								className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-500"
								//    onClick={() => setShowAgentModal(true)}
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

			<AddExtraAgentModal open={showAgentModal} onClose={() => setShowAgentModal(false)} />
		</div>
	);
};

export default PlanTab;
