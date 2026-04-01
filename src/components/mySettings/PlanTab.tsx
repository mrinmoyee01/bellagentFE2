// PlanTab.tsx
import { Link } from "react-router-dom";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

import CreditPackModal from "./CreditPackModal";
import AddExtraAgentModal from "./AddExtraAgentModal";
import AddAdditionalSeatModal from "./AddAdditionalSeatModal";
import ManageSingleAddonModal from "./ManageSingleAddonModal";
import TrialCancelConfirmModal from "./TrialCancelConfirmModal";

import {
	useCancelSubscriberAddonsMutation,
	useCancelSubscriptionMutation,
	// useGetAddonsCatalogQuery,
	useGetCurrentSubscriptionQuery,
	useGetSubscriberActiveAddonsQuery,
	usePurchaseAddonsMutation,
} from "@/store/api/subscriptionApi";
import { envConfig, getBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";

interface AddonSelection {
	selected: boolean;
	quantity: number;
}

interface PlanTabProps {
	openCreditModal?: boolean;
	onCreditModalConsumed?: () => void;

	openSeatModal?: boolean;
	onSeatModalConsumed?: () => void;
}

const PlanTab: React.FC<PlanTabProps> = ({
	openCreditModal,
	onCreditModalConsumed,
	openSeatModal,
	onSeatModalConsumed,
}) => {
	const navigate = useNavigate();
	const location = useLocation();
	const searchParams = new URLSearchParams(location.search);
	const trialCancelHandledRef = useRef(false);

	const { hasPermission } = usePermissions();
	const [showCreditModal, setShowCreditModal] = useState(false);
	const [showAgentModal, setShowAgentModal] = useState(false);
	const [moreLicenseModal, setMoreLicenseModal] = useState(false);

	const canViewPlanTab = hasPermission(PERMISSION_SLUGS.PLANS.VIEW);
	const canManagePlansBtn = hasPermission(PERMISSION_SLUGS.PLANS.MANAGE);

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

	// active addons list

	// const {
	// 	data: addonsCatalog,
	// 	// isLoading: isLoadingAddons,
	// 	// error: addonsError,
	// } = useGetAddonsCatalogQuery({ activeOnly: true });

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
	const creditsLimit = Number(sub?.limits?.creditsLimit || 0);
	const creditsPercent = Math.min((creditsUsed / creditsLimit) * 100, 100);

	const seatsUsed = Number(sub?.usage?.seatsUsed || 0);
	const seatsLimit = Number(sub?.limits?.seatLimit || 1);
	const seatsPercent = Math.min((seatsUsed / seatsLimit) * 100, 100);

	// For Manage Add-ons (from subscription payload — light info)
	const addons = sub?.addons || [];
	const additionalAgentAddon = addons.find((a: any) => a.key === "additional_agent");
	const additionalUserSeatAddon = addons.find((a: any) => a.key === "additional_user_seat");

	const additionalAgents = additionalAgentAddon?.quantity || 0;
	const additionalUserSeats = additionalUserSeatAddon?.quantity || 0;

	// Start For Trial cancel TrialPopup

	const subIdFromQuery = searchParams.get("subId");
	const reasonFromQuery = searchParams.get("reason");

	const [showTrialCancelConfirm, setShowTrialCancelConfirm] = useState(false);
	const [trialCancelSubId, setTrialCancelSubId] = useState<string | null>(null);

	const [cancelSubscription, { isLoading: isCancellingTrial }] = useCancelSubscriptionMutation();

	const handleConfirmTrialCancel = async () => {
		if (!trialCancelSubId) return;

		try {
			await cancelSubscription().unwrap();

			// clean URL
			navigate(
				{
					pathname: location.pathname,
					search: "?tab=Plan",
				},
				{ replace: true }
			);

			// modal close
			setShowTrialCancelConfirm(false);
			setTrialCancelSubId(null);

			// subscription state refresh
			await refetchSubscription();
		} catch (err: any) {
			toast.error(err?.message || "Failed to cancel trial. Please try again.");
		}
	};

	//  Just close modal (X icon)
	const handleCloseTrialModalOnly = () => {
		setShowTrialCancelConfirm(false);
		setTrialCancelSubId(null);
		// clean URL
		navigate(
			{
				pathname: location.pathname,
				search: "?tab=Plan",
			},
			{ replace: true }
		);
	};

	// Upgrade Instead
	const handleUpgradeInstead = () => {
		// close modal state
		setShowTrialCancelConfirm(false);
		setTrialCancelSubId(null);

		// clean URL
		navigate(
			{
				pathname: location.pathname,
				search: "?tab=Plan",
			},
			{ replace: true }
		);

		// then redirect based on plan
		if (currentPlanKey === "business") {
			window.open(`${envConfig.PUBLIC_URL}/calendly`, "_blank", "noopener,noreferrer");
		} else {
			navigate("/dashboard/subscription-plans");
		}
	};

	useEffect(() => {
		// wait until subscription is loaded
		if (!sub?.id) return;

		const isValidTrialCancel = subIdFromQuery && reasonFromQuery === "trial-ending" && sub.id === subIdFromQuery;

		// ✅ valid case → open popup ONLY ONCE
		if (isValidTrialCancel && !trialCancelHandledRef.current) {
			trialCancelHandledRef.current = true;
			setTrialCancelSubId(subIdFromQuery);
			setShowTrialCancelConfirm(true);
			return;
		}

		// ❌ invalid case → clean URL

		if (!isValidTrialCancel && !showTrialCancelConfirm && (subIdFromQuery || reasonFromQuery)) {
			navigate(
				{
					pathname: location.pathname,
					search: "?tab=Plan",
				},
				{ replace: true }
			);
		}
	}, [sub?.id, subIdFromQuery, reasonFromQuery, showTrialCancelConfirm, navigate, location.pathname]);

	// End For Trial cancel TrialPopup

	useEffect(() => {
		if (openCreditModal) {
			setShowCreditModal(true);
			onCreditModalConsumed?.(); // 👈 consume once
		}
	}, [openCreditModal]);

	useEffect(() => {
		if (openSeatModal) {
			setMoreLicenseModal(true);
			onSeatModalConsumed?.(); // consume once
		}
	}, [openSeatModal]);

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

	//  addons price shoulbe be dynamic

	// const addonsByKey = useMemo(() => {
	// 	if (!addonsCatalog) return {};
	// 	return addonsCatalog.reduce((acc: any, addon: any) => {
	// 		acc[addon.key] = addon;
	// 		return acc;
	// 	}, {});
	// }, [addonsCatalog]);

	// const getAddonPricing = (addonKey: string) => {
	// 	const addon = addonsByKey[addonKey];
	// 	if (!addon?.pricing?.length) return null;

	// 	// default pricing (monthly, isDefault=true)
	// 	return addon.pricing.find((p: any) => p.isDefault) ?? addon.pricing[0];
	// };

	// 🔐 allowed plan keys
	type PlanKey = "starter" | "pro" | "business";

	// 🔐 runtime guard (security + TS safe)
	const isValidPlanKey = (key: unknown): key is PlanKey => {
		return key === "starter" || key === "pro" || key === "business";
	};

	// 📄 plan description map
	const PLAN_DESCRIPTION_MAP: Record<PlanKey, string> = {
		starter: "A flexible plan for individuals and small teams.",
		pro: "Our most popular plan for small teams.",
		business: "Advanced capacity and control for larger organizations.",
	};

	// handle loading state for whole page
	if (isSubLoading) {
		return <p className="text-gray-500">Loading subscription...</p>;
	}

	if (!canViewPlanTab) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-center max-w-md mx-auto p-6">
					<div className="mb-4">
						<svg
							className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={1.5}
								d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
							/>
						</svg>
					</div>

					<h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Restricted</h2>

					<p className="text-gray-600 dark:text-gray-400">
						You don't have the necessary permissions to access this page. Please contact your administrator.
					</p>
				</div>
			</div>
		);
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
						{isValidPlanKey(currentPlanKey) ? PLAN_DESCRIPTION_MAP[currentPlanKey] : ""}
					</p>

					{/* Agents Remaining */}
					<div className="mt-6">
						<span className="text-sm font-medium text-gray-700 dark:text-gray-300">
							Agents used:{" "}
							<span
								className={`${
									agentsPercent > 85
										? "text-error-600 font-bold"
										: "font-bold text-gray-900 dark:text-white"
								}`}
							>
								{agentsUsed}/{agentsLimit}
							</span>
						</span>

						<div className="w-full bg-[#E9EAEB] dark:bg-gray-800 h-2 rounded mt-1">
							<div
								className={`h-2 rounded ${agentsPercent > 85 ? "bg-error-600" : "bg-brand-600"}`}
								style={{ width: `${agentsPercent}%` }}
							></div>
						</div>
					</div>

					{/* Credits Remaining */}
					<div className="mt-6">
						<p className="text-sm font-medium text-gray-700 dark:text-gray-300">
							Credit used:{" "}
							<span
								className={`${
									creditsPercent > 85
										? "text-error-600 font-bold"
										: "font-bold text-gray-900 dark:text-white"
								}`}
							>
								{creditsUsed.toLocaleString()}/{creditsLimit.toLocaleString()}
							</span>
						</p>

						<div className="w-full bg-[#E9EAEB] dark:bg-gray-800 h-2 rounded mt-1">
							<div
								className={`h-2 rounded ${creditsPercent > 85 ? "bg-error-600" : "bg-brand-600"}`}
								style={{ width: `${creditsPercent}%` }}
							></div>
						</div>
					</div>

					{/* Seats Remaining */}
					{(currentPlanKey === "business" || currentPlanKey === "custom") && (
						<div className="mt-6">
							<p className="text-sm font-medium text-gray-700 dark:text-gray-300">
								Seats used:{" "}
								<span
									className={`${
										seatsPercent > 85
											? "text-error-600 font-bold"
											: "font-bold text-gray-900 dark:text-white"
									}`}
								>
									{seatsUsed.toLocaleString()}/{seatsLimit.toLocaleString()}
								</span>
							</p>

							<div className="w-full bg-[#E9EAEB] dark:bg-gray-800 h-2 rounded mt-1">
								<div
									className={`h-2 rounded ${seatsPercent > 85 ? "bg-error-600" : "bg-brand-600"}`}
									style={{ width: `${seatsPercent}%` }}
								></div>
							</div>
						</div>
					)}

					{/* Upgrade Link */}
					<div className="mt-8 -mx-5">
						<div className="flex flex-wrap justify-end pt-4 px-5 border-t border-t-gray-200 dark:border-gray-700">
							{canManagePlansBtn &&
								(currentPlanKey === "business" ? (
									<a
										href={`${envConfig.PUBLIC_URL}/calendly`}
										className="link-text"
										target="_blank"
										rel="noopener noreferrer"
									>
										Upgrade plan{" "}
										<img
											src="/images/icons/arrow-up-right-blue.svg"
											alt=""
											className="h-5 w-auto"
										/>
									</a>
								) : (
									<Link to="/dashboard/subscription-plans" className="link-text">
										Upgrade plan{" "}
										<img
											src="/images/icons/arrow-up-right-blue.svg"
											alt=""
											className="h-5 w-auto"
										/>
									</Link>
								))}
						</div>
					</div>
				</div>

				{/* RIGHT — Add-ons Card */}
				{currentPlanKey !== "free" && (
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
								{canManagePlansBtn && (
									<button
										className="site-btn border-btn gray v2 sm:ml-auto lg:ml-0 xl:ml-auto min-w-40.5"
										onClick={() => setShowCreditModal(true)}
									>
										Buy More Credits
									</button>
								)}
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
								{canManagePlansBtn && (
									<button
										className="site-btn border-btn gray v2 sm:ml-auto lg:ml-0 xl:ml-auto min-w-40.5"
										onClick={() => setShowAgentModal(true)}
									>
										Add More Agents
									</button>
								)}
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

									{canManagePlansBtn && (
										<button
											className="site-btn border-btn gray v2 sm:ml-auto lg:ml-0 xl:ml-auto min-w-40.5"
											onClick={() => setMoreLicenseModal(true)}
										>
											Buy More Licenses
										</button>
									)}
								</div>
							)}
						</div>
					</div>
				)}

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
						{/* <div className="mt-8 -mx-5">
							<div className="flex flex-wrap justify-end pt-4 px-5 border-t border-t-gray-200 dark:border-gray-700"> */}
						{/* <button
									className="link-text"
									// onClick={() => {
									// 	const fullAddon = activeAddons.find((a) => a.name === "Extra Agent");
									// 	setSelectedAddon(fullAddon);
									// 	setManageAddonModalOpen(true);
									// }}
								>
									Managed add-on
									<img src="/images/icons/arrow-up-right-blue.svg" alt="" className="h-5 w-auto" />
								</button> */}
						{/* </div>
						</div> */}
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
								Total team licenses: <span className="font-bold">{additionalUserSeats}</span>
							</span>
						</div>
						{/* Upgrade Link */}
						{/* <div className="mt-8 -mx-5">
							<div className="flex flex-wrap justify-end pt-4 px-5 border-t border-t-gray-200 dark:border-gray-700"> */}
						{/* <button
									className="link-text"
									// onClick={() => {
									// 	const fullAddon = activeAddons.find((a) => a.name === "Additional User Seat");
									// 	setSelectedAddon(fullAddon);
									// 	setManageAddonModalOpen(true);
									// }}
								>
									Managed seats
									<img src="/images/icons/arrow-up-right-blue.svg" alt="" className="h-5 w-auto" />
								</button> */}
						{/* </div>
						</div> */}
					</div>
				)}
			</div>

			{/* Modals */}
			<CreditPackModal
				open={showCreditModal}
				onClose={() => {
					// 1️⃣ local modal state close
					setShowCreditModal(false);

					// 2️⃣ router state clear (IMPORTANT)
					if (location.state?.openCreditModal) {
						navigate(location.pathname, {
							replace: true,
							state: null,
						});
					}
				}}
				isPurchasing={isPurchasing}
				isRedirecting={isRedirecting}
				// pricing={getAddonPricing("credit_pack_10k")}
				onCheckout={(packs) => handlePurchaseAddons([{ addonKey: "credit_pack_10k", quantity: packs }])}
			/>

			<AddExtraAgentModal
				open={showAgentModal}
				onClose={() => setShowAgentModal(false)}
				isPurchasing={isPurchasing}
				isRedirecting={isRedirecting}
				// pricing={getAddonPricing("additional_agent")}
				onCheckout={(qty) => handlePurchaseAddons([{ addonKey: "additional_agent", quantity: qty }])}
			/>

			<AddAdditionalSeatModal
				open={moreLicenseModal}
				onClose={() => {
					// 1️⃣ local modal state close
					setMoreLicenseModal(false);

					// 2️⃣ router state clear (IMPORTANT)
					if (location.state?.openSeatModal) {
						navigate(location.pathname, {
							replace: true,
							state: null,
						});
					}
				}}
				isPurchasing={isPurchasing}
				isRedirecting={isRedirecting}
				// pricing={getAddonPricing("additional_user_seat")}
				onCheckout={(qty) => handlePurchaseAddons([{ addonKey: "additional_user_seat", quantity: qty }])}
			/>

			<ManageSingleAddonModal
				open={manageAddonModalOpen}
				onClose={() => setManageAddonModalOpen(false)}
				addon={selectedAddon}
				onCancel={handleCancelSingleAddon}
				isCancelling={isCancelling}
			/>

			<TrialCancelConfirmModal
				open={showTrialCancelConfirm}
				onClose={handleCloseTrialModalOnly}
				onUpgrade={handleUpgradeInstead}
				onConfirm={handleConfirmTrialCancel}
				isCancelling={isCancellingTrial}
			/>
		</div>
	);
};

export default PlanTab;
