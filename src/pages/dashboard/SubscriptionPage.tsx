import React from "react";
import { CircularProgress } from "@mui/material";
import { Link } from "react-router-dom";

import {
	useGetCreditsQuery,
	useGetCurrentSubscriptionQuery,
	useGetPlansCatalogQuery,
	useGetBillingTransactionsQuery,
	useGetAddonsCatalogQuery,
	useGetPlanByKeyQuery,
	usePurchaseAddonsMutation,
} from "@/store/api/subscriptionApi";
import InvoiceHistoryModal from "./Subscriber/components/InvoiceHistoryModal";
import AddOnModal from "./Subscriber/components/AddOnModal";
import ManageAddonsModal from "@/components/billing/ManageAddonsModal";
import { toast } from "react-toastify";
import { getBillingSuccessUrl, getBillingCancelUrl } from "@/configs/env";

interface AddonSelection {
	selected: boolean;
	quantity: number;
}

const SubscriptionPage: React.FC = () => {
	const { isLoading: isLoadingCredits } = useGetCreditsQuery();
	const { data: currentSubscription, isLoading: isLoadingSubscription } = useGetCurrentSubscriptionQuery();
	const { isLoading: isLoadingPlans, data: plansCatalog } = useGetPlansCatalogQuery();

	const {
		data: billingTransactions,
		isLoading: isLoadingTransactions,
		error: transactionsError,
	} = useGetBillingTransactionsQuery(undefined, { skip: !currentSubscription });

	// Add-ons data
	const {
		data: addonsCatalog,
		isLoading: isLoadingAddons,
		error: addonsError,
	} = useGetAddonsCatalogQuery({ activeOnly: true });

	// Modal states
	const [invoiceHistoryModalOpen, setInvoiceHistoryModalOpen] = React.useState(false);
	const handleOpenInvoiceHistoryModal = React.useCallback(() => setInvoiceHistoryModalOpen(true), []);
	const handleCloseInvoiceHistoryModal = React.useCallback(() => setInvoiceHistoryModalOpen(false), []);

	const [addonsModalOpen, setAddonsModalOpen] = React.useState(false);
	const handleOpenAddonsModal = () => setAddonsModalOpen(true);
	const handleCloseAddonsModal = () => {
		setAddonsModalOpen(false);
		setSelectedAddons({});
	};

	const [manageAddonsOpen, setManageAddonsOpen] = React.useState(false);
	const handleOpenManageAddons = () => setManageAddonsOpen(true);
	const handleCloseManageAddons = () => setManageAddonsOpen(false);

	// Addon Logic
	const [selectedAddons, setSelectedAddons] = React.useState<Record<string, AddonSelection>>({});
	const [purchaseAddons, { isLoading: isPurchasing }] = usePurchaseAddonsMutation();

	const currentPlanKey = currentSubscription?.subscription?.planKey;

	const {
		data: planDetails,
		isLoading: isLoadingPlanDetails,
		error: planDetailsError,
	} = useGetPlanByKeyQuery({ planKey: currentPlanKey || "" }, { skip: !currentPlanKey || !addonsModalOpen });

	// Helper functions for AddOnModal
	const isAddonPurchased = React.useCallback(
		(addonKey: string): boolean => {
			return currentSubscription?.subscription?.addons?.some((addon: any) => addon.key === addonKey) || false;
		},
		[currentSubscription]
	);

	const getAddonQuantityRestrictions = React.useCallback((addonKey: string) => {
		const restrictions: Record<string, { maxQuantity: number; defaultQuantity: number }> = {
			view_logs_addon: { maxQuantity: 1, defaultQuantity: 1 },
		};
		return restrictions[addonKey] || { maxQuantity: 999, defaultQuantity: 1 };
	}, []);

	const handleAddonChange = (addonKey: string, field: "selected" | "quantity", value: boolean | number) => {
		const restrictions = getAddonQuantityRestrictions(addonKey);
		const isPurchased = isAddonPurchased(addonKey);

		setSelectedAddons((prev: Record<string, AddonSelection>) => ({
			...prev,
			[addonKey]: {
				selected: prev[addonKey]?.selected || false,
				quantity: prev[addonKey]?.quantity || 0,
				[field]: value,
				...(field === "selected" && !value ? { quantity: 0 } : {}),
				...(field === "selected" && value && (!prev[addonKey] || prev[addonKey].quantity === 0)
					? { quantity: restrictions.defaultQuantity }
					: {}),
				...(field === "quantity" && typeof value === "number"
					? {
							quantity:
								addonKey === "view_logs_addon" && !isPurchased
									? Math.min(Math.max(value, 0), restrictions.maxQuantity)
									: Math.max(value, 0),
						}
					: {}),
			},
		}));
	};

	const handlePurchaseAddons = async () => {
		try {
			const lines = (Object.entries(selectedAddons) as [string, AddonSelection][])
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
				successUrl: `${getBillingSuccessUrl()}?successTitle=${encodeURIComponent(
					"Addon purchase successful"
				)}&successDescription=${encodeURIComponent(
					"Your addon has been successfully purchased. You can now start using it."
				)}`,
				cancelUrl: getBillingCancelUrl(),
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

	// ---------------------------
	// Hooks must be called unconditionally here
	// ---------------------------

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
					<h2 className="text-2xl font-semibold mb-6">Current Plan</h2>

					<div className="max-w-2xl mx-auto">
						<div className="wh-box text-left">
							{Number(currentSubscription?.subscription?.addons?.length) > 0 && (
								<div className="flex justify-end mt-4">
									<button onClick={handleOpenManageAddons} className="site-btn">
										Manage Add-ons
									</button>
								</div>
							)}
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
										text={`${currentSubscription.subscription.usage?.agentsUsed || 0} / ${currentSubscription.subscription.limits.agentLimit || 0} Premium AI Agent${
											(currentSubscription.subscription.limits.agentLimit || 0) > 1 ? "s" : ""
										}`}
									/>
									<FeatureItem
										text={`${parseFloat(String(currentSubscription.subscription.usage?.creditsUsed || "0")).toLocaleString()} / ${parseFloat(
											String(currentSubscription.subscription.limits.creditsLimit || "0")
										).toLocaleString()} Credits Used`}
									/>
									<FeatureItem
										text={`${currentSubscription.subscription.usage?.templatesUsed || 0} / ${currentSubscription.subscription.limits.templateLimit || "Unlimited"} Knowledge Templates`}
									/>

									{/* Render public features from the catalog for the current plan */}
									{plansCatalog
										?.find((p) => p.key === currentSubscription.subscription.planKey)
										?.publicFeatures?.map((feature, idx) => (
											<FeatureItem key={`feature-${idx}`} text={feature} />
										))}

									{/* Fallback features if none are found in catalog */}
									{!plansCatalog?.find((p) => p.key === currentSubscription.subscription.planKey)
										?.publicFeatures &&
										currentSubscription.subscription.features?.map((f: string, idx: number) => (
											<FeatureItem key={`sub-feature-${idx}`} text={f.replace(/_/g, " ")} />
										))}
								</div>
							</div>
						</div>

						<div className="flex flex-wrap justify-between mt-8 gap-3">
							<Link to="/dashboard/subscription-plans" className="site-btn flex-1">
								Upgrade
							</Link>
							<button onClick={handleOpenAddonsModal} className="site-btn flex-1">
								Add Add-ons
							</button>
							<button
								onClick={handleOpenInvoiceHistoryModal}
								className="site-btn sm:flex-1 w-full sm:w-auto"
							>
								View Invoice History
							</button>
						</div>

						{/* Modals */}
						<InvoiceHistoryModal
							invoiceHistoryModalOpen={invoiceHistoryModalOpen}
							handleCloseInvoiceHistoryModal={handleCloseInvoiceHistoryModal}
							isLoadingTransactions={isLoadingTransactions}
							transactionsError={transactionsError}
							billingTransactions={billingTransactions}
							formatDate={formatDate}
						/>

						<AddOnModal
							addonsModalOpen={addonsModalOpen}
							handleCloseAddonsModal={handleCloseAddonsModal}
							upgradeFlowStep={null}
							currentPlanChange={null}
							plansCatalog={plansCatalog}
							isLoadingAddons={isLoadingAddons}
							isPurchasing={isPurchasing}
							templateStates={{}}
							handlePurchaseAddons={handlePurchaseAddons}
							planDetails={planDetails}
							addonsCatalog={addonsCatalog}
							isLoadingPlanDetails={isLoadingPlanDetails}
							addonsError={addonsError}
							planDetailsError={planDetailsError}
							isAddonPurchased={isAddonPurchased}
							handleAddonChange={handleAddonChange}
							getAddonQuantityRestrictions={getAddonQuantityRestrictions}
							selectedAddons={selectedAddons}
							setSelectedAddons={setSelectedAddons}
						/>

						<ManageAddonsModal open={manageAddonsOpen} onClose={handleCloseManageAddons} />
					</div>
				</div>
			)}
		</div>
	);
};

export default SubscriptionPage;
