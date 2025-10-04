import * as React from "react";
import { Avatar, CircularProgress } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import DeleteAccountStepModal from "./components/DeleteAccountStepModal";
import DeleteAccountFinalModal from "./components/DeleteAccountFinalModal";
import OnBoardingPlans from "./OnBoardingPlans";

import {
	useGetCurrentSubscriptionQuery,
	useGetPlansCatalogQuery,
	useGetCreditsQuery,
	useGetAddonsCatalogQuery,
	useChangePlanMutation,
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
import {
	getBillingSuccessUrl,
	getBillingCancelUrl,
	getDashboardBillingSuccessUrl,
	getDashboardBillingCancelUrl,
} from "@/configs/env";

const SubscriberSubscriptionPlansPage = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const user = useSelector((state: RootState) => state.auth.user);
	const [searchParams, setSearchParams] = useSearchParams();
	const [, setConfirmModalOpen] = React.useState(false);

	const [, setInvoiceHistoryModalOpen] = React.useState(false);
	const [, setNotificationModalOpen] = React.useState(false);

	// Invoice History modal states
	const handleOpenInvoiceHistoryModal = () => setInvoiceHistoryModalOpen(true);

	// Define explicit types for modal data to avoid using `typeof` on value-only variables
	type ConfirmModalData = {
		title: string;
		message: string;
		confirmText: string;
		onConfirm: () => void;
		type: "warning" | "error" | "info";
	};

	type NotificationModalData = {
		title: string;
		message: string;
		type: "success" | "error" | "warning" | "info";
	};

	const [, setConfirmModalData] = React.useState<ConfirmModalData | null>(null);
	const [, setNotificationModalData] = React.useState<NotificationModalData | null>(null);

	// Use the named types for callback parameters — ESLint won't complain now.
	const showConfirmModal = React.useCallback((data: ConfirmModalData) => {
		setConfirmModalData(data);
		setConfirmModalOpen(true);
	}, []);

	const showNotificationModal = React.useCallback((data: NotificationModalData) => {
		setNotificationModalData(data);
		setNotificationModalOpen(true);
	}, []);

	// Template management state
	const [templateStates, setTemplateStates] = React.useState<Record<string, "KEEP" | "DROP" | "ADD" | "NONE">>({});
	const [, setTemplateModalOpen] = React.useState(false);
	const [, setCurrentPlanChange] = React.useState<{
		targetPlanKey: string;
		cadence: "monthly" | "annual";
		changeType: "upgrade" | "downgrade" | "reactivate";
	} | null>(null);

	// Enhanced upgrade/downgrade flow state
	const [, setUpgradeFlowStep] = React.useState<"templates" | "addons" | "agents" | null>(null);

	// Billing cadence state
	const [billingCadence] = React.useState<"monthly" | "annual">("monthly");

	// Initial selection flags
	const [, setIsInitialSelection] = React.useState(false);
	const [, setIsTrialFlow] = React.useState(false);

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
	const { isLoading: isLoadingCredits, error: creditsError } = useGetCreditsQuery(undefined, {
		skip: isLoadingMe || !!meError || !meData,
	});

	const { isLoading: isLoadingAddons, error: addonsError } = useGetAddonsCatalogQuery(
		{ activeOnly: true },
		{
			skip: isLoadingMe || !!meError || !meData,
		}
	);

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

	// ===== AGENT SELECTION (only when over selected plan limit) =====
	const [, setAgentsModalOpen] = React.useState(false);
	const [, setKeepAgentIds] = React.useState<Set<string>>(new Set());
	const [, setPendingPlanChange] = React.useState<{
		targetPlanKey: string;
		cadence: "monthly" | "annual";
		changeType: "upgrade" | "downgrade" | "reactivate";
		addonLines: { addonKey: string; quantity: number }[];
	} | null>(null);
	const { data: allAgentsPaged } = useGetAiAgentsQuery({ page: 1, limit: 1000 });
	const allAgents: iAiAgent[] = allAgentsPaged?.data ?? [];

	const getPlanByKey = (key?: string | null) => (plansCatalog || []).find((p) => p.key === key);

	const [changePlan] = useChangePlanMutation();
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
					if (user?.roleWithPermission?.slug === "subscriber" && targetPlanKey !== "starter") {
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
			user?.roleWithPermission?.slug,
		]
	);

	// Get intent parameter from URL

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

	// Debug loading states
	React.useEffect(() => {}, [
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
							<OnBoardingPlans />
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default SubscriberSubscriptionPlansPage;
