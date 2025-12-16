// PlanTab.tsx
import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import CreditPackModal from "./CreditPackModal";
import AddExtraAgentModal from "./AddExtraAgentModal";
import AddAdditionalSeatModal from "./AddAdditionalSeatModal";
import ManageSingleAddonModal from "./ManageSingleAddonModal";

import {
	useCancelSubscriberAddonsMutation,
	useGetCurrentSubscriptionQuery,
	useGetSubscriberActiveAddonsQuery,
	usePurchaseAddonsMutation,
} from "@/store/api/subscriptionApi";
import { getBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";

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

const PlanTab: React.FC = () => {
	const [showCreditModal, setShowCreditModal] = useState(false);
	const [showAgentModal, setShowAgentModal] = useState(false);
	const [moreLicenseModal, setMoreLicenseModal] = useState(false);

	// Addon Logic
	const [selectedAddons, setSelectedAddons] = useState<Record<string, AddonSelection>>({});
	const [isRedirecting, setIsRedirecting] = useState(false);

	// Manage single addon modal state
	const [manageAddonModalOpen, setManageAddonModalOpen] = useState(false);
	const [selectedAddonKey, setSelectedAddonKey] = useState<string | null>(null);
	const [selectedAddon, setSelectedAddon] = useState<any | null>(null);

	const [purchaseAddons, { isLoading: isPurchasing }] = usePurchaseAddonsMutation();

	// current subscription (also get refetch)
	const {
		data: currentSubscription,
		isLoading: isSubLoading,
		refetch: refetchSubscription,
	} = useGetCurrentSubscriptionQuery(undefined, { refetchOnMountOrArgChange: true });

	// active addons — only fetch when modal is open
	const {
		data: activeAddons = [],
		// isLoading: isActiveLoading,
		// isFetching: isActiveFetching,
		refetch: refetchActiveAddons,
	} = useGetSubscriberActiveAddonsQuery();

	const [cancelAddon, { isLoading: isCancelling }] = useCancelSubscriberAddonsMutation();

	const sub = currentSubscription?.subscription;
	const currentPlan = sub?.planName || "free-trial";
	const currentPlanKey = sub?.planKey;

	// Usage values
	const agentsUsed = sub?.usage?.agentsUsed || 0;
	const agentsLimit = sub?.limits?.agentLimit || 1;
	const agentsPercent = Math.min((agentsUsed / agentsLimit) * 100, 100);

	const creditsUsed = Number(sub?.usage?.creditsUsed || 0);
	const creditsLimit = Number(sub?.limits?.creditsLimit || 1);
	const creditsPercent = Math.min((creditsUsed / creditsLimit) * 100, 100);

	// For Manage Add-ons (from subscription payload — light info)
	const addons = sub?.addons || [];
	const additionalAgentAddon = addons.find((a: any) => a.key === "additional_agent");
	const additionalUserSeatAddon = addons.find((a: any) => a.key === "additional_user_seat");

	const additionalAgents = additionalAgentAddon?.quantity || 0;
	const additionalUserSeats = additionalUserSeatAddon?.quantity || 0;

	// If manage modal is opened and activeAddons loaded, pick matching full addon object
	useEffect(() => {
		if (!manageAddonModalOpen) {
			// when modal closes we clear selected
			setSelectedAddon(null);
			setSelectedAddonKey(null);
			return;
		}

		// modal is open: if we already have a key, try to select full addon from activeAddons
		if (selectedAddonKey) {
			const found = activeAddons.find((a: any) => a.key === selectedAddonKey);
			if (found) {
				setSelectedAddon(found);
				return;
			}
			// fallback: try to find in subscription 'addons' (less info)
			const fallback = addons.find((a: any) => a.key === selectedAddonKey);
			if (fallback) {
				// create minimal object so modal still shows something
				setSelectedAddon({
					key: fallback.key,
					quantity: fallback.quantity,
					id: fallback.id ?? `${fallback.key}-fallback`,
					purchasedAt: fallback.purchasedAt ?? null,
					nextRenewalDate: fallback.nextRenewalDate ?? null,
					name: fallback.name ?? fallback.key,
				});
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [manageAddonModalOpen, activeAddons, selectedAddonKey]);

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
				setIsRedirecting(false);
				return;
			}

			const response = await purchaseAddons({
				lines,
				successUrl: getBillingSuccessUrl(lines[0].addonKey),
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
		} finally {
			setIsRedirecting(false);
		}
	};

	const handleCloseAddonsModal = () => {
		setShowCreditModal(false);
		setSelectedAddons({});
	};

	const handleCancelSingleAddon = async (id: string) => {
		try {
			const res = await cancelAddon({ ids: [id] }).unwrap();
			console.log("cancel response:", res);
			toast.success("Add-on cancelled successfully");

			// close modal and clear selection
			setManageAddonModalOpen(false);
			setSelectedAddon(null);
			setSelectedAddonKey(null);

			// refetch both sources so UI updates
			try {
				await Promise.all([refetchActiveAddons(), refetchSubscription()]);
			} catch (e) {
				// ignore if refetch fails, but log
				console.warn("refetch after cancel failed", e);
			}
		} catch (err: any) {
			console.error(err);
			toast.error(err?.message || "Failed to cancel add-on.");
		}
	};

	// handle loading state for whole page
	if (isSubLoading) {
		return <p className="text-gray-500">Loading subscription...</p>;
	}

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
				<div className="wh-box border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col p-6">
					<h4 className="text-lg font-semibold text-gray-900 dark:text-white">{currentPlan} Plan</h4>
					<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
						See your current package and upgrade or modify as needed.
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
				<div className="wh-box border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col p-6">
					<h4 className="text-lg font-semibold text-gray-900 dark:text-white">Add-ons</h4>

					<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
						Change how you pay for your plan.
					</p>

					<div className="mt-6 space-y-4">
						{/* Add-on 1 */}
						<div className="flex flex-wrap flex-col sm:flex-row items-start sm:items-center gap-x-4 pl-11 relative min-h-8">
							<span className="bg-gray-100 dark:bg-gray-800 w-8 h-8 rounded-full inline-flex justify-center items-center absolute top-1 left-0">
								<img
									src="/images/icons/inbound-icon.svg"
									alt=""
									className="h-4 w-auto filter grayscale dark:filter dark:brightness-0 dark:invert dark:opacity-90"
								/>
							</span>
							<p className="flex items-center min-h-10 text-sm font-medium text-gray-700 dark:text-white w-full sm:max-w-[calc(100%-180px)] lg:max-w-full xl:max-w-[calc(100%-180px)]">
								Keep running without interruptions
							</p>
							<button
								className="site-btn border-btn gray v2 sm:ml-auto lg:ml-0 xl:ml-auto min-w-40.5"
								onClick={() => setShowCreditModal(true)}
							>
								Buy More Credits
							</button>
						</div>

						<div className="flex flex-wrap flex-col sm:flex-row items-start sm:items-center gap-x-4 pl-11 relative min-h-8">
							<span className="bg-gray-100 dark:bg-gray-800 w-8 h-8 rounded-full inline-flex justify-center items-center absolute top-1 left-0">
								<img
									src="/images/icons/expand-icon.svg"
									alt=""
									className="h-4 w-auto filter grayscale dark:filter dark:brightness-0 dark:invert dark:opacity-90"
								/>
							</span>
							<p className="flex items-center min-h-10 text-sm font-medium text-gray-700 dark:text-white w-full sm:max-w-[calc(100%-180px)] lg:max-w-full xl:max-w-[calc(100%-180px)]">
								Scale as you grow
							</p>
							<button
								className="site-btn border-btn gray v2 sm:ml-auto lg:ml-0 xl:ml-auto min-w-40.5"
								onClick={() => setShowAgentModal(true)}
							>
								Add More Agents
							</button>
						</div>

						{(currentPlanKey === "business" || currentPlanKey === "custom") && (
							<div className="flex flex-wrap flex-col sm:flex-row items-start sm:items-center gap-x-4 pl-11 relative min-h-8">
								<span className="bg-gray-100 dark:bg-gray-800 w-8 h-8 rounded-full inline-flex justify-center items-center absolute top-1 left-0">
									<img
										src="/images/icons/user-plus-icon.svg"
										alt=""
										className="h-4 w-auto filter grayscale dark:filter dark:brightness-0 dark:invert dark:opacity-90"
									/>
								</span>
								<p className="flex items-center min-h-10 text-sm font-medium text-gray-700 dark:text-white w-full sm:max-w-[calc(100%-180px)] lg:max-w-full xl:max-w-[calc(100%-180px)]">
									Add seats for your growing team
								</p>

								<button
									className="site-btn border-btn gray v2 sm:ml-auto lg:ml-0 xl:ml-auto min-w-40.5"
									onClick={() => setMoreLicenseModal(true)}
								>
									Buy More Licenses
								</button>
							</div>
						)}
					</div>
				</div>

				{/* Additional Agent Add-on */}
				{additionalAgentAddon && (
					<div className="wh-box border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col p-6">
						<h4 className="text-lg font-semibold text-gray-900 dark:text-white">Additional Agent Add-on</h4>
						<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
							Extra agent capacity for larger workloads.
						</p>

						{/* Agents Included */}
						<div className="mt-6">
							<span className="text-sm font-medium text-gray-700 dark:text-gray-300">
								Agents included: <span className="font-bold">{additionalAgents}</span>
							</span>
						</div>
						{/* Upgrade Link */}
						<div className="mt-8 -mx-5">
							<div className="flex flex-wrap justify-end pt-4 px-5 border-t border-t-gray-200 dark:border-gray-700">
								<button
									className="link-text"
									onClick={() => {
										const fullAddon = activeAddons.find((a) => a.name === "Extra Agent");
										setSelectedAddon(fullAddon);
										setManageAddonModalOpen(true);
									}}
								>
									Managed add-on
									<img src="/images/icons/arrow-up-right-blue.svg" alt="" className="h-5 w-auto" />
								</button>
							</div>
						</div>
					</div>
				)}

				{/* Additional Team Licenses */}

				{additionalUserSeatAddon && (
					<div className="wh-box border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col p-6">
						<h4 className="text-lg font-semibold text-gray-900 dark:text-white">
							Additional Team Licenses
						</h4>
						<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
							More seats for teammates who help manage and use your agents.
						</p>

						{/* Agents Included */}
						<div className="mt-6">
							<span className="text-sm font-medium text-gray-700 dark:text-gray-300">
								Agents included: <span className="font-bold">{additionalUserSeats}</span>
							</span>
						</div>
						{/* Upgrade Link */}
						<div className="mt-8 -mx-5">
							<div className="flex flex-wrap justify-end pt-4 px-5 border-t border-t-gray-200 dark:border-gray-700">
								<button
									className="link-text"
									onClick={() => {
										const fullAddon = activeAddons.find((a) => a.name === "Additional User Seat");
										setSelectedAddon(fullAddon);
										setManageAddonModalOpen(true);
									}}
								>
									Managed seats
									<img src="/images/icons/arrow-up-right-blue.svg" alt="" className="h-5 w-auto" />
								</button>
							</div>
						</div>
					</div>
				)}
			</div>

			{/* Modals */}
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

			<ManageSingleAddonModal
				open={manageAddonModalOpen}
				onClose={() => setManageAddonModalOpen(false)}
				addon={selectedAddon}
				onCancel={handleCancelSingleAddon}
				isCancelling={isCancelling}
			/>
		</div>
	);
};

export default PlanTab;
