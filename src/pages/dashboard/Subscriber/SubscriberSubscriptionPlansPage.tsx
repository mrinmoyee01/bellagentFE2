import * as React from "react";
import { Avatar, CircularProgress } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import AddOnModal from "./components/AddOnModal";
import TemplateSelectionModal from "./components/TemplateSelectionModal";
import InvoiceHistoryModal from "./components/InvoiceHistoryModal";
import NotificationModal from "./components/NotificationModal";
import AgentsSelectionDialog from "./components/AgentsSelectionDialog";
import DeleteAccountStepModal from "./components/DeleteAccountStepModal";
import DeleteAccountFinalModal from "./components/DeleteAccountFinalModal";
import SubscriptionConfirmationModal from "./components/SubscriptionConfirmationModal";
import UpcomingChangesModal from "./components/UpcomingChangesModal";

import {
	useGetCurrentSubscriptionQuery,
	useGetPlansCatalogQuery,
	useGetCreditsQuery,
	useGetAddonsCatalogQuery,
	useGetPlanByKeyQuery,
	usePurchaseAddonsMutation,
	useCancelSubscriptionMutation,
	useChangePlanMutation,
	useRestartPlanMutation,
	useGetBillingTransactionsQuery,
	useGetTemplatesForSubscriptionQuery,
	useGetSelectedTemplatesQuery,
	useCheckoutIntentMutation,
	useCheckoutResolveMutation,
	// Removed AgentContinuityPayload since we're not using add-ons during upgrades
	// type AgentContinuityPayload,
} from "@/store/api/subscriptionApi";
import { useDeleteAccountMutation, useGetMeQuery } from "@/store/api/authApi";
import { performLogout } from "@/store/authHelpers";
import { useGetAiAgentsQuery } from "@/store/api/aiAgentApi";
import type { iAiAgent } from "@/types/aiAgentTypes";
import type { RootState } from "@/store/store";
import ManageAddonsModal from "@/components/billing/ManageAddonsModal";
import {
	getBillingSuccessUrl,
	getBillingCancelUrl,
	getDashboardBillingSuccessUrl,
	getDashboardBillingCancelUrl,
} from "@/configs/env";
// import { Table } from "lucide-react";

// type Plan = {
// 	key: string;
// 	name: string;
// 	subtitle?: string | null;
// 	trialFirstForFirstTime: boolean;
// 	defaultTemplateLimit?: number | null;
// 	// ... other fields from your response
// };

interface AddonSelection {
	selected: boolean;
	quantity: number;
}

const Subscription = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const user = useSelector((state: RootState) => state.auth.user);
	const [searchParams, setSearchParams] = useSearchParams();
	// Removed unused variables: anchorEl, open, userDropdownClick, handleClose, anchorEl1, open1, handleClick1, handleClose1

	// Modal states
	const [addonsModalOpen, setAddonsModalOpen] = React.useState(false);
	const handleOpenAddonsModal = () => setAddonsModalOpen(true);
	const handleCloseAddonsModal = () => {
		setAddonsModalOpen(false);
		if (upgradeFlowStep === "addons") {
			setUpgradeFlowStep(null);
			setCurrentPlanChange(null);
			setTemplateStates({});
			setSelectedAddons({});
		}
	};

	const [manageAddonsOpen, setManageAddonsOpen] = React.useState(false);

	const handleOpenManageAddons = () => setManageAddonsOpen(true);
	const handleCloseManageAddons = () => setManageAddonsOpen(false);

	// Invoice History modal states
	const [invoiceHistoryModalOpen, setInvoiceHistoryModalOpen] = React.useState(false);
	const handleOpenInvoiceHistoryModal = () => setInvoiceHistoryModalOpen(true);
	const handleCloseInvoiceHistoryModal = () => setInvoiceHistoryModalOpen(false);

	const [upcomingModalOpen, setUpcomingModalOpen] = React.useState(false);
	const handleOpenUpcomingModal = () => setUpcomingModalOpen(true);
	const handleCloseUpcomingModal = () => setUpcomingModalOpen(false);

	// Confirmation modal states
	const [confirmModalOpen, setConfirmModalOpen] = React.useState(false);
	const [confirmModalData, setConfirmModalData] = React.useState<{
		title: string;
		message: string;
		confirmText: string;
		onConfirm: () => void;
		type: "warning" | "error" | "info";
	} | null>(null);

	// Notification modal states
	const [notificationModalOpen, setNotificationModalOpen] = React.useState(false);
	const [notificationModalData, setNotificationModalData] = React.useState<{
		title: string;
		message: string;
		type: "success" | "error" | "warning" | "info";
	} | null>(null);

	const showConfirmModal = React.useCallback((data: typeof confirmModalData) => {
		setConfirmModalData(data);
		setConfirmModalOpen(true);
	}, []);

	const showNotificationModal = React.useCallback((data: typeof notificationModalData) => {
		setNotificationModalData(data);
		setNotificationModalOpen(true);
	}, []);

	const handleConfirmModalClose = () => {
		setConfirmModalOpen(false);
		setConfirmModalData(null);
	};

	const handleNotificationModalClose = () => {
		setNotificationModalOpen(false);
		setNotificationModalData(null);
	};

	const handleConfirmAction = () => {
		if (confirmModalData?.onConfirm) {
			confirmModalData.onConfirm();
		}
		handleConfirmModalClose();
	};

	// Addon selection state
	const [selectedAddons, setSelectedAddons] = React.useState<Record<string, AddonSelection>>({});

	// Template management state
	const [templateStates, setTemplateStates] = React.useState<Record<string, "KEEP" | "DROP" | "ADD" | "NONE">>({});
	const [templateModalOpen, setTemplateModalOpen] = React.useState(false);
	const [currentPlanChange, setCurrentPlanChange] = React.useState<{
		targetPlanKey: string;
		cadence: "monthly" | "annual";
		changeType: "upgrade" | "downgrade" | "reactivate";
	} | null>(null);

	// Enhanced upgrade/downgrade flow state
	const [upgradeFlowStep, setUpgradeFlowStep] = React.useState<"templates" | "addons" | "agents" | null>(null);

	// Billing cadence state
	const [billingCadence, setBillingCadence] = React.useState<"monthly" | "annual">("monthly");

	// Initial selection flags
	const [isInitialSelection, setIsInitialSelection] = React.useState(false);
	const [isTrialFlow, setIsTrialFlow] = React.useState(false);

	// Delete Account state

	const [open, setOpen] = React.useState(false);
	const [step, setStep] = React.useState<"reason" | "password">("reason");
	const [reason, setReason] = React.useState("");
	const [password, setPassword] = React.useState("");
	const [reasonError, setReasonError] = React.useState(false);

	const [deleteInfo, setDeleteInfo] = React.useState<any>(null);
	const [openConfirmDialog, setOpenConfirmDialog] = React.useState(false);
	const [isDelete, setIsDelete] = React.useState(false);

	// API Hooks - Call useGetMeQuery first
	const { data: meData, isLoading: isLoadingMe, error: meError } = useGetMeQuery();

	// Other API calls only after useGetMeQuery succeeds
	const {
		data: currentSubscription,
		isLoading: isLoadingSubscription,
		error: subscriptionError,
	} = useGetCurrentSubscriptionQuery(undefined, {
		skip: isLoadingMe || !!meError || !meData,
	});
	const {
		data: plansCatalog,
		isLoading: isLoadingPlans,
		error: plansError,
	} = useGetPlansCatalogQuery(undefined, {
		skip: isLoadingMe || !!meError || !meData,
	});
	const {
		data: credits,
		isLoading: isLoadingCredits,
		error: creditsError,
	} = useGetCreditsQuery(undefined, {
		skip: isLoadingMe || !!meError || !meData,
	});

	const {
		data: addonsCatalog,
		isLoading: isLoadingAddons,
		error: addonsError,
	} = useGetAddonsCatalogQuery(
		{ activeOnly: true },
		{
			skip: isLoadingMe || !!meError || !meData,
		}
	);
	// Only fetch billing transactions when useGetMeQuery succeeds and subscription exists
	const {
		data: billingTransactions,
		isLoading: isLoadingTransactions,
		error: transactionsError,
	} = useGetBillingTransactionsQuery(undefined, {
		skip: isLoadingMe || !!meError || !meData || !currentSubscription?.subscription,
	});
	const {
		data: templatesData,
		isLoading: isLoadingTemplates,
		error: templatesError,
	} = useGetTemplatesForSubscriptionQuery(undefined, {
		skip: isLoadingMe || !!meError || !meData,
	});
	const {
		data: selectedTemplatesData,
		isLoading: isLoadingSelectedTemplates,
		error: selectedTemplatesError,
	} = useGetSelectedTemplatesQuery(undefined, {
		skip: isLoadingMe || !!meError || !meData,
	});

	// Get plan details for addon services modal
	const currentPlanKey = currentSubscription?.subscription?.planKey;
	const targetPlanKey = currentPlanChange?.targetPlanKey;

	// For upgrade flow, get target plan details; otherwise get current plan details
	const planKeyForAddons = upgradeFlowStep === "addons" ? targetPlanKey : currentPlanKey;

	// ===== AGENT SELECTION (only when over selected plan limit) =====
	const [agentsModalOpen, setAgentsModalOpen] = React.useState(false);
	const [keepAgentIds, setKeepAgentIds] = React.useState<Set<string>>(new Set());
	const [pendingPlanChange, setPendingPlanChange] = React.useState<{
		targetPlanKey: string;
		cadence: "monthly" | "annual";
		changeType: "upgrade" | "downgrade" | "reactivate";
		addonLines: { addonKey: string; quantity: number }[];
	} | null>(null);
	const { data: allAgentsPaged } = useGetAiAgentsQuery({ page: 1, limit: 1000 });
	const allAgents: iAiAgent[] = allAgentsPaged?.data ?? [];
	// const [softDeleteAgents, { isLoading: isSoftDeleting }] = useSoftDeleteAgentsMutation();
	const isSoftDeleting = false; // keep prop satisfied for dialog UI

	const currentAgentsUsed = currentSubscription?.subscription?.usage?.agentsUsed || 0;
	const getPlanByKey = (key?: string | null) => (plansCatalog || []).find((p) => p.key === key);
	const selectedPlan = getPlanByKey(targetPlanKey || null);
	const selectedPlanAgentLimit = selectedPlan?.defaultAgentLimit ?? null;
	const isAgentLimitUnlimited = selectedPlanAgentLimit === null;

	const {
		data: planDetails,
		isLoading: isLoadingPlanDetails,
		error: planDetailsError,
	} = useGetPlanByKeyQuery({ planKey: planKeyForAddons || "" }, { skip: !planKeyForAddons || !addonsModalOpen });

	// API Mutations
	const [purchaseAddons, { isLoading: isPurchasing }] = usePurchaseAddonsMutation();
	const [cancelSubscription, { isLoading: isCancelling }] = useCancelSubscriptionMutation();
	const [changePlan, { isLoading: isChangingPlan }] = useChangePlanMutation();
	const [restartPlan, { isLoading: isRestartingPlan }] = useRestartPlanMutation();
	const [checkoutIntent, { isLoading: isCreatingIntent }] = useCheckoutIntentMutation();
	const [checkoutResolve, { isLoading: isResolvingCheckout }] = useCheckoutResolveMutation();

	// Delete API Hooks
	const [deleteAccount, { isLoading: isDeleteLoad }] = useDeleteAccountMutation();

	// Helper functions
	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	/* const handleSelectPlan = (p: Plan) => {
		setUserSelectedPlan(p);
		if (p.trialFirstForFirstTime) {
			// Show "Enjoy 7 days trial..." message
			setShowTrialConfirm(true);
		} else {
			// go to template selection directly
			openTemplatePicker();
		}
	}; */

	/* const openTemplatePicker = () => {
		// your existing modal/page for templates
		// Ensure user can select up to `templatesLimit` templates
	}; */

	/* const onConfirmTrial = () => {
		setShowTrialConfirm(false);
		openTemplatePicker();
	}; */

	/* const onProceedToCheckout = async () => {
		if (!userSelectedPlan) return;
		// If you need to attach the chosen template ids, include them in your backend request model (if supported).
		const res = await checkoutPlan({
			planKey: userSelectedPlan.key,
			cadence: "monthly", // or control with your UI
			successUrl: getDashboardBillingSuccessUrl(),
			cancelUrl: getDashboardBillingCancelUrl(),
		}).unwrap();

		window.location.href = res.url; // send to Stripe checkout
	}; */

	// Determine if plan change is upgrade or downgrade
	const getPlanChangeType = React.useCallback(
		(currentPlan: any, targetPlan: any): "upgrade" | "downgrade" | "same" | "reactivate" => {
			if (!currentPlan || !targetPlan) return "same";

			// If subscription is canceled, treat same plan as reactivation
			if (currentSubscription?.subscription?.status === "canceled" && currentPlan.key === targetPlan.key) {
				return "reactivate";
			}

			const currentSortOrder = currentPlan.sortOrder || 0;
			const targetSortOrder = targetPlan.sortOrder || 0;

			if (targetSortOrder > currentSortOrder) return "upgrade";
			if (targetSortOrder < currentSortOrder) return "downgrade";
			return "same";
		},
		[currentSubscription?.subscription?.status]
	);

	const getCurrentPlan = React.useCallback(() => {
		if (!currentSubscription?.subscription || !plansCatalog) return null;
		return plansCatalog.find((plan) => plan.key === currentSubscription?.subscription?.planKey);
	}, [currentSubscription?.subscription, plansCatalog]);

	const getTargetPlan = React.useCallback(
		(planKey: string) => {
			if (!plansCatalog) return null;
			return plansCatalog.find((plan) => plan.key === planKey);
		},
		[plansCatalog]
	);

	const getInitials = (fullName: string) => {
		if (!fullName) return "";
		const names = fullName.split(" ").filter((_n, i) => i < 2);
		return names.map((name) => name.charAt(0).toUpperCase()).join("");
	};

	// Helper function to get current plan details (available for future use)
	// const getCurrentPlanDetails = () => {
	//     if (!currentSubscription?.subscription || !plansCatalog) return null;
	//     return plansCatalog.find(plan => plan.key === currentSubscription?.subscription?.planKey);
	// };

	// Check if addon is already purchased
	const isAddonPurchased = (addonKey: string): boolean => {
		return currentSubscription?.subscription?.addons?.some((addon) => addon.key === addonKey) || false;
	};

	// Get addon quantity restrictions
	const getAddonQuantityRestrictions = (addonKey: string) => {
		const restrictions: Record<string, { maxQuantity: number; defaultQuantity: number }> = {
			view_logs_addon: { maxQuantity: 1, defaultQuantity: 1 },
			// Add more restrictions as needed
		};
		return restrictions[addonKey] || { maxQuantity: 999, defaultQuantity: 1 };
	};

	// Handle addon selection
	const handleAddonChange = (addonKey: string, field: "selected" | "quantity", value: boolean | number) => {
		const restrictions = getAddonQuantityRestrictions(addonKey);
		const isPurchased = isAddonPurchased(addonKey);

		setSelectedAddons((prev: Record<string, AddonSelection>) => ({
			...prev,
			[addonKey]: {
				selected: prev[addonKey]?.selected || false,
				quantity: prev[addonKey]?.quantity || 0,
				[field]: value,
				// If unchecking, reset quantity to 0
				...(field === "selected" && !value ? { quantity: 0 } : {}),
				// If checking, set to appropriate default quantity
				...(field === "selected" && value && (!prev[addonKey] || prev[addonKey].quantity === 0)
					? { quantity: restrictions.defaultQuantity }
					: {}),
				// Enforce max quantity limit only for View Logs if not purchased, otherwise no limit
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

	// Handle addon purchase
	const handlePurchaseAddons = async () => {
		// In plan-change flow: build next steps, then Agents -> Confirmation
		if (upgradeFlowStep) {
			const { targetPlanKey, cadence, changeType } = currentPlanChange || {};
			if (!targetPlanKey || !cadence || !changeType) return;

			const addonLines = (Object.entries(selectedAddons) as [string, AddonSelection][])
				.filter(([, addon]) => addon.selected && addon.quantity > 0)
				.map(([addonKey, addon]) => ({ addonKey, quantity: addon.quantity }));

			setAddonsModalOpen(false);
			setUpgradeFlowStep(null);

			// First-time checkout (no subscription): go straight to final confirmation (no agents step)
			if (user?.role === "subscriber" && currentSubscription?.subscription === null) {
				const planName = getTargetPlan(targetPlanKey)?.name || targetPlanKey;
				let message = `Are you sure you want to update your plan to ${planName}?`;
				const addedTemplatesCount = Object.values(templateStates).filter((s) => s === "ADD").length;
				if (addedTemplatesCount > 0) {
					message += ` (${addedTemplatesCount} Template${addedTemplatesCount > 1 ? "s" : ""})`;
				}
				if (addonLines.length > 0) {
					message += ` (${addonLines.length} Addon${addonLines.length > 1 ? "s" : ""})`;
				}
				showConfirmModal({
					title: "Confirm Plan Update",
					message,
					confirmText: "Proceed to Checkout",
					type: "info",
					onConfirm: async () => {
						try {
							const successUrl = getDashboardBillingSuccessUrl();
							const cancelUrl = getDashboardBillingCancelUrl();
							const selectedTemplates = Object.entries(templateStates).filter(([, s]) => s === "ADD");
							const intentPayload: any = { planKey: targetPlanKey, cadence, successUrl, cancelUrl };

							// For pro and business plans, send all available template IDs
							if (targetPlanKey === "pro" || targetPlanKey === "business") {
								if (templatesData && templatesData.length > 0) {
									intentPayload.preselectedTemplateIds = templatesData.map(
										(template: any) => template.id
									);
								}
							} else if (selectedTemplates.length > 0) {
								intentPayload.preselectedTemplateIds = selectedTemplates.map(
									([templateId]) => templateId
								);
							}
							const { intentId } = await checkoutIntent(intentPayload).unwrap();
							const resolveResponse = await checkoutResolve({ intentId, successUrl, cancelUrl }).unwrap();
							if (resolveResponse?.stripeCheckoutSessionUrl) {
								window.location.href = resolveResponse.stripeCheckoutSessionUrl;
							}
						} catch (error) {
							console.error("Failed to process first-time checkout:", error);
							toast.error("Failed to process checkout. Please try again.");
						}
					},
				});
				return;
			}

			// Existing subscription: if agent pruning needed, open Agents step first; else show final confirmation directly
			const planChange = { targetPlanKey, cadence, changeType, addonLines };
			if (mustRunAgentsStep()) {
				openAgentsSelection(planChange);
			} else {
				const planName = getTargetPlan(targetPlanKey)?.name || targetPlanKey;
				let message = `Are you sure you want to update your plan to ${planName}?`;
				const addedTemplatesCount = Object.values(templateStates).filter((s) => s === "ADD").length;
				if (addedTemplatesCount > 0) {
					message += ` (${addedTemplatesCount} Template${addedTemplatesCount > 1 ? "s" : ""})`;
				}
				if (addonLines.length > 0) {
					message += ` (${addonLines.length} Addon${addonLines.length > 1 ? "s" : ""})`;
				}
				showConfirmModal({
					title: "Confirm Plan Update",
					message,
					confirmText: "Update Plan",
					type: "info",
					// Skip add-ons during upgrade/downgrade - use regular plan change instead
					// onConfirm: () => performPlanChangeWithAddons(targetPlanKey, cadence, changeType, addonLines),
					onConfirm: () => performPlanChange(targetPlanKey, cadence, changeType),
				});
			}
			return;
		}

		// Original addon purchase logic for standalone purchases
		try {
			const lines = (Object.entries(selectedAddons) as [string, AddonSelection][])
				.filter(([, addon]) => addon.selected && addon.quantity > 0)
				.map(([addonKey, addon]) => ({
					addonKey,
					quantity: addon.quantity,
				}));

			if (lines.length === 0) {
				showNotificationModal({
					title: "No Add-ons Selected",
					message: "Please select at least one add-on before proceeding.",
					type: "warning",
				});
				return;
			}

			const response = await purchaseAddons({
				lines,
				successUrl: getBillingSuccessUrl(),
				cancelUrl: getBillingCancelUrl(),
			}).unwrap();

			// Redirect to checkout URL
			if (response.stripeCheckoutSessionUrl) {
				window.location.href = response.stripeCheckoutSessionUrl;
			}
		} catch (error) {
			console.error("Failed to purchase addons:", error);
			showNotificationModal({
				title: "Purchase Failed",
				message: "Failed to purchase add-ons. Please try again.",
				type: "error",
			});
		}
	};

	// Handle subscription cancellation
	const handleCancelSubscription = async () => {
		showConfirmModal({
			title: "Cancel Subscription",
			message: "Are you sure you want to cancel your subscription? This action cannot be undone.",
			confirmText: "Cancel Subscription",
			type: "warning",
			onConfirm: performCancelSubscription,
		});
	};

	const performCancelSubscription = async () => {
		try {
			await cancelSubscription().unwrap();
			showNotificationModal({
				title: "Subscription Cancelled",
				message: "Your subscription has been cancelled successfully.",
				type: "success",
			});
			// Refresh the subscription data after a short delay
			setTimeout(() => {
				window.location.reload();
			}, 2000);
		} catch (error) {
			console.error("Failed to cancel subscription:", error);
			showNotificationModal({
				title: "Cancellation Failed",
				message: "Failed to cancel subscription. Please try again.",
				type: "error",
			});
		}
	};

	// Handle plan change (upgrade/downgrade) or initial selection
	const handlePlanChange = React.useCallback(
		async (targetPlanKey: string, cadence: "monthly" | "annual" = "monthly") => {
			try {
				const currentPlan = getCurrentPlan();
				const targetPlan = getTargetPlan(targetPlanKey);

				// If the user has no current subscription yet, treat this as initial selection
				if (!currentSubscription?.subscription) {
					// For subscribers with null subscription, show confirmation then directly create intent without showing addons
					// BUT exclude starter plan which should go through template selection
					if (user?.role === "subscriber" && targetPlanKey !== "starter") {
						const planName = targetPlan?.name || targetPlanKey;
						const isTrialPlan = targetPlan?.trialFirstForFirstTime;

						showConfirmModal({
							title: isTrialPlan ? "Start Free Trial" : "Confirm Plan Purchase",
							message: isTrialPlan
								? `Start your 7-day free trial for the ${planName} plan. After the trial, your subscription will begin.`
								: `Are you sure you want to purchase the ${planName} plan?`,
							confirmText:
								isCreatingIntent || isResolvingCheckout
									? "Processing..."
									: isTrialPlan
										? "Start Trial"
										: "Proceed to Checkout",
							type: "info",
							onConfirm: async () => {
								try {
									const successUrl = getDashboardBillingSuccessUrl();
									const cancelUrl = getDashboardBillingCancelUrl();

									// Create intent payload for direct purchase
									const intentPayload: any = {
										planKey: targetPlanKey,
										cadence,
										successUrl,
										cancelUrl,
									};

									// For pro and business plans, send all available template IDs
									if (targetPlanKey === "pro" || targetPlanKey === "business") {
										if (templatesData && templatesData.length > 0) {
											intentPayload.preselectedTemplateIds = templatesData.map(
												(template: any) => template.id
											);
										}
									}

									// Create checkout intent directly
									const intentResponse = await checkoutIntent(intentPayload).unwrap();
									const { intentId } = intentResponse;

									// Resolve checkout with intent ID and URLs
									const resolveResponse = await checkoutResolve({
										intentId,
										successUrl,
										cancelUrl,
									}).unwrap();

									// Redirect to Stripe checkout directly
									if (resolveResponse?.stripeCheckoutSessionUrl) {
										window.location.href = resolveResponse.stripeCheckoutSessionUrl;
									}
								} catch (error) {
									console.error("Failed to create direct checkout:", error);
									showNotificationModal({
										title: "Checkout Failed",
										message: "Failed to process checkout. Please try again.",
										type: "error",
									});
								}
							},
						});
						return;
					}

					setIsInitialSelection(true);
					setCurrentPlanChange({ targetPlanKey, cadence, changeType: "upgrade" });

					// Check if plan has unlimited templates (defaultTemplateLimit is null)
					if (targetPlan?.defaultTemplateLimit === null) {
						// For unlimited template plans, include all available templates
						if (templatesData && templatesData.length > 0) {
							const allTemplateStates: Record<string, "KEEP" | "ADD"> = {};

							// Get user's currently selected templates
							const currentTemplateIds = new Set(
								selectedTemplatesData?.templates?.map((t: any) => t.id) || []
							);

							templatesData.forEach((template: any) => {
								// Use KEEP for existing templates, ADD for new ones
								allTemplateStates[template.id] = currentTemplateIds.has(template.id) ? "KEEP" : "ADD";
							});
							setTemplateStates(allTemplateStates);
						}

						// Skip template modal for unlimited template plans, go directly to confirmation
						// Skip add-ons during upgrade/downgrade - they should be managed separately
						// setIsTrialFlow(targetPlan?.trialFirstForFirstTime || false);
						// setUpgradeFlowStep("addons");
						// setAddonsModalOpen(true);

						// Show final confirmation directly
						const planName = targetPlan?.name || targetPlanKey;
						showConfirmModal({
							title: "Confirm Plan Purchase",
							message: `Are you sure you want to purchase the ${planName} plan?`,
							confirmText: "Proceed to Checkout",
							type: "info",
							onConfirm: async () => {
								try {
									const successUrl = getDashboardBillingSuccessUrl();
									const cancelUrl = getDashboardBillingCancelUrl();
									const intentPayload: any = {
										planKey: targetPlanKey,
										cadence,
										successUrl,
										cancelUrl,
									};

									// For pro and business plans, send all available template IDs
									if (targetPlanKey === "pro" || targetPlanKey === "business") {
										if (templatesData && templatesData.length > 0) {
											intentPayload.preselectedTemplateIds = templatesData.map(
												(template: any) => template.id
											);
										}
									}
									const { intentId } = await checkoutIntent(intentPayload).unwrap();
									const resolveResponse = await checkoutResolve({
										intentId,
										successUrl,
										cancelUrl,
									}).unwrap();
									if (resolveResponse?.stripeCheckoutSessionUrl) {
										window.location.href = resolveResponse.stripeCheckoutSessionUrl;
									}
								} catch (error) {
									console.error("Failed to process checkout:", error);
									toast.error("Failed to process checkout. Please try again.");
								}
							},
						});
						return;
					}

					// For plans with template limits, show template selection
					// For starter plan trial (new users only), filter templates to show only starter-appropriate templates
					if (targetPlan?.key === "starter" && targetPlan?.trialFirstForFirstTime) {
						// Clear template states - no pre-selection for starter plan trial
						setTemplateStates({});

						// For starter plan trial, open template selection modal first, then show trial confirmation
						setIsTrialFlow(true);
						setTemplateModalOpen(true);
					} else if (targetPlan?.trialFirstForFirstTime) {
						// Other plans with trial
						showConfirmModal({
							title: "Free Trial Available",
							message: "Enjoy 7 days trial. After that your plan will start",
							confirmText: "Continue",
							type: "info",
							onConfirm: () => {
								setIsTrialFlow(true);
								setTemplateModalOpen(true);
							},
						});
					} else {
						// Non-trial initial selection: user must buy the plan for the first time
						setIsTrialFlow(false);
						setTemplateModalOpen(true);
					}
					return;
				}

				// Existing flow for upgrade/downgrade/reactivate
				const changeType = getPlanChangeType(currentPlan, targetPlan);

				if (changeType === "same") {
					showNotificationModal({
						title: "Same Plan",
						message: "You are already on this plan.",
						type: "info",
					});
					return;
				}

				// Set current plan change context for template selection
				setCurrentPlanChange({
					targetPlanKey,
					cadence,
					changeType,
				});

				// For upgrades or downgrades, check if target plan has unlimited templates
				if (changeType === "upgrade" || changeType === "downgrade") {
					// Check if target plan has unlimited templates (defaultTemplateLimit is null)
					if (targetPlan?.defaultTemplateLimit === null) {
						// For unlimited template plans, include all available templates
						if (templatesData && templatesData.length > 0) {
							const allTemplateStates: Record<string, "KEEP" | "ADD"> = {};

							// Get user's currently selected templates
							const currentTemplateIds = new Set(
								selectedTemplatesData?.templates?.map((t: any) => t.id) || []
							);

							templatesData.forEach((template: any) => {
								// Use KEEP for existing templates, ADD for new ones
								allTemplateStates[template.id] = currentTemplateIds.has(template.id) ? "KEEP" : "ADD";
							});
							setTemplateStates(allTemplateStates);
						}

						// Skip template modal for unlimited template plans, go directly to confirmation
						// Skip add-ons during upgrade/downgrade - they should be managed separately
						// setUpgradeFlowStep("addons");
						// setAddonsModalOpen(true);

						// Show final confirmation directly or check if agents step is needed
						const planName = targetPlan?.name || targetPlanKey;
						const actionText = changeType === "upgrade" ? "Upgrade" : "Downgrade";
						console.log("actionText", actionText);

						// Set the plan change context first
						setCurrentPlanChange({
							targetPlanKey,
							cadence,
							changeType,
						});

						if (actionText === "Downgrade") {
							// For downgrades, check if agent selection is needed first
							const addonLines: { addonKey: string; quantity: number }[] = [];
							const targetPlan = getTargetPlan(targetPlanKey);
							const targetAgentLimit = targetPlan?.defaultAgentLimit ?? null;
							const currentAgentsCount = currentSubscription?.subscription?.usage?.agentsUsed || 0;
							const needsAgentSelection =
								targetAgentLimit !== null && currentAgentsCount > targetAgentLimit;

							if (needsAgentSelection) {
								// Show agent selection modal first, confirmation will be shown after
								const planChange = { targetPlanKey, cadence, changeType, addonLines };
								openAgentsSelection(planChange);
							} else {
								// No agent selection needed, show confirmation before API call
								showConfirmModal({
									title: `${actionText} Plan`,
									message: `Are you sure you want to ${actionText.toLowerCase()} to ${planName}?`,
									confirmText: `${actionText} Plan`,
									type: "info",
									onConfirm: () => performPlanChange(targetPlanKey, cadence, changeType),
								});
							}
						} else {
							// For upgrades, show confirmation before API call
							showConfirmModal({
								title: `${actionText} Plan`,
								message: `Are you sure you want to ${actionText.toLowerCase()} to ${planName}?`,
								confirmText: `${actionText} Plan`,
								type: "info",
								onConfirm: () => performPlanChange(targetPlanKey, cadence, changeType),
							});
						}
						return;
					}

					// Initialize template states based on current selected templates
					const initialStates: Record<string, "KEEP" | "DROP" | "ADD"> = {};

					// Set current templates to KEEP by default
					selectedTemplatesData?.templates?.forEach((template) => {
						initialStates[template.id] = "KEEP";
					});

					setTemplateStates(initialStates);
					setTemplateModalOpen(true);
				} else {
					// For reactivation, proceed directly
					const actionText = "Reactivate";
					const planName = targetPlan?.name || targetPlanKey;

					showConfirmModal({
						title: `${actionText} Plan`,
						message: `Are you sure you want to reactivate your ${planName} subscription?`,
						confirmText: `${actionText} Plan`,
						type: "info",
						onConfirm: () => performPlanChange(targetPlanKey, cadence, changeType),
					});
				}
			} catch (error) {
				console.error("Error initiating plan change:", error);
				showNotificationModal({
					title: "Plan Change Error",
					message: "Failed to initiate plan change. Please try again.",
					type: "error",
				});
			}
		},
		[
			getCurrentPlan,
			getTargetPlan,
			getPlanChangeType,
			showNotificationModal,
			setCurrentPlanChange,
			setTemplateModalOpen,
			showConfirmModal,
			checkoutIntent,
			checkoutResolve,
			currentSubscription?.subscription,
			isCreatingIntent,
			isResolvingCheckout,
			selectedTemplatesData?.templates,
			templatesData,
			user?.role,
		]
	);

	// Get intent parameter from URL
	const intentParam = searchParams.get("intent");

	// Auto-trigger upgrade flow from sidebar
	React.useEffect(() => {
		const upgradeParam = searchParams.get("upgrade");
		if (upgradeParam && plansCatalog && currentSubscription) {
			// Find the target plan
			const targetPlan = plansCatalog.find((plan) => plan.key === upgradeParam);
			if (targetPlan) {
				// Clear the URL parameter
				setSearchParams(new URLSearchParams());

				// Trigger the upgrade flow
				setTimeout(() => {
					const apiCadence = billingCadence === "annual" ? "annual" : billingCadence;
					handlePlanChange(upgradeParam, apiCadence);
				}, 500); // Small delay to ensure page is loaded
			}
		}
	}, [searchParams, plansCatalog, currentSubscription, setSearchParams, handlePlanChange, billingCadence]);

	// Auto-open template modal for subscribers with null subscription - DISABLED for new flow
	// React.useEffect(() => {
	// 	if (
	// 		user?.role === "subscriber" &&
	// 		currentSubscription?.subscription === null &&
	// 		selectedTemplatesData?.templates &&
	// 		!templateModalOpen &&
	// 		!hasShownAutoModal
	// 	) {
	// 		// Set initial template states
	// 		const initialStates: Record<string, "KEEP" | "DROP" | "ADD" | "NONE"> = {};
	// 		selectedTemplatesData.templates.forEach((template) => {
	// 			initialStates[template.id] = "NONE";
	// 		});
	// 		setTemplateStates(initialStates);
	// 		setTemplateModalOpen(true);
	// 		setCurrentPlanChange({
	// 			targetPlanKey: "starter",
	// 			cadence: billingCadence === "yearly" ? "annual" : billingCadence,
	// 			changeType: "upgrade",
	// 		});
	// 		setHasShownAutoModal(true);
	// 	}
	// }, [user, currentSubscription, selectedTemplatesData, templateModalOpen, hasShownAutoModal, billingCadence]);
	// Users can now access logout without being forced into template selection

	const performPlanChange = React.useCallback(
		async (
			targetPlanKey: string,
			cadence: "monthly" | "annual",
			changeType: "upgrade" | "downgrade" | "reactivate"
		) => {
			try {
				// Build template intents based on template states
				const templateIntents = Object.entries(templateStates)
					.filter(([, intent]) => intent !== "NONE") // Exclude templates with no state change
					.map(([templateId, intent]) => ({
						templateId,
						intent: intent as "KEEP" | "ADD" | "DROP", // Type assertion after filtering
						allocation: intent === "ADD" ? ("PLAN" as const) : undefined,
					}));

				const response = await changePlan({
					targetPlanKey,
					cadence: (cadence === "annual" ? "annual" : cadence) as "monthly" | "annual",
					// Skip add-ons during upgrade/downgrade - they should be managed separately
					addonLines: [], // Empty array since we're not adding any add-ons
					templateIntents,
					successUrl: getBillingSuccessUrl(),
					cancelUrl: getBillingCancelUrl(),
				}).unwrap();

				// Redirect to Stripe checkout URL if available
				if (response.stripeCheckoutSessionUrl) {
					window.location.href = response.stripeCheckoutSessionUrl;
				} else {
					const actionText =
						changeType === "upgrade"
							? "Upgrade"
							: changeType === "downgrade"
								? "Downgrade"
								: changeType === "reactivate"
									? "Reactivation"
									: "Plan Change";
					showNotificationModal({
						title: `${actionText} Initiated`,
						message: `Your ${actionText.toLowerCase()} has been initiated successfully.`,
						type: "success",
					});
				}
			} catch (error) {
				console.error("Failed to change plan:", error);
				showNotificationModal({
					title: "Plan Change Failed",
					message: `Failed to ${changeType === "reactivate" ? "reactivate" : changeType} plan. Please try again.`,
					type: "error",
				});
			}
		},
		[templateStates, changePlan, showNotificationModal]
	);

	// Commented out performPlanChangeWithAddons - Add-ons should be managed separately
	// const performPlanChangeWithAddons = async (
	// 	targetPlanKey: string,
	// 	cadence: "monthly" | "annual",
	// 	changeType: "upgrade" | "downgrade" | "reactivate",
	// 	addonLines: { addonKey: string; quantity: number }[],
	// 	agentContinuity?: AgentContinuityPayload | null
	// ) => {
	// 	try {
	// 		// Build template intents based on template states
	// 		const templateIntents = Object.entries(templateStates)
	// 			.filter(([, intent]) => intent !== "NONE") // Exclude templates with no state change
	// 			.map(([templateId, intent]) => ({
	// 				templateId,
	// 				intent: intent as "KEEP" | "ADD" | "DROP", // Type assertion after filtering
	// 				allocation: intent === "ADD" ? ("PLAN" as const) : undefined,
	// 			}));

	// 		const response = await changePlan({
	// 			targetPlanKey,
	// 			cadence: (cadence === "annual" ? "annual" : cadence) as "monthly" | "annual",
	// 			addonLines: addonLines,
	// 			templateIntents,
	// 			agentContinuity,
	// 			successUrl: getBillingSuccessUrl(),
	// 			cancelUrl: getBillingCancelUrl(),
	// 		}).unwrap();

	// 		// Redirect to Stripe checkout URL if available
	// 		if (response.stripeCheckoutSessionUrl) {
	// 			window.location.href = response.stripeCheckoutSessionUrl;
	// 		} else {
	// 			const actionText =
	// 				changeType === "upgrade"
	// 					? "Upgrade"
	// 					: changeType === "downgrade"
	// 						? "Downgrade"
	// 						: changeType === "reactivate"
	// 							? "Reactivation"
	// 							: "Plan Change";
	// 			showNotificationModal({
	// 				title: `${actionText} Initiated`,
	// 				message: `Your ${actionText.toLowerCase()} has been initiated successfully.`,
	// 				type: "success",
	// 			});
	// 		}
	// 	} catch (error) {
	// 		console.error("Failed to change plan with addons:", error);
	// 		showNotificationModal({
	// 			title: "Plan Change Failed",
	// 			message: `Failed to ${changeType === "reactivate" ? "reactivate" : changeType} plan with addons. Please try again.`,
	// 			type: "error",
	// 		});
	// 	}
	// };

	// Handle restart plan (for "Buy Again" button on cancelled subscriptions)
	const handleRestartPlan = async (planKey: string, cadence: "monthly" | "annual" = "monthly") => {
		try {
			const targetPlan = getTargetPlan(planKey);
			const planName = targetPlan?.name || planKey;

			showConfirmModal({
				title: "Buy Again",
				message: `Are you sure you want to restart your ${planName} subscription?`,
				confirmText: "Buy Again",
				type: "info",
				onConfirm: () => performRestartPlan(planKey, cadence),
			});
		} catch (error) {
			console.error("Error initiating plan restart:", error);
			showNotificationModal({
				title: "Plan Restart Error",
				message: "Failed to initiate plan restart. Please try again.",
				type: "error",
			});
		}
	};

	const performRestartPlan = async (planKey: string, cadence: "monthly" | "annual") => {
		try {
			const response = await restartPlan({
				planKey,
				cadence,
				successUrl: getDashboardBillingSuccessUrl(),
				cancelUrl: getDashboardBillingCancelUrl(),
			}).unwrap();

			// Redirect to Stripe checkout URL
			if (response.stripeCheckoutSessionUrl) {
				window.location.href = response.stripeCheckoutSessionUrl;
			} else {
				showNotificationModal({
					title: "Restart Initiated",
					message: "Your plan restart has been initiated successfully.",
					type: "success",
				});
			}
		} catch (error) {
			console.error("Failed to restart plan:", error);
			showNotificationModal({
				title: "Plan Restart Failed",
				message: "Failed to restart plan. Please try again.",
				type: "error",
			});
		}
	};

	// ---------- NEW: decide if we need agents step ----------
	const mustRunAgentsStep = React.useCallback(() => {
		console.log("mustRunAgentsStep check:", {
			selectedPlan: selectedPlan?.key,
			selectedPlanAgentLimit,
			isAgentLimitUnlimited,
			currentAgentsUsed,
			needsAgentSelection: currentAgentsUsed > (selectedPlanAgentLimit as number),
			currentPlanChange,
		});

		if (!selectedPlan || !currentPlanChange) {
			console.log("mustRunAgentsStep: No selected plan or current plan change");
			return false;
		}
		if (isAgentLimitUnlimited) {
			console.log("mustRunAgentsStep: Unlimited agent limit");
			return false;
		}
		// Only show agent selection for downgrades when agent count exceeds target limit
		const isDowngrade = currentPlanChange.changeType === "downgrade";
		if (!isDowngrade) {
			console.log("mustRunAgentsStep: Not a downgrade, skipping agent selection");
			return false;
		}
		const needsSelection = currentAgentsUsed > (selectedPlanAgentLimit as number);
		console.log("mustRunAgentsStep result:", needsSelection);
		return needsSelection;
	}, [selectedPlan, isAgentLimitUnlimited, currentAgentsUsed, selectedPlanAgentLimit, currentPlanChange]);

	// ---------- NEW: open agents modal with defaults ----------
	const openAgentsSelection = React.useCallback(
		(planChange: {
			targetPlanKey: string;
			cadence: "monthly" | "annual";
			changeType: "upgrade" | "downgrade" | "reactivate";
			addonLines: { addonKey: string; quantity: number }[];
		}) => {
			setPendingPlanChange(planChange);

			// Get the target plan limit
			const targetPlan = getPlanByKey(planChange.targetPlanKey);
			const targetAgentLimit = targetPlan?.defaultAgentLimit ?? null;

			if (targetAgentLimit === null) {
				// Unlimited agents - preselect all
				setKeepAgentIds(new Set(allAgents.map((a) => a.id)));
			} else {
				// Limited agents - preselect up to the limit to give user a good starting point
				const agentsToKeep = allAgents.slice(0, targetAgentLimit);
				setKeepAgentIds(new Set(agentsToKeep.map((a) => a.id)));
			}

			setUpgradeFlowStep("agents");
			setAgentsModalOpen(true);
		},
		[allAgents, getPlanByKey]
	);

	const requiredKeepMax = isAgentLimitUnlimited ? Infinity : (selectedPlanAgentLimit as number);
	const overBy = isAgentLimitUnlimited ? 0 : Math.max(0, currentAgentsUsed - (selectedPlanAgentLimit as number));
	const keepCount = keepAgentIds.size;
	const mustUnselectAtLeast = isAgentLimitUnlimited ? 0 : Math.max(0, keepCount - (selectedPlanAgentLimit as number));
	const canContinueAgents = mustUnselectAtLeast === 0;

	const onToggleKeep = (id: string) => {
		setKeepAgentIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	const handleAgentsConfirm = async () => {
		if (!pendingPlanChange) return;
		/* const toDelete = allAgents.filter((a) => !keepAgentIds.has(a.id)).map((a) => a.id);
		try {
			if (toDelete.length > 0) {
				await softDeleteAgents({ ids: toDelete }).unwrap();
			}
			// Close agents step, then show final confirmation
			setAgentsModalOpen(false);
			setUpgradeFlowStep(null);

			const { targetPlanKey, cadence, changeType, addonLines } = pendingPlanChange;
			const planName = getPlanByKey(targetPlanKey)?.name || targetPlanKey;
			let message = `Are you sure you want to update your plan to ${planName}?`;
			const addedTemplatesCount = Object.values(templateStates).filter((s) => s === "ADD").length;
			if (addedTemplatesCount > 0) {
				message += ` (${addedTemplatesCount} Template${addedTemplatesCount > 1 ? "s" : ""})`;
			}
			if (addonLines.length > 0) {
				message += ` (${addonLines.length} Addon${addonLines.length > 1 ? "s" : ""})`;
			}

			showConfirmModal({
				title: "Confirm Plan Update",
				message,
				confirmText: "Update Plan",
				type: "info",
				onConfirm: async () => {
					// Skip add-ons during upgrade/downgrade - use regular plan change instead
					// await performPlanChangeWithAddons(targetPlanKey, cadence, changeType, addonLines);
					performPlanChange(targetPlanKey, cadence, changeType);
				},
			});
		} catch (err) {
			console.error("Soft delete failed", err);
			showNotificationModal({
				title: "Action Failed",
				message: "Could not prune extra agents. Please try again.",
				type: "error",
			});
		} */
		// Close agents modal first
		setAgentsModalOpen(false);
		setUpgradeFlowStep(null);

		const { targetPlanKey, cadence, changeType, addonLines } = pendingPlanChange;
		const planName = getPlanByKey(targetPlanKey)?.name || targetPlanKey;
		let message = `Are you sure you want to update your plan to ${planName}?`;
		const addedTemplatesCount = Object.values(templateStates).filter((s) => s === "ADD").length;
		if (addedTemplatesCount > 0) {
			message += ` (${addedTemplatesCount} Template${addedTemplatesCount > 1 ? "s" : ""})`;
		}
		if (addonLines.length > 0) {
			message += ` (${addonLines.length} Addon${addonLines.length > 1 ? "s" : ""})`;
		}

		// Commented out since we're not using performPlanChangeWithAddons anymore
		// const continuity: AgentContinuityPayload = {
		// 	mode: "keep",
		// 	keepAgentIds: Array.from(keepAgentIds),
		// };

		showConfirmModal({
			title: "Confirm Plan Update",
			message,
			confirmText: "Update Plan",
			type: "info",
			onConfirm: async () => {
				// Skip add-ons during upgrade/downgrade - use regular plan change instead
				// await performPlanChangeWithAddons(targetPlanKey, cadence, changeType, addonLines, continuity);
				performPlanChange(targetPlanKey, cadence, changeType);
			},
		});
	};

	// Debug loading states
	React.useEffect(() => {
		console.log("Loading states:", {
			isLoadingMe,
			isLoadingSubscription,
			isLoadingPlans,
			isLoadingCredits,
			isLoadingAddons,
			isLoadingTemplates,
			isLoadingSelectedTemplates,
			meError: !!meError,
			meData: !!meData,
		});
	}, [
		isLoadingMe,
		isLoadingSubscription,
		isLoadingPlans,
		isLoadingCredits,
		isLoadingAddons,
		isLoadingTemplates,
		isLoadingSelectedTemplates,
		meError,
		meData,
	]);

	// Log other errors but don't block the page
	React.useEffect(() => {
		if (
			subscriptionError ||
			plansError ||
			creditsError ||
			addonsError ||
			templatesError ||
			selectedTemplatesError
		) {
			console.error("API Errors:", {
				subscriptionError,
				plansError,
				creditsError,
				addonsError,
				templatesError,
				selectedTemplatesError,
			});
		}
	}, [subscriptionError, plansError, creditsError, addonsError, templatesError, selectedTemplatesError]);

	// Handle Delete Account

	const handleNext = () => {
		if (!reason.trim()) {
			setReasonError(true);
			return;
		}
		setReasonError(false);
		setStep("password");
	};

	const handleDeleteDryRun = async () => {
		setIsDelete(true);
		try {
			setIsDelete(true);
			const res = await deleteAccount({
				confirmPhrase: "DELETE MY ACCOUNT", // fixed phrase
				reason, // from state
				password, // from state
				dryRun: true, // warning for  delete
			}).unwrap();
			setIsDelete(false);
			if (res.success && res.data?.wouldDelete) {
				setDeleteInfo(res.data.wouldDelete);
				setOpen(false);
				setStep("reason");
				setReasonError(false);
				setOpenConfirmDialog(true);
			}
		} catch (err: any) {
			setIsDelete(false);
			console.error(err);
			toast.error(err?.data?.message || "Failed to delete account");
		}
	};

	const handleFinalDelete = async () => {
		try {
			setIsDelete(true);
			const res = await deleteAccount({
				confirmPhrase: "DELETE MY ACCOUNT", // fixed phrase
				reason, // from state
				password, // from state
				dryRun: false, // final   delete
			}).unwrap();
			setIsDelete(false);

			if (res.success) {
				handleLogout();
			}
		} catch (err: any) {
			setIsDelete(false);
			console.error(err);
			toast.error(err?.data?.message || "Failed to delete account");
		}
	};

	const handleClose = () => {
		setOpen(false);
		setStep("reason");
		setReason("");
		setPassword("");
		setReasonError(false);
	};

	const handleLogout = async () => {
		await performLogout(dispatch, navigate);
	};

	// Template selection handlers
	const handleTemplateStateChange = (templateId: string, state: "KEEP" | "DROP" | "ADD" | "NONE") => {
		setTemplateStates((prev) => ({
			...prev,
			[templateId]: state,
		}));
	};

	const handleTemplateConfirmation = async () => {
		if (!currentPlanChange) return;

		const { targetPlanKey } = currentPlanChange;
		const targetPlan = getTargetPlan(targetPlanKey);

		// If defaultTemplateLimit is null/undefined, treat as Unlimited (no exact count requirement)
		const requiredTemplateCount = targetPlan?.defaultTemplateLimit as number | null | undefined;

		// Count templates that will be active (KEEP + ADD)
		const activeTemplateCount = Object.values(templateStates).filter(
			(state) => state === "KEEP" || state === "ADD"
		).length;

		// Validate exact template count requirement
		if (typeof requiredTemplateCount === "number" && activeTemplateCount !== requiredTemplateCount) {
			showNotificationModal({
				title: "Template Selection Required",
				message: `You must have exactly ${requiredTemplateCount} template${requiredTemplateCount !== 1 ? "s" : ""} for this plan. Currently you will have: ${activeTemplateCount}`,
				type: "warning",
			});
			return;
		}

		// Check if user is subscriber with null subscription - use intent/resolve instead of change plan API
		if (user?.role === "subscriber" && currentSubscription?.subscription === null) {
			// For starter plan trial, show confirmation modal first before creating intent
			if (targetPlanKey === "starter" && targetPlan?.trialFirstForFirstTime && isTrialFlow) {
				const selectedTemplates = Object.entries(templateStates).filter(([, state]) => state === "ADD");

				showConfirmModal({
					title: "Free Trial Available",
					message: "Enjoy 7 days trial. After that your plan will start",
					confirmText: "Start Trial",
					type: "info",
					onConfirm: async () => {
						try {
							const successUrl = getDashboardBillingSuccessUrl();
							const cancelUrl = getDashboardBillingCancelUrl();

							// Create intent payload for starter trial
							const intentPayload: any = {
								planKey: targetPlanKey,
								cadence: currentPlanChange.cadence,
								successUrl,
								cancelUrl,
							};

							// Include templates if any are selected
							if (selectedTemplates.length > 0) {
								intentPayload.preselectedTemplateIds = selectedTemplates.map(
									([templateId]) => templateId
								);
							}

							// Create checkout intent
							const intentResponse = await checkoutIntent(intentPayload).unwrap();
							const { intentId } = intentResponse;

							// Resolve checkout with intent ID and URLs
							const resolveResponse = await checkoutResolve({
								intentId,
								successUrl,
								cancelUrl,
							}).unwrap();

							// Close template modal and redirect to Stripe checkout
							if (resolveResponse?.stripeCheckoutSessionUrl) {
								setTemplateModalOpen(false);
								setUpgradeFlowStep(null);
								setCurrentPlanChange(null);
								setTemplateStates({});
								setIsTrialFlow(false);
								window.location.href = resolveResponse.stripeCheckoutSessionUrl;
								return;
							}
						} catch (error) {
							console.error("Failed to process starter trial checkout:", error);
							toast.error("Failed to process checkout. Please try again.");
						}
					},
				});
				return;
			}

			try {
				// Get success and cancel URLs from config
				const successUrl = getDashboardBillingSuccessUrl();
				const cancelUrl = getDashboardBillingCancelUrl();

				// For subscribers with null subscription, convert templateIntents to preselectedTemplateIds
				const selectedTemplates = Object.entries(templateStates).filter(([, state]) => state === "ADD");

				// For unlimited template plans, templates are optional
				if (targetPlan?.defaultTemplateLimit !== null && selectedTemplates.length === 0) {
					// Only require templates for plans with template limits
					showNotificationModal({
						title: "Template Selection Required",
						message: "Please select at least one template to get started.",
						type: "warning",
					});
					return;
				}

				// Create intent payload with plan key and cadence
				const intentPayload: any = {
					planKey: currentPlanChange.targetPlanKey,
					cadence: currentPlanChange.cadence,
					successUrl,
					cancelUrl,
				};

				// For pro and business plans, send all available template IDs
				if (currentPlanChange.targetPlanKey === "pro" || currentPlanChange.targetPlanKey === "business") {
					if (templatesData && templatesData.length > 0) {
						intentPayload.preselectedTemplateIds = templatesData.map((template: any) => template.id);
					}
				} else if (selectedTemplates.length > 0) {
					// Only include templates if any are selected
					intentPayload.preselectedTemplateIds = selectedTemplates.map(([templateId]) => templateId);
				}

				// Create checkout intent
				const intentResponse = await checkoutIntent(intentPayload).unwrap();
				const { intentId } = intentResponse;

				// Resolve checkout with intent ID and URLs
				const resolveResponse = await checkoutResolve({
					intentId,
					successUrl,
					cancelUrl,
				}).unwrap();

				// Close template modal and redirect to Stripe checkout
				if (resolveResponse?.stripeCheckoutSessionUrl) {
					setTemplateModalOpen(false);
					setUpgradeFlowStep(null);
					setCurrentPlanChange(null);
					setTemplateStates({});
					window.location.href = resolveResponse.stripeCheckoutSessionUrl;
					return;
				}
			} catch (error) {
				console.error("Failed to resolve checkout:", error);
				toast.error("Failed to process checkout. Please try again.");
				return;
			}
		}

		// For subscriber with null subscription doing trial, use intent/resolve flow
		if (
			isInitialSelection &&
			isTrialFlow &&
			user?.role === "subscriber" &&
			currentSubscription?.subscription === null
		) {
			try {
				// Get success and cancel URLs from config
				const successUrl = getDashboardBillingSuccessUrl();
				const cancelUrl = getDashboardBillingCancelUrl();

				// Convert templates to preselectedTemplateIds
				const selectedTemplates = Object.entries(templateStates).filter(([, state]) => state === "ADD");

				// Create intent payload for trial users
				const intentPayload: any = {
					planKey: currentPlanChange.targetPlanKey,
					cadence: currentPlanChange.cadence,
					successUrl,
					cancelUrl,
				};

				// For pro and business plans, send all available template IDs
				if (currentPlanChange.targetPlanKey === "pro" || currentPlanChange.targetPlanKey === "business") {
					if (templatesData && templatesData.length > 0) {
						intentPayload.preselectedTemplateIds = templatesData.map((template: any) => template.id);
					}
				} else if (selectedTemplates.length > 0) {
					// Include templates if any are selected
					intentPayload.preselectedTemplateIds = selectedTemplates.map(([templateId]) => templateId);
				}

				// Create checkout intent
				const intentResponse = await checkoutIntent(intentPayload).unwrap();
				const { intentId } = intentResponse;

				// Resolve checkout with intent ID and URLs
				const resolveResponse = await checkoutResolve({
					intentId,
					successUrl,
					cancelUrl,
				}).unwrap();

				// Close modals and redirect to Stripe checkout
				if (resolveResponse?.stripeCheckoutSessionUrl) {
					setTemplateModalOpen(false);
					setUpgradeFlowStep(null);
					setCurrentPlanChange(null);
					setTemplateStates({});
					setIsInitialSelection(false);
					setIsTrialFlow(false);
					window.location.href = resolveResponse.stripeCheckoutSessionUrl;
					return;
				}
			} catch (error) {
				console.error("Failed to process trial checkout:", error);
				toast.error("Failed to process checkout. Please try again.");
				return;
			}
		}

		// For initial selection without trial (buy plan), skip add-ons and go to confirmation
		// For existing subscription changes, also skip add-ons
		// Add-ons should be managed separately, not during upgrade/downgrade
		setTemplateModalOpen(false);
		// setUpgradeFlowStep("addons");
		// setAddonsModalOpen(true);

		// Show final confirmation for plan change
		if (currentPlanChange) {
			const { targetPlanKey, cadence, changeType } = currentPlanChange;
			const targetPlan = getTargetPlan(targetPlanKey);
			const planName = targetPlan?.name || targetPlanKey;

			if (user?.role === "subscriber" && currentSubscription?.subscription === null) {
				// First-time purchase - use intent flow
				showConfirmModal({
					title: "Confirm Plan Purchase",
					message: `Are you sure you want to purchase the ${planName} plan?`,
					confirmText: "Proceed to Checkout",
					type: "info",
					onConfirm: async () => {
						try {
							const successUrl = getDashboardBillingSuccessUrl();
							const cancelUrl = getDashboardBillingCancelUrl();
							const selectedTemplates = Object.entries(templateStates).filter(
								([, state]) => state === "ADD"
							);
							const intentPayload: any = { planKey: targetPlanKey, cadence, successUrl, cancelUrl };

							if (targetPlanKey === "pro" || targetPlanKey === "business") {
								if (templatesData && templatesData.length > 0) {
									intentPayload.preselectedTemplateIds = templatesData.map(
										(template: any) => template.id
									);
								}
							} else if (selectedTemplates.length > 0) {
								intentPayload.preselectedTemplateIds = selectedTemplates.map(
									([templateId]) => templateId
								);
							}

							const { intentId } = await checkoutIntent(intentPayload).unwrap();
							const resolveResponse = await checkoutResolve({ intentId, successUrl, cancelUrl }).unwrap();
							if (resolveResponse?.stripeCheckoutSessionUrl) {
								setCurrentPlanChange(null);
								setTemplateStates({});
								window.location.href = resolveResponse.stripeCheckoutSessionUrl;
							}
						} catch (error) {
							console.error("Failed to process checkout:", error);
							toast.error("Failed to process checkout. Please try again.");
						}
					},
				});
			} else {
				// Existing subscription change - check if we need agent selection first
				const planChange = { targetPlanKey, cadence, changeType, addonLines: [] }; // No add-ons

				console.log("Checking if agent selection is needed for plan change:", planChange);

				// Check agent limits for the target plan specifically
				const targetPlan = getTargetPlan(targetPlanKey);
				const targetAgentLimit = targetPlan?.defaultAgentLimit ?? null;
				const isTargetUnlimited = targetAgentLimit === null;
				const needsAgentSelection =
					!isTargetUnlimited && currentAgentsUsed > targetAgentLimit && changeType === "downgrade";

				console.log("Agent selection check:", {
					targetPlanKey,
					targetAgentLimit,
					currentAgentsUsed,
					changeType,
					needsAgentSelection,
				});

				if (needsAgentSelection) {
					console.log("Opening agent selection modal");
					// Need to select agents first before final confirmation
					openAgentsSelection(planChange);
				} else {
					console.log("No agent selection needed, going to final confirmation");
					// No agent selection needed, go directly to final confirmation
					const actionText =
						changeType === "upgrade" ? "Upgrade" : changeType === "downgrade" ? "Downgrade" : "Change";
					let message = `Are you sure you want to ${actionText.toLowerCase()} to ${planName}?`;
					const addedTemplatesCount = Object.values(templateStates).filter((s) => s === "ADD").length;
					if (addedTemplatesCount > 0) {
						message += ` (${addedTemplatesCount} Template${addedTemplatesCount > 1 ? "s" : ""})`;
					}

					showConfirmModal({
						title: `${actionText} Plan`,
						message,
						confirmText: `${actionText} Plan`,
						type: "info",
						onConfirm: () => performPlanChange(targetPlanKey, cadence, changeType),
					});
				}
			}
		}
	};

	const handleTemplateModalClose = () => {
		setTemplateModalOpen(false);
		setCurrentPlanChange(null);
		setTemplateStates({});
		setUpgradeFlowStep(null);
		setIsInitialSelection(false);
		setIsTrialFlow(false);
	};

	// Loading state - only show loading if actually loading, not if skipped due to dependency
	const isActuallyLoading =
		isLoadingMe ||
		(!meError &&
			meData &&
			(isLoadingSubscription ||
				isLoadingPlans ||
				isLoadingCredits ||
				isLoadingAddons ||
				isLoadingTemplates ||
				isLoadingSelectedTemplates));

	if (isActuallyLoading) {
		return (
			<div className="flex justify-center items-center h-64">
				<CircularProgress />
				<div className="ml-4 text-sm text-gray-600">Loading subscription data...</div>
			</div>
		);
	}

	// Error state - but only show error if it's a critical error (like meError)
	if (meError) {
		console.error("Me API Error:", meError);
		return (
			<div className="flex justify-center items-center h-64">
				<div className="text-red-500">Error loading user data. Please try refreshing the page.</div>
			</div>
		);
	}

	return (
		<>
			<DeleteAccountStepModal
				open={open}
				handleClose={handleClose}
				step={step}
				reason={reason}
				reasonError={reasonError}
				setReason={setReason}
				password={password}
				setPassword={setPassword}
				handleNext={handleNext}
				handleDeleteDryRun={handleDeleteDryRun}
				isDeleteLoad={isDeleteLoad}
			/>

			{/* Final Delete */}
			<DeleteAccountFinalModal
				openConfirmDialog={openConfirmDialog}
				setOpenConfirmDialog={setOpenConfirmDialog}
				deleteInfo={deleteInfo}
				handleFinalDelete={handleFinalDelete}
				isDelete={isDelete}
			/>

			<div
				className="min-h-screen 
                px-3 md:px-9 pt-14 pb-3 md:pb-6 md:pt-6 
                -mx-3 md:-mx-9 -mt-14 -mb-3  md:-mb-6 md:-mt-6 
                 bg-[#FBFAFF] dark:bg-transparent"
			>
				{/* <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                    
                </div> */}

				<div className="w-full">
					<div className="flex flex-wrap -m-3">
						<div className="flex flex-col w-full lg:w-1/3 p-3 gap-6">
							<div className="wh-box flex flex-col items-center">
								<Avatar
									alt={getInitials(meData?.data?.fullName || "")}
									src={meData?.data?.avatarUrl || "/static/images/avatar/1.jpg"}
									className="!w-28 xl:!w-36 !h-28 xl:!h-36 !bg-[#1EADEF] !text-[50px] xl:!text-[68px] font-semibold"
								>
									{getInitials(meData?.data?.fullName || "")}
								</Avatar>
								<h2 className="text-gray-900 dark:text-white text-[24px] leading-[30px] lg:text-[28px] lg:leading-[36px] font-semibold text-center mt-2.5 first:mt-0 capitalize">
									{meData?.data?.fullName || "Loading..."}
								</h2>
								<span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] text-center mt-1 lowercase">
									{meData?.data?.email || "Loading..."}
								</span>
								<span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] text-center mt-5">
									{currentSubscription?.subscription?.planName ?? "No active plan"}
								</span>
								<span className="text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-white rounded-[20px] px-3 py-2.5 mt-1">
									Member Since -{" "}
									{meData?.data?.profile?.createdAt
										? formatDate(meData.data.profile.createdAt)
										: "Loading..."}
								</span>
							</div>
							<div className="wh-box flex flex-col items-start">
								<h2 className="text-gray-900 dark:text-white text-[24px] leading-[30px] lg:text-[28px] lg:leading-[36px] font-semibold mt-2.5 first:mt-0">
									Invoice History
								</h2>
								<span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-3">
									View and download your billing history
								</span>
								<button
									className="w-full py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none mt-5"
									onClick={handleOpenInvoiceHistoryModal}
								>
									View Invoice History
								</button>
								<span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-4">
									Access all your past invoices and payment records.
								</span>
							</div>
							<div className="wh-box flex flex-col items-start">
								<h2 className="text-gray-900 dark:text-white text-[24px] leading-[30px] lg:text-[28px] lg:leading-[36px] font-semibold mt-2.5 first:mt-0">
									Danger Zone
								</h2>
								<span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-3">
									Irreversible and destructive actions
								</span>
								<button
									onClick={() => setOpen(true)}
									className="w-full py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none mt-5"
								>
									Delete Account
								</button>
								<span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-4">
									This will permanently delete your account and all associated data.
								</span>
							</div>
						</div>

						<div className="flex flex-col w-full lg:w-2/3 p-3 gap-6">
							{/* Only show My Current Plan if subscription exists */}
							{currentSubscription?.subscription && (
								<div className="wh-box">
									<div className="flex items-center justify-between">
										<h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">
											My Current Plan
										</h3>
										{/* Upcoming changes trigger */}
										{(() => {
											const up = currentSubscription?.subscription?.upcoming;
											const hasDrafts =
												(up?.drafts?.filter((d) => d.action === "switch")?.length ?? 0) > 0;
											const hasCancel = !!up?.cancelAtPeriodEnd;
											if (!hasDrafts && !hasCancel) return null;
											return (
												<button
													type="button"
													onClick={handleOpenUpcomingModal}
													className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium border border-brand-600 text-brand-700 hover:bg-brand-50 dark:text-brand-300 dark:border-brand-500 dark:hover:bg-brand-900/20"
													title="View upcoming subscription changes"
												>
													<svg
														xmlns="http://www.w3.org/2000/svg"
														className="h-4 w-4"
														fill="none"
														viewBox="0 0 24 24"
														stroke="currentColor"
													>
														<path
															strokeLinecap="round"
															strokeLinejoin="round"
															strokeWidth="2"
															d="M8 7V3m8 4V3M3 11h18M5 19h14a2 2 0 002-2v-6H3v6a2 2 0 002 2z"
														/>
													</svg>
													Upcoming changes
													<span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full text-xs bg-brand-600 text-white">
														{(up?.drafts?.filter((d) => d.action === "switch")?.length ??
															0) + (up?.cancelAtPeriodEnd ? 1 : 0)}
													</span>
												</button>
											);
										})()}

										{currentSubscription?.subscription?.status && (
											<span
												className={`inline-flex items-center text-sm font-semibold rounded-[10px] px-3 py-1 min-h-[34px] border ${
													currentSubscription?.subscription?.status === "active"
														? "text-green-600 border-green-600 bg-transparent"
														: currentSubscription?.subscription?.status === "trialing"
															? "text-blue-600 border-blue-600 bg-transparent"
															: currentSubscription?.subscription?.status === "past_due"
																? "text-orange-600 border-orange-600 bg-transparent"
																: currentSubscription?.subscription?.status ===
																	  "canceled"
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
												Started on -{" "}
												{formatDate(currentSubscription?.subscription?.window.start)}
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
										<div className="flex items-start gap-3 p-2 w-full md:w-[60%] md:[&:nth-child(2n)]:w-[40%]">
											<img
												src="/images/icons/check-icon-green.svg"
												alt=""
												className="h-6 w-auto"
											/>
											<div className="inline-flex items-center flex-wrap gap-3">
												{currentSubscription?.subscription?.limits.agentLimit} Premium AI Agent
												{currentSubscription?.subscription?.limits.agentLimit > 1 ? "s" : ""}
												{/* <button className="inline-flex items-center gap-1 w-auto h-7 pl-2 pr-1 py-1 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:border-blue-500 text-sm self-center cursor-pointer" onClick={handleClick1}>Select {currentSubscription?.subscription?.limits.agentLimit} agent{currentSubscription?.subscription?.limits.agentLimit > 1 ? 's' : ''} <img src="/images/icons/down-arrow.svg" alt="" className="h-5 w-auto"/>
                                                    </button>
                                                    <Menu anchorEl={anchorEl1} open={open1} onClose={handleClose1}>
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> LeadLens
                                                            </label>
                                                        </MenuItem>
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Outbound Prospecting Agent
                                                            </label>
                                                        </MenuItem>                                                    
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> ProfilePilot
                                                            </label>
                                                        </MenuItem>                                                    
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Lifecycle Nurture Agent for Post-Signup Email Automation
                                                            </label>
                                                        </MenuItem>                                                   
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> SupportFlow
                                                            </label>
                                                        </MenuItem>
                                                    </Menu> */}
											</div>
										</div>
										<div className="flex items-start gap-3 p-2 w-full md:w-[60%] md:[&:nth-child(2n)]:w-[40%]">
											<img
												src="/images/icons/check-icon-green.svg"
												alt=""
												className="h-6 w-auto"
											/>
											<div className="inline-flex flex-wrap">Access Integrations</div>
										</div>
										<div className="flex items-start gap-3 p-2 w-full md:w-[60%] md:[&:nth-child(2n)]:w-[40%]">
											<img
												src="/images/icons/check-icon-green.svg"
												alt=""
												className="h-6 w-auto"
											/>
											<div className="inline-flex flex-wrap">
												{currentSubscription?.subscription?.limits.creditsLimit?.toLocaleString() ||
													credits?.limit?.toLocaleString() ||
													"0"}{" "}
												Credits (Tasks ran)
											</div>
										</div>
										<div className="flex items-start gap-3 p-2 w-full md:w-[60%] md:[&:nth-child(2n)]:w-[40%]">
											<img
												src="/images/icons/check-icon-green.svg"
												alt=""
												className="h-6 w-auto"
											/>
											<div className="inline-flex flex-wrap">Basic support</div>
										</div>
										<div className="flex items-start gap-3 p-2 w-full md:w-[60%] md:[&:nth-child(2n)]:w-[40%]">
											<img
												src="/images/icons/check-icon-green.svg"
												alt=""
												className="h-6 w-auto"
											/>
											<div className="inline-flex flex-wrap">
												{currentSubscription?.subscription?.limits.templateLimit || "Unlimited"}{" "}
												Knowledge Templates
											</div>
										</div>
									</div>
									<div className="flex flex-wrap justify-between mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700">
										{currentSubscription?.subscription?.status === "canceled" ? (
											// Canceled subscription: Show Buy Again button only
											<button
												className="py-2 px-3 min-h-11 text-white font-semibold rounded-[8px] bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-[0px_1px_2px_0px_rgba(147,51,234,1)] transition cursor-pointer outline-none ml-auto"
												onClick={() => {
													const currentPlan = getCurrentPlan();
													if (currentPlan) {
														const apiCadence =
															billingCadence === "annual" ? "annual" : billingCadence;
														handleRestartPlan(currentPlan.key, apiCadence);
													}
												}}
												disabled={isRestartingPlan}
											>
												{isRestartingPlan ? "Processing..." : "Buy Again"}
											</button>
										) : currentSubscription?.subscription?.status === "trialing" ? (
											// Trial subscription: Hide addon buttons, only show cancel
											<button
												className="py-2 px-3 min-h-11 text-[#FF1A1A] font-semibold rounded-[8px] border-1 border-[#FF1A1A] hover:text-white hover:bg-[#FF1A1A] shadow-[0px_1px_2px_0px_rgba(255,26,26,1)] transition cursor-pointer outline-none ml-auto"
												onClick={handleCancelSubscription}
											>
												{isCancelling ? "Cancelling..." : "Cancel Trial"}
											</button>
										) : (
											// Active subscription: Show addon buttons (but hide for create intent when subscription is null)
											<>
												{/* Only show add-on buttons if not (subscriber with null subscription and create intent) */}
												{!(
													user?.role === "subscriber" &&
													currentSubscription?.subscription === null &&
													intentParam === "create"
												) && (
													<>
														<button
															className="py-2 px-3 min-h-11 text-[#616161] font-semibold rounded-[8px] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80 transition cursor-pointer outline-none"
															onClick={handleOpenAddonsModal}
														>
															{`Add Addon(s)`}
														</button>
														<button
															onClick={handleOpenManageAddons}
															className="py-2 px-3 min-h-11 text-[#616161] font-semibold rounded-[8px] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80 transition cursor-pointer outline-none"
														>
															{`Manage AddOn(s)`}
														</button>
													</>
												)}
												<button
													className="py-2 px-3 min-h-11 text-[#FF1A1A] font-semibold rounded-[8px] border-1 border-[#FF1A1A] hover:text-white hover:bg-[#FF1A1A] shadow-[0px_1px_2px_0px_rgba(255,26,26,1)] transition cursor-pointer outline-none"
													onClick={handleCancelSubscription}
												>
													{isCancelling
														? "Cancelling..."
														: currentSubscription?.subscription?.upcoming.cancelAtPeriodEnd
															? "Reactivate Subscription"
															: "Cancel Subscription"}
												</button>
											</>
										)}
									</div>
								</div>
							)}

							{/* Billing Cadence Toggle */}
							<div className="wh-box">
								<div className="flex flex-col items-center justify-center space-y-3">
									<h3 className="text-gray-900 dark:text-white text-lg font-semibold">
										Choose Billing Frequency
									</h3>
									<div className="flex items-center bg-gray-100 dark:bg-neutral-700 rounded-lg p-1">
										<button
											onClick={() => setBillingCadence("monthly")}
											className={`px-6 py-3 text-sm font-medium rounded-md transition-all duration-200 ${
												billingCadence === "monthly"
													? "bg-white dark:bg-neutral-600 text-gray-900 dark:text-white shadow-sm scale-105"
													: "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
											}`}
										>
											Monthly
											{billingCadence === "monthly" && (
												<span className="ml-2 w-2 h-2 bg-blue-500 rounded-full inline-block"></span>
											)}
										</button>
										<button
											onClick={() => setBillingCadence("annual")}
											className={`px-6 py-3 text-sm font-medium rounded-md transition-all duration-200 ${
												billingCadence === "annual"
													? "bg-white dark:bg-neutral-600 text-gray-900 dark:text-white shadow-sm scale-105"
													: "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
											}`}
										>
											Yearly
											{billingCadence === "annual" && (
												<span className="ml-2 w-2 h-2 bg-blue-500 rounded-full inline-block"></span>
											)}
											{/* <span className="ml-2 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs rounded-full">
												Save 30%
											</span> */}
										</button>
									</div>
								</div>
							</div>

							{/* Dynamic Plans Catalog */}
							{plansCatalog
								?.filter((plan) => {
									// For users with null subscription, show all plans
									if (currentSubscription?.subscription === null) {
										return true;
									}
									// For existing users, filter out their current plan
									return plan.key !== currentSubscription?.subscription?.planKey;
								})
								?.filter((plan) => {
									// Custom plan should always be shown
									if (plan.key === "custom") {
										return true;
									}
									// If yearly is selected, only show plans that have annual pricing
									if (billingCadence === "annual") {
										return plan.pricing.some((p) => p.cadence === "annual");
									}
									// For monthly, show all plans
									return true;
								})
								.map((plan) => {
									const isPro = plan.key === "pro";
									const isBusiness = plan.key === "business";
									const isCustom = plan.key === "custom";

									// Get pricing for selected cadence (API uses "annual" for yearly)
									const actualCadence = billingCadence === "annual" ? "annual" : billingCadence;
									const selectedPricing =
										plan.pricing.find((p) => p.cadence === actualCadence) || plan.pricing[0];

									// Only show if plan has pricing for the selected cadence, fallback to available pricing
									const finalPricing = selectedPricing || plan.pricing[0];

									return (
										<div key={plan.key} className="wh-box">
											<h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">
												{plan.name}
											</h3>
											{plan.subtitle && (
												<p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
													{plan.subtitle}
												</p>
											)}
											<div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
												{isCustom ? (
													<span className="text-gray-600 dark:text-gray-200 text-[16px] leading-[20px]">
														Contact Sales
													</span>
												) : (
													<div className="flex flex-col space-y-3 w-full">
														{/* Current selected pricing with animation */}
														<div className="flex flex-col transition-all duration-300 ease-in-out">
															<div className="flex items-baseline gap-2 mb-1">
																<span className="text-gray-900 dark:text-white text-[24px] md:text-[30px] lg:text-[36px] leading-[30px] md:leading-[34px] lg:leading-[38px] font-bold">
																	{finalPricing?.pricingText || "Contact Sales"}
																</span>
															</div>
														</div>
													</div>
												)}
											</div>
											{isBusiness && (
												<div className="flex flex-wrap mb-3">
													<div className="inline-flex flex-wrap items-start gap-2 bg-brand-50 dark:bg-white/5 border-1 border-brand-200 dark:border-[var(--brand-500)]/40 p-0.75 pr-3 rounded-full text-brand-700 text-[12px] leading-[16px] font-medium">
														<span className="bg-white dark:bg-white/80 border-1 border-brand-200 px-1.5 py-0.5 rounded-full">
															Just for you
														</span>
														<span className="self-center">
															30% discount for annual signup
														</span>
													</div>
												</div>
											)}
											<div
												className={`flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200`}
											>
												{plan.publicFeatures ? (
													plan.publicFeatures.map((feature, index) => (
														<div
															key={index}
															className={`flex items-start gap-3 p-2 ${isCustom ? "w-full" : isBusiness ? "w-full md:w-[50%]" : "w-full md:w-[70%] md:[&:nth-child(2n)]:w-[30%]"}`}
														>
															<img
																src={`/images/icons/check-icon-${isPro ? "purple" : "green"}.svg`}
																alt=""
																className="h-6 w-auto"
															/>
															<div className="inline-flex flex-wrap">{feature}</div>
														</div>
													))
												) : isCustom ? (
													<>
														<div className="flex items-start gap-3 p-2 w-full">
															<img
																src="/images/icons/check-icon-green.svg"
																alt=""
																className="h-6 w-auto"
															/>
															<div className="inline-flex items-center flex-wrap gap-3">
																Personalized setup of intelligent agents tailored to
																your workflows
															</div>
														</div>
														<div className="flex items-start gap-3 p-2 w-full">
															<img
																src="/images/icons/check-icon-green.svg"
																alt=""
																className="h-6 w-auto"
															/>
															<div className="inline-flex items-center flex-wrap gap-3">
																One-on-one support from a dedicated customer success
																expert
															</div>
														</div>
														<div className="flex items-start gap-3 p-2 w-full">
															<img
																src="/images/icons/check-icon-green.svg"
																alt=""
																className="h-6 w-auto"
															/>
															<div className="inline-flex items-center flex-wrap gap-3">
																Assurance your workflows will meet expectations or we'll
																make it right
															</div>
														</div>
														<div className="flex items-start gap-3 p-2 w-full">
															<img
																src="/images/icons/check-icon-green.svg"
																alt=""
																className="h-6 w-auto"
															/>
															<div className="inline-flex items-center flex-wrap gap-3">
																Real-time assistance and hands-on onboarding
															</div>
														</div>
													</>
												) : (
													<div className="flex items-start gap-3 p-2 w-full">
														<img
															src="/images/icons/check-icon-green.svg"
															alt=""
															className="h-6 w-auto"
														/>
														<div className="inline-flex flex-wrap">
															Contact us for feature details
														</div>
													</div>
												)}
											</div>
											{/* Show Select Plan button for all users */}
											<div
												className={`flex flex-wrap ${isCustom ? "" : "justify-end"} mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700`}
											>
												<button
													className={`${isCustom ? "w-full" : ""} py-2 px-3 min-h-11 ${isCustom ? "text-[#616161] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80" : "bg-brand-600 hover:bg-[var(--brand-500)] text-white"} font-semibold rounded-[8px] transition cursor-pointer outline-none`}
													onClick={() => {
														if (isCustom) {
															showNotificationModal({
																title: "Contact Sales",
																message:
																	"Please contact our sales team for custom pricing and enterprise solutions.",
																type: "info",
															});
														} else {
															// Convert "yearly" to "annual" for API
															const apiCadence =
																billingCadence === "annual" ? "annual" : billingCadence;
															handlePlanChange(plan.key, apiCadence);
														}
													}}
												>
													{isChangingPlan ||
													isRestartingPlan ||
													isCreatingIntent ||
													isResolvingCheckout
														? "Processing..."
														: isCustom
															? "Speak with Sales"
															: (() => {
																	const currentPlan = getCurrentPlan();
																	const changeType = getPlanChangeType(
																		currentPlan,
																		plan
																	);

																	// For existing subscription changes (upgrade/downgrade/reactivate)
																	if (changeType === "upgrade") return "Upgrade";
																	if (changeType === "downgrade") return "Downgrade";
																	if (changeType === "reactivate")
																		return "Reactivate";

																	// For first-time plan selection (no current subscription)
																	if (!currentSubscription?.subscription) {
																		return plan.trialFirstForFirstTime
																			? "Start Trial"
																			: "Buy Plan";
																	}

																	return "Select Plan";
																})()}
												</button>
											</div>
										</div>
									);
								})}
						</div>
					</div>
				</div>
			</div>

			{/* Addons Modal */}
			<AddOnModal
				addonsModalOpen={addonsModalOpen}
				handleCloseAddonsModal={handleCloseAddonsModal}
				upgradeFlowStep={upgradeFlowStep}
				currentPlanChange={currentPlanChange}
				plansCatalog={plansCatalog}
				isLoadingAddons={isLoadingAddons}
				isPurchasing={isPurchasing}
				templateStates={templateStates}
				handlePurchaseAddons={handlePurchaseAddons}
				planDetails={planDetails}
				addonsCatalog={addonsCatalog}
				isLoadingPlanDetails={isLoadingPlanDetails}
				addonsError={addonsError}
				planDetailsError={planDetailsError}
				isAddonPurchased={isAddonPurchased}
				handleAddonChange={handleAddonChange}
				selectedAddons={selectedAddons}
				getAddonQuantityRestrictions={getAddonQuantityRestrictions}
				setSelectedAddons={setSelectedAddons}
			/>

			{/* Confirmation Modal */}
			<SubscriptionConfirmationModal
				confirmModalOpen={confirmModalOpen}
				handleConfirmModalClose={handleConfirmModalClose}
				confirmModalData={confirmModalData}
				handleConfirmAction={handleConfirmAction}
			/>

			{/* Notification Modal */}
			<NotificationModal
				notificationModalOpen={notificationModalOpen}
				notificationModalData={notificationModalData}
				handleNotificationModalClose={handleNotificationModalClose}
			/>

			{/* Invoice History Modal */}
			<InvoiceHistoryModal
				invoiceHistoryModalOpen={invoiceHistoryModalOpen}
				handleCloseInvoiceHistoryModal={handleCloseInvoiceHistoryModal}
				isLoadingTransactions={isLoadingTransactions}
				transactionsError={transactionsError}
				billingTransactions={billingTransactions}
				formatDate={formatDate}
			/>

			{/* Template Selection Modal */}
			<TemplateSelectionModal
				currentPlanChange={currentPlanChange}
				plansCatalog={plansCatalog}
				templateStates={templateStates}
				handleTemplateStateChange={handleTemplateStateChange}
				handleTemplateConfirmation={handleTemplateConfirmation}
				templateModalOpen={templateModalOpen}
				currentSubscription={currentSubscription}
				handleTemplateModalClose={handleTemplateModalClose}
				selectedTemplatesData={selectedTemplatesData}
				templatesData={templatesData}
				isCreatingIntent={isCreatingIntent}
				isResolvingCheckout={isResolvingCheckout}
			/>

			<AgentsSelectionDialog
				agentsModalOpen={agentsModalOpen}
				setAgentsModalOpen={setAgentsModalOpen}
				currentAgentsUsed={currentAgentsUsed}
				isAgentLimitUnlimited={isAgentLimitUnlimited}
				selectedPlanAgentLimit={selectedPlanAgentLimit}
				overBy={overBy}
				allAgents={allAgents}
				onToggleKeep={onToggleKeep}
				canContinueAgents={canContinueAgents}
				handleAgentsConfirm={handleAgentsConfirm}
				isSoftDeleting={isSoftDeleting}
				keepAgentIds={keepAgentIds}
			/>
			<ManageAddonsModal open={manageAddonsOpen} onClose={handleCloseManageAddons} />
			{/* Upcoming Changes Modal */}
			<UpcomingChangesModal
				open={upcomingModalOpen}
				onClose={handleCloseUpcomingModal}
				upcoming={currentSubscription?.subscription?.upcoming}
				formatDate={formatDate}
			/>
		</>
	);
};

export default Subscription;
