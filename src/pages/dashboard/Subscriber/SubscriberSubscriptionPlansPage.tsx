import * as React from "react";
import { Avatar, CircularProgress, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, TextField, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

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
    useGetSelectedTemplatesQuery
} from '@/store/api/subscriptionApi';
import { useDeleteAccountMutation, useGetMeQuery } from '@/store/api/authApi';
import { performLogout } from "@/store/authHelpers";

interface AddonSelection {
    selected: boolean;
    quantity: number;
}

import { getBillingSuccessUrl, getBillingCancelUrl, getDashboardBillingSuccessUrl, getDashboardBillingCancelUrl } from '@/configs/env';

const Subscription = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();
    // Removed unused variables: anchorEl, open, userDropdownClick, handleClose, anchorEl1, open1, handleClick1, handleClose1

    // Modal states
    const [addonsModalOpen, setAddonsModalOpen] = React.useState(false);
    const handleOpenAddonsModal = () => setAddonsModalOpen(true);
    const handleCloseAddonsModal = () => {
        setAddonsModalOpen(false);
        if (upgradeFlowStep === 'addons') {
            setUpgradeFlowStep(null);
            setCurrentPlanChange(null);
            setTemplateStates({});
            setSelectedAddons({});
        }
    };

    // Invoice History modal states
    const [invoiceHistoryModalOpen, setInvoiceHistoryModalOpen] = React.useState(false);
    const handleOpenInvoiceHistoryModal = () => setInvoiceHistoryModalOpen(true);
    const handleCloseInvoiceHistoryModal = () => setInvoiceHistoryModalOpen(false);

    // Confirmation modal states
    const [confirmModalOpen, setConfirmModalOpen] = React.useState(false);
    const [confirmModalData, setConfirmModalData] = React.useState<{
        title: string;
        message: string;
        confirmText: string;
        onConfirm: () => void;
        type: 'warning' | 'error' | 'info';
    } | null>(null);

    // Notification modal states
    const [notificationModalOpen, setNotificationModalOpen] = React.useState(false);
    const [notificationModalData, setNotificationModalData] = React.useState<{
        title: string;
        message: string;
        type: 'success' | 'error' | 'warning' | 'info';
    } | null>(null);

    const showConfirmModal = (data: typeof confirmModalData) => {
        setConfirmModalData(data);
        setConfirmModalOpen(true);
    };

    const showNotificationModal = (data: typeof notificationModalData) => {
        setNotificationModalData(data);
        setNotificationModalOpen(true);
    };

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
    const [templateStates, setTemplateStates] = React.useState<Record<string, 'KEEP' | 'DROP' | 'ADD' | 'NONE'>>({});
    const [templateModalOpen, setTemplateModalOpen] = React.useState(false);
    const [currentPlanChange, setCurrentPlanChange] = React.useState<{
        targetPlanKey: string;
        cadence: "monthly" | "yearly";
        changeType: 'upgrade' | 'downgrade' | 'reactivate';
    } | null>(null);

    // Enhanced upgrade/downgrade flow state
    const [upgradeFlowStep, setUpgradeFlowStep] = React.useState<'templates' | 'addons' | null>(null);

    // Delete Account state

    const [open, setOpen] = React.useState(false);
    const [step, setStep] = React.useState<"reason" | "password">("reason");
    const [reason, setReason] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [reasonError, setReasonError] = React.useState(false);

    const [deleteInfo, setDeleteInfo] = React.useState<any>(null);
    const [openConfirmDialog, setOpenConfirmDialog] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);

    // API Hooks
    const { data: currentSubscription, isLoading: isLoadingSubscription, error: subscriptionError } = useGetCurrentSubscriptionQuery();
    const { data: plansCatalog, isLoading: isLoadingPlans, error: plansError } = useGetPlansCatalogQuery();
    const { data: credits, isLoading: isLoadingCredits, error: creditsError } = useGetCreditsQuery();
    const { data: addonsCatalog, isLoading: isLoadingAddons, error: addonsError } = useGetAddonsCatalogQuery({ activeOnly: true });
    const { data: meData, isLoading: isLoadingMe, error: meError } = useGetMeQuery();
    const { data: billingTransactions, isLoading: isLoadingTransactions, error: transactionsError } = useGetBillingTransactionsQuery();
    const { data: templatesData, isLoading: isLoadingTemplates, error: templatesError } = useGetTemplatesForSubscriptionQuery();
    const { data: selectedTemplatesData, isLoading: isLoadingSelectedTemplates, error: selectedTemplatesError } = useGetSelectedTemplatesQuery();

    // Get plan details for addon services modal
    const currentPlanKey = currentSubscription?.subscription?.planKey;
    const targetPlanKey = currentPlanChange?.targetPlanKey;

    // For upgrade flow, get target plan details; otherwise get current plan details
    const planKeyForAddons = upgradeFlowStep === 'addons' ? targetPlanKey : currentPlanKey;

    const { data: planDetails, isLoading: isLoadingPlanDetails, error: planDetailsError } = useGetPlanByKeyQuery(
        { planKey: planKeyForAddons || '' },
        { skip: !planKeyForAddons || !addonsModalOpen }
    );

    // API Mutations
    const [purchaseAddons, { isLoading: isPurchasing }] = usePurchaseAddonsMutation();
    const [cancelSubscription, { isLoading: isCancelling }] = useCancelSubscriptionMutation();
    const [changePlan, { isLoading: isChangingPlan }] = useChangePlanMutation();
    const [restartPlan, { isLoading: isRestartingPlan }] = useRestartPlanMutation();

    // Delete API Hooks
    const [deleteAccount, { isLoading: isDeleteLoad }] = useDeleteAccountMutation();

    // Helper functions
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Determine if plan change is upgrade or downgrade
    const getPlanChangeType = (currentPlan: any, targetPlan: any): 'upgrade' | 'downgrade' | 'same' | 'reactivate' => {
        if (!currentPlan || !targetPlan) return 'same';

        // If subscription is canceled, treat same plan as reactivation
        if (currentSubscription?.subscription?.status === 'canceled' && currentPlan.key === targetPlan.key) {
            return 'reactivate';
        }

        const currentSortOrder = currentPlan.sortOrder || 0;
        const targetSortOrder = targetPlan.sortOrder || 0;

        if (targetSortOrder > currentSortOrder) return 'upgrade';
        if (targetSortOrder < currentSortOrder) return 'downgrade';
        return 'same';
    };

    const getCurrentPlan = () => {
        if (!currentSubscription || !plansCatalog) return null;
        return plansCatalog.find(plan => plan.key === currentSubscription.subscription.planKey);
    };

    const getTargetPlan = (planKey: string) => {
        if (!plansCatalog) return null;
        return plansCatalog.find(plan => plan.key === planKey);
    };

    const getInitials = (fullName: string) => {
        if (!fullName) return '';
        const names = fullName.split(' ');
        return names.map(name => name.charAt(0).toUpperCase()).join('');
    };

    // Helper function to get current plan details (available for future use)
    // const getCurrentPlanDetails = () => {
    //     if (!currentSubscription || !plansCatalog) return null;
    //     return plansCatalog.find(plan => plan.key === currentSubscription.subscription.planKey);
    // };

    // Check if addon is already purchased
    const isAddonPurchased = (addonKey: string): boolean => {
        return currentSubscription?.subscription?.addons?.some(addon => addon.key === addonKey) || false;
    };

    // Get addon quantity restrictions
    const getAddonQuantityRestrictions = (addonKey: string) => {
        const restrictions: Record<string, { maxQuantity: number; defaultQuantity: number }> = {
            'view_logs_addon': { maxQuantity: 1, defaultQuantity: 1 },
            // Add more restrictions as needed
        };
        return restrictions[addonKey] || { maxQuantity: 999, defaultQuantity: 1 };
    };

    // Handle addon selection
    const handleAddonChange = (addonKey: string, field: 'selected' | 'quantity', value: boolean | number) => {
        const restrictions = getAddonQuantityRestrictions(addonKey);
        const isPurchased = isAddonPurchased(addonKey);

        setSelectedAddons((prev: Record<string, AddonSelection>) => ({
            ...prev,
            [addonKey]: {
                selected: prev[addonKey]?.selected || false,
                quantity: prev[addonKey]?.quantity || 0,
                [field]: value,
                // If unchecking, reset quantity to 0
                ...(field === 'selected' && !value ? { quantity: 0 } : {}),
                // If checking, set to appropriate default quantity
                ...(field === 'selected' && value && (!prev[addonKey] || prev[addonKey].quantity === 0) ? { quantity: restrictions.defaultQuantity } : {}),
                // Enforce max quantity limit only for View Logs if not purchased, otherwise no limit
                ...(field === 'quantity' && typeof value === 'number' ? {
                    quantity: addonKey === 'view_logs_addon' && !isPurchased
                        ? Math.min(Math.max(value, 0), restrictions.maxQuantity)
                        : Math.max(value, 0)
                } : {})
            }
        }));
    };

    // Handle addon purchase
    const handlePurchaseAddons = async () => {
        // Check if we're in upgrade flow
        if (upgradeFlowStep === 'addons' && currentPlanChange) {
            // Finalize the upgrade with selected addons and templates
            const { targetPlanKey, cadence, changeType } = currentPlanChange;
            const targetPlan = getTargetPlan(targetPlanKey);
            const planName = targetPlan?.name || targetPlanKey;

            const addonLines = (Object.entries(selectedAddons) as [string, AddonSelection][])
                .filter(([, addon]) => addon.selected && addon.quantity > 0)
                .map(([addonKey, addon]) => ({
                    addonKey,
                    quantity: addon.quantity
                }));

            let message = `Are you sure you want to upgrade to ${planName}?`;
            const addedTemplatesCount = Object.values(templateStates).filter(state => state === 'ADD').length;
            if (addedTemplatesCount > 0) {
                message += ` You will add ${addedTemplatesCount} template${addedTemplatesCount > 1 ? 's' : ''}.`;
            }
            if (addonLines.length > 0) {
                message += ` You will also add ${addonLines.length} addon${addonLines.length > 1 ? 's' : ''}.`;
            }

            setAddonsModalOpen(false);
            setUpgradeFlowStep(null);

            showConfirmModal({
                title: 'Confirm Upgrade',
                message,
                confirmText: 'Upgrade Plan',
                type: 'info',
                onConfirm: () => performPlanChangeWithAddons(targetPlanKey, cadence, changeType, addonLines)
            });
            return;
        }

        // Original addon purchase logic for standalone purchases
        try {
            const lines = (Object.entries(selectedAddons) as [string, AddonSelection][])
                .filter(([, addon]) => addon.selected && addon.quantity > 0)
                .map(([addonKey, addon]) => ({
                    addonKey,
                    quantity: addon.quantity
                }));

            if (lines.length === 0) {
                showNotificationModal({
                    title: 'No Add-ons Selected',
                    message: 'Please select at least one add-on before proceeding.',
                    type: 'warning'
                });
                return;
            }

            const response = await purchaseAddons({
                lines,
                successUrl: getBillingSuccessUrl(),
                cancelUrl: getBillingCancelUrl()
            }).unwrap();

            // Redirect to checkout URL
            if (response.stripeCheckoutSessionUrl) {
                window.location.href = response.stripeCheckoutSessionUrl;
            }
        } catch (error) {
            console.error('Failed to purchase addons:', error);
            showNotificationModal({
                title: 'Purchase Failed',
                message: 'Failed to purchase add-ons. Please try again.',
                type: 'error'
            });
        }
    };

    // Handle subscription cancellation
    const handleCancelSubscription = async () => {
        showConfirmModal({
            title: 'Cancel Subscription',
            message: 'Are you sure you want to cancel your subscription? This action cannot be undone.',
            confirmText: 'Cancel Subscription',
            type: 'warning',
            onConfirm: performCancelSubscription
        });
    };

    const performCancelSubscription = async () => {
        try {
            await cancelSubscription().unwrap();
            showNotificationModal({
                title: 'Subscription Cancelled',
                message: 'Your subscription has been cancelled successfully.',
                type: 'success'
            });
            // Refresh the subscription data after a short delay
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        } catch (error) {
            console.error('Failed to cancel subscription:', error);
            showNotificationModal({
                title: 'Cancellation Failed',
                message: 'Failed to cancel subscription. Please try again.',
                type: 'error'
            });
        }
    };

    // Handle plan change (upgrade/downgrade)
    const handlePlanChange = React.useCallback(async (targetPlanKey: string, cadence: "monthly" | "yearly" = "monthly") => {
        try {
            console.log('handlePlanChange called with:', { targetPlanKey, cadence }); // Debug log

            const currentPlan = getCurrentPlan();
            const targetPlan = getTargetPlan(targetPlanKey);
            const changeType = getPlanChangeType(currentPlan, targetPlan);

            console.log('Plan change details:', { currentPlan: currentPlan?.key, targetPlan: targetPlan?.key, changeType }); // Debug log

            if (changeType === 'same') {
                showNotificationModal({
                    title: 'Same Plan',
                    message: 'You are already on this plan.',
                    type: 'info'
                });
                return;
            }

            // Set current plan change context for template selection
            setCurrentPlanChange({
                targetPlanKey,
                cadence,
                changeType
            });

            // For upgrades or downgrades, show template selection modal
            if (changeType === 'upgrade' || changeType === 'downgrade') {
                console.log('Opening template modal for:', changeType); // Debug log

                // Initialize template states based on current selected templates
                const initialStates: Record<string, 'KEEP' | 'DROP' | 'ADD'> = {};

                // Set current templates to KEEP by default
                selectedTemplatesData?.templates?.forEach(template => {
                    initialStates[template.id] = 'KEEP';
                });

                setTemplateStates(initialStates);
                setTemplateModalOpen(true);

                console.log('Template modal should be open now, templateModalOpen state set to true'); // Debug log
            } else {
                // For reactivation, proceed directly
                const actionText = 'Reactivate';
                const planName = targetPlan?.name || targetPlanKey;

                showConfirmModal({
                    title: `${actionText} Plan`,
                    message: `Are you sure you want to reactivate your ${planName} subscription?`,
                    confirmText: `${actionText} Plan`,
                    type: 'info',
                    onConfirm: () => performPlanChange(targetPlanKey, cadence, changeType)
                });
            }
        } catch (error) {
            console.error('Error initiating plan change:', error);
            showNotificationModal({
                title: 'Plan Change Error',
                message: 'Failed to initiate plan change. Please try again.',
                type: 'error'
            });
        }
    }, [getCurrentPlan, getTargetPlan, getPlanChangeType, showNotificationModal, setCurrentPlanChange, setTemplateModalOpen, showConfirmModal]);

    // Auto-trigger upgrade flow from sidebar
    React.useEffect(() => {
        const upgradeParam = searchParams.get('upgrade');
        if (upgradeParam && plansCatalog && currentSubscription) {
            // Find the target plan
            const targetPlan = plansCatalog.find(plan => plan.key === upgradeParam);
            if (targetPlan) {
                console.log('Auto-triggering upgrade flow for:', upgradeParam); // Debug log

                // Clear the URL parameter
                setSearchParams(new URLSearchParams());

                // Trigger the upgrade flow
                setTimeout(() => {
                    console.log('Calling handlePlanChange for:', upgradeParam); // Debug log
                    handlePlanChange(upgradeParam, 'monthly');
                }, 500); // Small delay to ensure page is loaded
            }
        }
    }, [searchParams, plansCatalog, currentSubscription, setSearchParams, handlePlanChange]);

    const performPlanChange = async (targetPlanKey: string, cadence: "monthly" | "yearly", changeType: 'upgrade' | 'downgrade' | 'reactivate') => {
        try {
            // Build template intents based on template states
            const templateIntents = Object.entries(templateStates)
                .filter(([, intent]) => intent !== 'NONE') // Exclude templates with no state change
                .map(([templateId, intent]) => ({
                    templateId,
                    intent: intent as 'KEEP' | 'ADD' | 'DROP', // Type assertion after filtering
                    allocation: intent === 'ADD' ? 'PLAN' as const : undefined
                }));

            const response = await changePlan({
                targetPlanKey,
                cadence,
                addonLines: [], // No addons by default - will be enhanced later
                templateIntents,
                successUrl: getBillingSuccessUrl(),
                cancelUrl: getBillingCancelUrl()
            }).unwrap();

            // Redirect to Stripe checkout URL if available
            if (response.stripeCheckoutSessionUrl) {
                window.location.href = response.stripeCheckoutSessionUrl;
            } else {
                const actionText = changeType === 'upgrade' ? 'Upgrade' :
                    changeType === 'downgrade' ? 'Downgrade' :
                        changeType === 'reactivate' ? 'Reactivation' : 'Plan Change';
                showNotificationModal({
                    title: `${actionText} Initiated`,
                    message: `Your ${actionText.toLowerCase()} has been initiated successfully.`,
                    type: 'success'
                });
            }
        } catch (error) {
            console.error('Failed to change plan:', error);
            showNotificationModal({
                title: 'Plan Change Failed',
                message: `Failed to ${changeType === 'reactivate' ? 'reactivate' : changeType} plan. Please try again.`,
                type: 'error'
            });
        }
    };

    const performPlanChangeWithAddons = async (targetPlanKey: string, cadence: "monthly" | "yearly", changeType: 'upgrade' | 'downgrade' | 'reactivate', addonLines: { addonKey: string; quantity: number }[]) => {
        try {
            // Build template intents based on template states
            const templateIntents = Object.entries(templateStates)
                .filter(([, intent]) => intent !== 'NONE') // Exclude templates with no state change
                .map(([templateId, intent]) => ({
                    templateId,
                    intent: intent as 'KEEP' | 'ADD' | 'DROP', // Type assertion after filtering
                    allocation: intent === 'ADD' ? 'PLAN' as const : undefined
                }));

            const response = await changePlan({
                targetPlanKey,
                cadence,
                addonLines,
                templateIntents,
                successUrl: getBillingSuccessUrl(),
                cancelUrl: getBillingCancelUrl()
            }).unwrap();

            // Redirect to Stripe checkout URL if available
            if (response.stripeCheckoutSessionUrl) {
                window.location.href = response.stripeCheckoutSessionUrl;
            } else {
                const actionText = changeType === 'upgrade' ? 'Upgrade' :
                    changeType === 'downgrade' ? 'Downgrade' :
                        changeType === 'reactivate' ? 'Reactivation' : 'Plan Change';
                showNotificationModal({
                    title: `${actionText} Initiated`,
                    message: `Your ${actionText.toLowerCase()} has been initiated successfully.`,
                    type: 'success'
                });
            }
        } catch (error) {
            console.error('Failed to change plan with addons:', error);
            showNotificationModal({
                title: 'Plan Change Failed',
                message: `Failed to ${changeType === 'reactivate' ? 'reactivate' : changeType} plan with addons. Please try again.`,
                type: 'error'
            });
        }
    };

    // Handle restart plan (for "Buy Again" button on cancelled subscriptions)
    const handleRestartPlan = async (planKey: string, cadence: "monthly" | "yearly" = "monthly") => {
        try {
            const targetPlan = getTargetPlan(planKey);
            const planName = targetPlan?.name || planKey;

            showConfirmModal({
                title: 'Buy Again',
                message: `Are you sure you want to restart your ${planName} subscription?`,
                confirmText: 'Buy Again',
                type: 'info',
                onConfirm: () => performRestartPlan(planKey, cadence)
            });
        } catch (error) {
            console.error('Error initiating plan restart:', error);
            showNotificationModal({
                title: 'Plan Restart Error',
                message: 'Failed to initiate plan restart. Please try again.',
                type: 'error'
            });
        }
    };

    const performRestartPlan = async (planKey: string, cadence: "monthly" | "yearly") => {
        try {
            const response = await restartPlan({
                planKey,
                cadence,
                successUrl: getDashboardBillingSuccessUrl(),
                cancelUrl: getDashboardBillingCancelUrl()
            }).unwrap();

            // Redirect to Stripe checkout URL
            if (response.stripeCheckoutSessionUrl) {
                window.location.href = response.stripeCheckoutSessionUrl;
            } else {
                showNotificationModal({
                    title: 'Restart Initiated',
                    message: 'Your plan restart has been initiated successfully.',
                    type: 'success'
                });
            }
        } catch (error) {
            console.error('Failed to restart plan:', error);
            showNotificationModal({
                title: 'Plan Restart Failed',
                message: 'Failed to restart plan. Please try again.',
                type: 'error'
            });
        }
    };

    // Loading state
    if (isLoadingSubscription || isLoadingPlans || isLoadingCredits || isLoadingAddons || isLoadingMe || isLoadingTemplates || isLoadingSelectedTemplates) {
        return (
            <div className="flex justify-center items-center h-64">
                <CircularProgress />
            </div>
        );
    }

    // Error state
    if (subscriptionError || plansError || creditsError || addonsError || meError || templatesError || selectedTemplatesError) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-red-500">Error loading data. Please try again.</div>
            </div>
        );
    }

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
                reason,                              // from state
                password,                            // from state
                dryRun: true                        // warning for  delete
            }).unwrap();
            console.log(res)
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
                reason,                              // from state
                password,                            // from state
                dryRun: false                        // final   delete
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
    const handleTemplateStateChange = (templateId: string, state: 'KEEP' | 'DROP' | 'ADD' | 'NONE') => {
        setTemplateStates(prev => ({
            ...prev,
            [templateId]: state
        }));
    };


    const handleTemplateConfirmation = () => {
        if (!currentPlanChange) return;

        const { targetPlanKey } = currentPlanChange;
        const targetPlan = getTargetPlan(targetPlanKey);
        const requiredTemplateCount = targetPlan?.defaultTemplateLimit || 0;

        // Count templates that will be active (KEEP + ADD)
        const activeTemplateCount = Object.values(templateStates).filter(
            state => state === 'KEEP' || state === 'ADD'
        ).length;

        // Validate exact template count requirement
        if (activeTemplateCount !== requiredTemplateCount) {
            showNotificationModal({
                title: 'Template Selection Required',
                message: `You must have exactly ${requiredTemplateCount} template${requiredTemplateCount !== 1 ? 's' : ''} for this plan. Currently you will have: ${activeTemplateCount}`,
                type: 'warning'
            });
            return;
        }

        // Proceed to addon selection (mandatory step for both upgrade and downgrade)
        setTemplateModalOpen(false);
        setUpgradeFlowStep('addons');
        setAddonsModalOpen(true);
    };

    const handleTemplateModalClose = () => {
        setTemplateModalOpen(false);
        setCurrentPlanChange(null);
        setTemplateStates({});
        setUpgradeFlowStep(null);
    };

    return (
        <>

            {/* Step-wise Popup  for Delete Account*/}
            <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
                <DialogTitle>
                    {step === "reason" ? "Why are you deleting your account?" : "Confirm with password"}
                    <IconButton
                        aria-label="close"
                        onClick={handleClose}
                        sx={{ position: "absolute", right: 8, top: 8 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent dividers>
                    {step === "reason" ? (
                        <TextField
                            fullWidth
                            label="Reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            margin="normal"
                            error={reasonError}
                            helperText={reasonError ? "Please provide a reason." : ""}
                        />
                    ) : (
                        <TextField
                            fullWidth
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            margin="normal"
                        />
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    {step === "reason" ? (
                        <Button onClick={handleNext} variant="contained" color="primary">
                            Next
                        </Button>
                    ) : (
                        <Button
                            onClick={handleDeleteDryRun}
                            color="error"
                            variant="contained"
                            disabled={isDeleteLoad}
                        >
                            Delete
                            {isDeleteLoad && (
                                <CircularProgress
                                    size={18}
                                    sx={{ marginLeft: 1, color: "white" }} // spacing + white color
                                />
                            )}
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            {/* Final Delete */}

            <Dialog
                open={openConfirmDialog}
                onClose={(reason) => {
                    if (reason !== "backdropClick" && reason !== "escapeKeyDown") {
                        setOpenConfirmDialog(false);
                    }
                }}
                disableEscapeKeyDown
            >
                <DialogTitle fontWeight="bold" color="error">
                    Are you absolutely sure?
                </DialogTitle>

                <DialogContent dividers>
                    <DialogContentText component="div">
                        If you delete your account:
                        <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                            <li>Your profile will be deleted</li>
                            <li>
                                <b>{deleteInfo?.agentsCount ?? 0}</b> agents will be removed
                            </li>
                            <li>Associated users will also be removed</li>
                        </ul>
                    </DialogContentText>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={() => setOpenConfirmDialog(false)}
                        variant="outlined"
                        color="inherit"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleFinalDelete}
                        color="error"
                        variant="contained"
                        disabled={isDelete}
                    >
                        Confirm Delete
                        {isDelete && (
                            <CircularProgress size={18} sx={{ ml: 1, color: "white" }} />
                        )}
                    </Button>
                </DialogActions>
            </Dialog>




            <div className="flex">
                {/* RIGHT PANEL */}
                <div className="w-full max-h-screen overflow-auto px-8 py-6 bg-[#FBFAFF] dark:bg-transparent">
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">

                    </div>

                    <div className="mt-4">
                        <div className="flex flex-wrap -m-3">

                            <div className="flex flex-col w-1/3 p-3 gap-6">
                                <div className="wh-box flex flex-col items-center">
                                    <Avatar
                                        alt={getInitials(meData?.data?.fullName || '')}
                                        src={meData?.data?.avatarUrl || "/static/images/avatar/1.jpg"}
                                        className="!w-36 !h-36 !bg-[#1EADEF] !text-[68px] font-semibold"
                                    >
                                        {getInitials(meData?.data?.fullName || '')}
                                    </Avatar>
                                    <h2 className="text-gray-900 dark:text-white text-[28px] leading-[36px] font-semibold text-center mt-2.5 first:mt-0">
                                        {meData?.data?.fullName || 'Loading...'}
                                    </h2>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] text-center mt-1">
                                        {meData?.data?.email || 'Loading...'}
                                    </span>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] text-center mt-5">
                                        {currentSubscription?.subscription.planName || 'Loading...'}
                                    </span>
                                    <span className="text-gray-600 text-sm bg-gray-100 rounded-[20px] px-3 py-2.5 mt-1">
                                        Member Since - {meData?.data?.profile?.createdAt ? formatDate(meData.data.profile.createdAt) : 'Loading...'}
                                    </span>
                                </div>
                                <div className="wh-box flex flex-col items-start">
                                    <h2 className="text-gray-900 dark:text-white text-[28px] leading-[36px] font-semibold mt-2.5 first:mt-0">Invoice History</h2>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-3">View and download your billing history</span>
                                    <button
                                        className="w-full py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none mt-5"
                                        onClick={handleOpenInvoiceHistoryModal}
                                    >
                                        View Invoice History
                                    </button>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-4">Access all your past invoices and payment records.</span>
                                </div>
                                <div className="wh-box flex flex-col items-start">
                                    <h2 className="text-gray-900 dark:text-white text-[28px] leading-[36px] font-semibold mt-2.5 first:mt-0">Danger Zone</h2>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-3">Irreversible and destructive actions</span>
                                    <button
                                        onClick={() => setOpen(true)}
                                        className="w-full py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none mt-5">Delete Account</button>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-4">This will permanently delete your account and all associated data.</span>
                                </div>
                            </div>

                            <div className="flex flex-col w-2/3 p-3 gap-6">

                                {/* Only show My Current Plan if subscription exists */}
                                {currentSubscription?.subscription && (
                                    <div className="wh-box">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">My Current Plan</h3>
                                            {currentSubscription.subscription.status && (
                                                <span className={`inline-flex items-center text-sm font-semibold rounded-[10px] px-3 py-1 min-h-[34px] border ${currentSubscription.subscription.status === 'active' ? 'text-green-600 border-green-600 bg-transparent' :
                                                    currentSubscription.subscription.status === 'trialing' ? 'text-blue-600 border-blue-600 bg-transparent' :
                                                        currentSubscription.subscription.status === 'past_due' ? 'text-orange-600 border-orange-600 bg-transparent' :
                                                            currentSubscription.subscription.status === 'canceled' ? 'text-red-600 border-red-600 bg-transparent' :
                                                                'text-gray-600 border-gray-600 bg-transparent'
                                                    }`}>
                                                    {currentSubscription.subscription.status.charAt(0).toUpperCase() + currentSubscription.subscription.status.slice(1)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
                                            <div className="inline-flex flex-wrap gap-3">
                                                <span className="inline-flex items-center text-brand-600 text-md leading-[20px] font-semibold text-center bg-[#E5DDFF] rounded-[10px] px-3 py-1 min-h-[34px]">
                                                    {currentSubscription.subscription.planName}
                                                </span>
                                                <span className="inline-flex items-center text-gray-600 text-sm bg-gray-100 rounded-[10px] px-3 py-1 min-h-[34px]">
                                                    Started on - {formatDate(currentSubscription.subscription.window.start)}
                                                </span>
                                            </div>
                                            <div className="inline-flex flex-wrap gap-3 ml-auto">
                                                <span className="inline-flex items-center text-gray-600 text-sm bg-gray-100 rounded-[10px] px-3 py-1 min-h-[34px]">
                                                    {currentSubscription.subscription.status === 'canceled' ? 'Expired' : `Expires On - ${formatDate(currentSubscription.subscription.window.end)}`}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200">
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                <div className="inline-flex items-center flex-wrap gap-3">
                                                    {currentSubscription.subscription.limits.agentLimit} Premium AI Agent{currentSubscription.subscription.limits.agentLimit > 1 ? 's' : ''}
                                                    {/* <button className="inline-flex items-center gap-1 w-auto h-7 pl-2 pr-1 py-1 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:border-blue-500 text-sm self-center cursor-pointer" onClick={handleClick1}>Select {currentSubscription.subscription.limits.agentLimit} agent{currentSubscription.subscription.limits.agentLimit > 1 ? 's' : ''} <img src="/images/icons/down-arrow.svg" alt="" className="h-5 w-auto"/>
                                                    </button>
                                                    <Menu anchorEl={anchorEl1} open={open1} onClose={handleClose1}>
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Inbound Lead Qualifier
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
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> LinkedIn Lead Researcher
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
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Intercom Auto-Responder for AI-Driven Customer Support
                                                            </label>
                                                        </MenuItem>
                                                    </Menu> */}
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                <div className="inline-flex flex-wrap">Access Integrations</div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                <div className="inline-flex flex-wrap">
                                                    {currentSubscription.subscription.limits.creditsLimit?.toLocaleString() || credits?.limit?.toLocaleString() || '0'} Credits (Tasks ran)
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                <div className="inline-flex flex-wrap">Basic support</div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                <div className="inline-flex flex-wrap">
                                                    {currentSubscription.subscription.limits.templateLimit || 'Unlimited'} Knowledge Templates
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap justify-between mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700">
                                            {currentSubscription.subscription.status === 'canceled' ? (
                                                // Canceled subscription: Show Buy Again button only
                                                <button
                                                    className="py-2 px-3 min-h-11 text-white font-semibold rounded-[8px] bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-[0px_1px_2px_0px_rgba(147,51,234,1)] transition cursor-pointer outline-none ml-auto"
                                                    onClick={() => {
                                                        const currentPlan = getCurrentPlan();
                                                        if (currentPlan) {
                                                            handleRestartPlan(currentPlan.key, 'monthly');
                                                        }
                                                    }}
                                                    disabled={isRestartingPlan}
                                                >
                                                    {isRestartingPlan ? 'Processing...' : 'Buy Again'}
                                                </button>
                                            ) : (
                                                // Active subscription: Show both buttons
                                                <>
                                                    <button
                                                        className="py-2 px-3 min-h-11 text-[#616161] font-semibold rounded-[8px] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80 transition cursor-pointer outline-none"
                                                        onClick={handleOpenAddonsModal}
                                                    >
                                                        Addon services
                                                    </button>
                                                    <button
                                                        className="py-2 px-3 min-h-11 text-[#FF1A1A] font-semibold rounded-[8px] border-1 border-[#FF1A1A] hover:text-white hover:bg-[#FF1A1A] shadow-[0px_1px_2px_0px_rgba(255,26,26,1)] transition cursor-pointer outline-none"
                                                        onClick={handleCancelSubscription}
                                                    >
                                                        {isCancelling ? 'Cancelling...' : (currentSubscription.subscription.upcoming.cancelAtPeriodEnd ? 'Reactivate Subscription' : 'Stop Subscription')}
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Dynamic Plans Catalog */}
                                {plansCatalog?.filter(plan => plan.key !== currentSubscription?.subscription.planKey).map((plan) => {
                                    const isPro = plan.key === 'pro';
                                    const isBusiness = plan.key === 'business';
                                    const isCustom = plan.key === 'custom';

                                    return (
                                        <div key={plan.key} className="wh-box">
                                            <h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">{plan.name}</h3>
                                            <div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
                                                {!isCustom ? (
                                                    <span className="text-gray-900 dark:text-white text-[36px] leading-[38px]">
                                                        Contact Sales <small className="text-gray-500 dark:text-gray-300 text-[24px]">/month</small>
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-600 dark:text-gray-200 text-[16px] leading-[20px]">
                                                        Flexible Pricing Options
                                                    </span>
                                                )}
                                            </div>
                                            {isBusiness && (
                                                <div className="flex flex-wrap mb-3">
                                                    <div className="inline-flex flex-wrap items-start gap-2 bg-brand-50 dark:bg-white/5 border-1 border-brand-200 dark:border-[var(--brand-500)]/40 p-0.75 pr-3 rounded-full text-brand-700 text-[12px] leading-[16px] font-medium">
                                                        <span className="bg-white dark:bg-white/80 border-1 border-brand-200 px-1.5 py-0.5 rounded-full">Just for you</span>
                                                        <span className="self-center">30% discount for annual signup</span>
                                                    </div>
                                                </div>
                                            )}
                                            <div className={`flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200`}>
                                                <div className={`flex items-start gap-3 p-2 ${isCustom ? 'w-full' : (isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]')}`}>
                                                    <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto" />
                                                    <div className="inline-flex items-center flex-wrap gap-3">
                                                        {plan.defaultAgentLimit ? (
                                                            isCustom ? 'Unlimited agent capacity' :
                                                                isBusiness ? 'Unlimited Premium AI Agents' :
                                                                    `${plan.defaultAgentLimit} Premium AI Agent${plan.defaultAgentLimit > 1 ? 's' : ''}`
                                                        ) : 'Unlimited Premium AI Agents'}
                                                        {isPro && (
                                                            <select name="" id="" className="w-auto h-7 px-2 py-1 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm self-center">
                                                                <option value="">Select {plan.defaultAgentLimit} agent{plan.defaultAgentLimit > 1 ? 's' : ''}</option>
                                                            </select>
                                                        )}
                                                    </div>
                                                </div>
                                                {!isCustom && (
                                                    <>
                                                        <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                            <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto" />
                                                            <div className="inline-flex flex-wrap">Access Integrations</div>
                                                        </div>
                                                        <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                            <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto" />
                                                            <div className="inline-flex flex-wrap">
                                                                {plan.defaultCreditLimit ? `${plan.defaultCreditLimit.toLocaleString()} Credits${isBusiness ? '' : ' (Tasks ran)'}` : 'Unlimited Credits'}
                                                            </div>
                                                        </div>
                                                        {(isPro || isBusiness) && (
                                                            <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                                <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto" />
                                                                <div className="inline-flex flex-wrap">Audit Logs & Reporting</div>
                                                            </div>
                                                        )}
                                                        <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                            <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto" />
                                                            <div className="inline-flex flex-wrap">
                                                                {plan.defaultTemplateLimit ? `${plan.defaultTemplateLimit} Knowledge Templates` : 'Unlimited Knowledge Templates'}
                                                            </div>
                                                        </div>
                                                        <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                            <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto" />
                                                            <div className="inline-flex flex-wrap">
                                                                {isPro ? 'Premium support' : isBusiness ? 'Dedicated support team' : 'Basic support'}
                                                            </div>
                                                        </div>
                                                        {isBusiness && plan.includedMemberSeats && (
                                                            <div className="flex items-start gap-3 p-2 w-[50%]">
                                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                                <div className="inline-flex flex-wrap">{plan.includedMemberSeats} users (can add more at checkout)</div>
                                                            </div>
                                                        )}
                                                        {isBusiness && (
                                                            <div className="flex items-start gap-3 p-2 w-[50%]">
                                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                                <div className="inline-flex flex-wrap">Admin Controls</div>
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                                {isCustom && (
                                                    <>
                                                        <div className="flex items-start gap-3 p-2 w-full">
                                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                                Personalized setup of intelligent agents tailored to your workflows
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3 p-2 w-full">
                                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                                One-on-one support from a dedicated customer success expert
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3 p-2 w-full">
                                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                                Assurance your workflows will meet expectations or we'll make it right
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3 p-2 w-full">
                                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto" />
                                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                                Real-time assistance and hands-on onboarding
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                            <div className={`flex flex-wrap ${isCustom ? '' : 'justify-end'} mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700`}>
                                                <button
                                                    className={`${isCustom ? 'w-full' : ''} py-2 px-3 min-h-11 ${isCustom ? 'text-[#616161] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80' : 'bg-brand-600 hover:bg-[var(--brand-500)] text-white'} font-semibold rounded-[8px] transition cursor-pointer outline-none`}
                                                    onClick={() => {
                                                        if (isCustom) {
                                                            showNotificationModal({
                                                                title: 'Contact Sales',
                                                                message: 'Please contact our sales team for custom pricing and enterprise solutions.',
                                                                type: 'info'
                                                            });
                                                        } else {
                                                            handlePlanChange(plan.key, 'monthly');
                                                        }
                                                    }}
                                                >
                                                    {(isChangingPlan || isRestartingPlan) ? 'Processing...' :
                                                        isCustom ? 'Speak with Sales' :
                                                            (() => {
                                                                const currentPlan = getCurrentPlan();
                                                                const changeType = getPlanChangeType(currentPlan, plan);
                                                                return changeType === 'upgrade' ? 'Upgrade' :
                                                                    changeType === 'downgrade' ? 'Downgrade' :
                                                                        changeType === 'reactivate' ? 'Reactivate' : 'Select Plan';
                                                            })()
                                                    }
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}


                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {/* Addons Modal */}
            <Dialog
                open={addonsModalOpen}
                onClose={handleCloseAddonsModal}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl"
                }}
            >
                <DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
                    <div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white text-center w-full">
                            {upgradeFlowStep === 'addons' ? 'Step 3: Add Optional Services' : 'Addon Services'}
                        </h2>
                        <IconButton
                            onClick={handleCloseAddonsModal}
                            className="!absolute !top-4 !right-4 !bg-purple-600 hover:!bg-purple-700 !text-white !w-8 !h-8"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </div>
                </DialogTitle>
                <DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
                    {upgradeFlowStep === 'addons' && (
                        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h3 className="font-semibold text-green-800 dark:text-green-300">Upgrade in Progress</h3>
                            </div>
                            <div className="text-green-700 dark:text-green-300 text-sm">
                                You can optionally add services to your {currentPlanChange?.changeType || 'plan change'}. These are not required and can be added later.
                                <div className="mt-2 space-y-1">
                                    <div><strong>Target Plan:</strong> {plansCatalog?.find(p => p.key === currentPlanChange?.targetPlanKey)?.name || 'Loading...'}</div>
                                    {(() => {
                                        const activeTemplateCount = Object.values(templateStates).filter(
                                            state => state === 'KEEP' || state === 'ADD'
                                        ).length;
                                        return activeTemplateCount > 0 && (
                                            <div><strong>Templates configured:</strong> {activeTemplateCount}</div>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                    )}

                    {(isLoadingAddons || isLoadingPlanDetails) ? (
                        <div className="flex justify-center items-center py-8">
                            <CircularProgress size={24} />
                        </div>
                    ) : (addonsError || planDetailsError) ? (
                        <div className="text-center py-8">
                            <div className="text-red-500">Error loading data. Please try again.</div>
                        </div>
                    ) : (
                        <div className="w-full space-y-6">
                            {/* Current Plan Features */}
                            {/* {planDetails && (
                                <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-700">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                        Your Current Plan: {planDetails.name}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                                        <div>
                                            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Template Limit</h4>
                                            <div className="text-purple-600 dark:text-purple-400 font-semibold">
                                                {planDetails.defaultTemplateLimit} template{planDetails.defaultTemplateLimit !== 1 ? 's' : ''}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Credit Limit</h4>
                                            <div className="text-purple-600 dark:text-purple-400 font-semibold">
                                                {planDetails.defaultCreditLimit?.toLocaleString()} credits
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Agent Limit</h4>
                                            <div className="text-purple-600 dark:text-purple-400 font-semibold">
                                                {planDetails.defaultAgentLimit} agent{planDetails.defaultAgentLimit !== 1 ? 's' : ''}
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Available Features</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {planDetails.features && planDetails.features.length > 0 ? (
                                                planDetails.features.map((feature, index) => (
                                                    <span 
                                                        key={index}
                                                        className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium"
                                                    >
                                                        {feature.name}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-gray-500 dark:text-gray-400 text-sm">No features available</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )} */}

                            {/* Add-ons Section */}
                            {upgradeFlowStep === 'addons' && (
                                <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                                    <div className="text-blue-700 dark:text-blue-300 text-sm">
                                        <strong>Showing add-ons available for:</strong> {planDetails?.name || 'Loading...'}
                                    </div>
                                </div>
                            )}

                            {addonsCatalog && addonsCatalog.length > 0 ? (
                                <div>
                                    {/* Header */}
                                    <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-t-lg px-6 py-4 grid grid-cols-3 gap-4">
                                        <div className="text-white font-semibold text-lg">Add-On</div>
                                        <div className="text-white font-semibold text-lg text-center">Quantity</div>
                                        <div className="text-white font-semibold text-lg text-right">Price</div>
                                    </div>

                                    {/* Addon Rows */}
                                    <div className="border border-gray-200 dark:border-neutral-600 border-t-0 rounded-b-lg bg-white dark:bg-neutral-700">
                                        {(() => {
                                            const eligibleAddons = Array.from(addonsCatalog)
                                                .filter((addon) => !planDetails?.eligibleAddonKeys || planDetails.eligibleAddonKeys.includes(addon.key))
                                                .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

                                            return eligibleAddons.map((addon, index) => {
                                                const getPrice = () => {
                                                    if (addon.key === 'additional_user_seat') return '$24.00/user/month';
                                                    if (addon.key === 'agent_template') return '$58.50 Per template';
                                                    if (addon.key === 'credit_pack_10k') return '$72.00/month';
                                                    if (addon.key === 'view_logs_addon') return '$19.00/month';
                                                    return 'Contact Sales';
                                                };

                                                const getDisplayName = () => {
                                                    if (addon.key === 'credit_pack_10k') return 'Credit Pack (10,000 credits)';
                                                    return addon.name;
                                                };

                                                const isPurchased = isAddonPurchased(addon.key);
                                                const restrictions = getAddonQuantityRestrictions(addon.key);
                                                const isViewLogsAndPurchased = addon.key === 'view_logs_addon' && isPurchased;

                                                return (
                                                    <div
                                                        key={addon.id}
                                                        className={`px-6 py-4 grid grid-cols-3 gap-4 items-center ${index !== eligibleAddons.length - 1 ? 'border-b border-gray-200 dark:border-neutral-600' : ''
                                                            } ${isViewLogsAndPurchased ? 'bg-gray-50 dark:bg-neutral-750 opacity-75' : ''}`}
                                                    >
                                                        {/* Add-On Column */}
                                                        <div className="flex items-center gap-3">
                                                            {isViewLogsAndPurchased ? (
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center">
                                                                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                                                        </svg>
                                                                    </div>
                                                                    <span className="text-gray-700 dark:text-neutral-200 font-medium">{getDisplayName()}</span>
                                                                    <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-semibold rounded-full">
                                                                        Already Purchased
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="w-5 h-5 text-purple-600 bg-gray-100 dark:bg-neutral-600 border-gray-300 dark:border-neutral-500 rounded focus:ring-purple-500 focus:ring-2"
                                                                        checked={selectedAddons[addon.key]?.selected || false}
                                                                        onChange={(e) => handleAddonChange(addon.key, 'selected', e.target.checked)}
                                                                    />
                                                                    <span className="text-gray-700 dark:text-neutral-200 font-medium">{getDisplayName()}</span>
                                                                    {isPurchased && addon.key !== 'view_logs_addon' && (
                                                                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-semibold rounded-full">
                                                                            Add More
                                                                        </span>
                                                                    )}
                                                                    {addon.key === 'view_logs_addon' && !isPurchased && (
                                                                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-semibold rounded-full">
                                                                            Max: {restrictions.maxQuantity}
                                                                        </span>
                                                                    )}
                                                                </>
                                                            )}
                                                        </div>

                                                        {/* Quantity Column */}
                                                        <div className="flex justify-center">
                                                            {isViewLogsAndPurchased ? (
                                                                <div className="w-16 px-3 py-2 bg-gray-100 dark:bg-neutral-600 text-gray-500 dark:text-neutral-400 rounded-md text-center font-medium">
                                                                    -
                                                                </div>
                                                            ) : (
                                                                <input
                                                                    type="number"
                                                                    className="w-16 px-3 py-2 border border-gray-300 dark:border-neutral-500 bg-white dark:bg-neutral-600 text-gray-900 dark:text-white rounded-md text-center focus:ring-2 focus:ring-purple-500 focus:border-purple-500 disabled:opacity-50"
                                                                    value={selectedAddons[addon.key]?.quantity || 0}
                                                                    min="0"
                                                                    max={addon.key === 'view_logs_addon' && !isPurchased ? restrictions.maxQuantity : 999}
                                                                    disabled={!selectedAddons[addon.key]?.selected}
                                                                    onChange={(e) => {
                                                                        const value = parseInt(e.target.value) || 0;
                                                                        const maxValue = addon.key === 'view_logs_addon' && !isPurchased ? restrictions.maxQuantity : 999;
                                                                        const clampedValue = Math.min(value, maxValue);
                                                                        handleAddonChange(addon.key, 'quantity', clampedValue);
                                                                    }}
                                                                />
                                                            )}
                                                        </div>

                                                        {/* Price Column */}
                                                        <div className="text-right text-gray-700 dark:text-neutral-200 font-medium">
                                                            {isViewLogsAndPurchased ? (
                                                                <span className="text-green-600 dark:text-green-400 font-semibold">✓ Owned</span>
                                                            ) : (
                                                                getPrice()
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            });
                                        })()}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <div className="text-gray-500 dark:text-neutral-400">No add-ons available at the moment.</div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
                <DialogActions className="!p-6 !pt-4 !justify-center !bg-white dark:!bg-neutral-800">
                    {upgradeFlowStep === 'addons' ? (
                        <div className="flex gap-3">
                            <button
                                className="px-6 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-neutral-600 hover:bg-gray-200 dark:hover:bg-neutral-500 font-medium rounded-lg transition-colors"
                                onClick={() => {
                                    setSelectedAddons({});
                                    handlePurchaseAddons();
                                }}
                            >
                                Skip Add-ons
                            </button>
                            <button
                                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-2 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                                onClick={handlePurchaseAddons}
                            >
                                {isPurchasing ? 'Processing...' : 'Continue with Upgrade'}
                            </button>
                        </div>
                    ) : (
                        <button
                            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 dark:from-purple-500 dark:to-purple-600 dark:hover:from-purple-600 dark:hover:to-purple-700 text-white font-semibold py-3 px-12 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                            onClick={handlePurchaseAddons}
                        >
                            {isPurchasing ? 'Processing...' : 'Buy Now'}
                        </button>
                    )}
                </DialogActions>
            </Dialog>

            {/* Confirmation Modal */}
            <Dialog
                open={confirmModalOpen}
                onClose={handleConfirmModalClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl"
                }}
            >
                <DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
                    <div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            {confirmModalData?.title}
                        </h2>
                        <IconButton
                            onClick={handleConfirmModalClose}
                            className="!absolute !top-4 !right-4 !bg-gray-100 hover:!bg-gray-200 dark:!bg-neutral-700 dark:hover:!bg-neutral-600 !text-gray-600 dark:!text-gray-300 !w-8 !h-8"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </div>
                </DialogTitle>
                <DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
                    <div className="flex items-start gap-4">
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${confirmModalData?.type === 'warning' ? 'bg-orange-100 dark:bg-orange-900/20' :
                            confirmModalData?.type === 'error' ? 'bg-red-100 dark:bg-red-900/20' :
                                'bg-blue-100 dark:bg-blue-900/20'
                            }`}>
                            {confirmModalData?.type === 'warning' && (
                                <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                            )}
                            {confirmModalData?.type === 'error' && (
                                <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                            {confirmModalData?.type === 'info' && (
                                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                        </div>
                        <div className="flex-1">
                            <p className="text-gray-700 dark:text-neutral-200 leading-relaxed">
                                {confirmModalData?.message}
                            </p>
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="!p-6 !pt-4 !justify-end !gap-3 !bg-white dark:!bg-neutral-800">
                    <button
                        className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-neutral-600 hover:bg-gray-200 dark:hover:bg-neutral-500 font-medium rounded-lg transition-colors"
                        onClick={handleConfirmModalClose}
                    >
                        Cancel
                    </button>
                    <button
                        className={`px-6 py-2 font-medium rounded-lg transition-colors text-white ${confirmModalData?.type === 'warning' ? 'bg-orange-600 hover:bg-orange-700' :
                            confirmModalData?.type === 'error' ? 'bg-red-600 hover:bg-red-700' :
                                'bg-blue-600 hover:bg-blue-700'
                            }`}
                        onClick={handleConfirmAction}
                    >
                        {confirmModalData?.confirmText || 'Confirm'}
                    </button>
                </DialogActions>
            </Dialog>

            {/* Notification Modal */}
            <Dialog
                open={notificationModalOpen}
                onClose={handleNotificationModalClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl"
                }}
            >
                <DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
                    <div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            {notificationModalData?.title}
                        </h2>
                        <IconButton
                            onClick={handleNotificationModalClose}
                            className="!absolute !top-4 !right-4 !bg-gray-100 hover:!bg-gray-200 dark:!bg-neutral-700 dark:hover:!bg-neutral-600 !text-gray-600 dark:!text-gray-300 !w-8 !h-8"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </div>
                </DialogTitle>
                <DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
                    <div className="flex items-start gap-4">
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${notificationModalData?.type === 'success' ? 'bg-green-100 dark:bg-green-900/20' :
                            notificationModalData?.type === 'error' ? 'bg-red-100 dark:bg-red-900/20' :
                                notificationModalData?.type === 'warning' ? 'bg-orange-100 dark:bg-orange-900/20' :
                                    'bg-blue-100 dark:bg-blue-900/20'
                            }`}>
                            {notificationModalData?.type === 'success' && (
                                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            )}
                            {notificationModalData?.type === 'error' && (
                                <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            )}
                            {notificationModalData?.type === 'warning' && (
                                <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                            )}
                            {notificationModalData?.type === 'info' && (
                                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                        </div>
                        <div className="flex-1">
                            <p className="text-gray-700 dark:text-neutral-200 leading-relaxed">
                                {notificationModalData?.message}
                            </p>
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="!p-6 !pt-4 !justify-center !bg-white dark:!bg-neutral-800">
                    <button
                        className={`px-8 py-3 font-semibold rounded-lg transition-colors text-white ${notificationModalData?.type === 'success' ? 'bg-green-600 hover:bg-green-700' :
                            notificationModalData?.type === 'error' ? 'bg-red-600 hover:bg-red-700' :
                                notificationModalData?.type === 'warning' ? 'bg-orange-600 hover:bg-orange-700' :
                                    'bg-blue-600 hover:bg-blue-700'
                            }`}
                        onClick={handleNotificationModalClose}
                    >
                        OK
                    </button>
                </DialogActions>
            </Dialog>

            {/* Invoice History Modal */}
            <Dialog
                open={invoiceHistoryModalOpen}
                onClose={handleCloseInvoiceHistoryModal}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl"
                }}
            >
                <DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
                    <div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Invoice History</h2>
                        <IconButton
                            onClick={handleCloseInvoiceHistoryModal}
                            className="!absolute !top-4 !right-4 !bg-blue-600 hover:!bg-blue-700 !text-white !w-8 !h-8"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </div>
                </DialogTitle>
                <DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
                    {isLoadingTransactions ? (
                        <div className="flex justify-center items-center py-8">
                            <CircularProgress />
                        </div>
                    ) : transactionsError ? (
                        <div className="text-center py-8">
                            <p className="text-red-600 dark:text-red-400">Failed to load invoice history</p>
                        </div>
                    ) : billingTransactions && billingTransactions.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-200 dark:border-gray-600">
                                        <th className="text-left p-3 text-gray-900 dark:text-white font-semibold">Invoice ID</th>
                                        <th className="text-left p-3 text-gray-900 dark:text-white font-semibold">Status</th>
                                        <th className="text-left p-3 text-gray-900 dark:text-white font-semibold">Amount</th>
                                        <th className="text-left p-3 text-gray-900 dark:text-white font-semibold">Period</th>
                                        <th className="text-left p-3 text-gray-900 dark:text-white font-semibold">Date</th>
                                        <th className="text-left p-3 text-gray-900 dark:text-white font-semibold">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {billingTransactions.map((transaction) => (
                                        <tr key={transaction.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-neutral-700">
                                            <td className="p-3 text-gray-800 dark:text-gray-200 font-mono text-sm">
                                                {transaction.id}
                                            </td>
                                            <td className="p-3">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${transaction.status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                                                    transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                                                        'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                                                    }`}>
                                                    {transaction.status.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="p-3 text-gray-800 dark:text-gray-200 font-semibold">
                                                ${(transaction.total / 100).toFixed(2)} {transaction.currency.toUpperCase()}
                                            </td>
                                            <td className="p-3 text-gray-600 dark:text-gray-300 text-sm">
                                                {formatDate(transaction.periodStart)} - {formatDate(transaction.periodEnd)}
                                            </td>
                                            <td className="p-3 text-gray-600 dark:text-gray-300 text-sm">
                                                {formatDate(transaction.created)}
                                            </td>
                                            <td className="p-3">
                                                <a
                                                    href={transaction.hostedInvoiceUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
                                                >
                                                    View Invoice
                                                    <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                    </svg>
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-gray-500 dark:text-gray-400">No invoices found</p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Template Selection Modal */}
            <Dialog
                open={templateModalOpen}
                onClose={handleTemplateModalClose}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl"
                }}
            >
                <DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
                    <div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                            Select Required Templates
                        </h2>
                        <IconButton
                            onClick={handleTemplateModalClose}
                            className="!absolute !top-4 !right-4 !bg-purple-600 hover:!bg-purple-700 !text-white !w-8 !h-8"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </div>
                </DialogTitle>
                <DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
                    {currentPlanChange && (
                        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <h3 className="font-semibold text-blue-800 dark:text-blue-300">
                                    {currentPlanChange.changeType === 'upgrade' ? 'Upgrade Information' : 'Downgrade Information'}
                                </h3>
                            </div>
                            <div className="text-blue-700 dark:text-blue-300 text-sm">
                                You must select exactly <strong>{plansCatalog?.find(p => p.key === currentPlanChange.targetPlanKey)?.defaultTemplateLimit || 0} template{(plansCatalog?.find(p => p.key === currentPlanChange.targetPlanKey)?.defaultTemplateLimit || 0) !== 1 ? 's' : ''}</strong> for this plan. This selection is mandatory to proceed with your {currentPlanChange.changeType}.
                            </div>
                        </div>
                    )}

                    {/* Current Templates Section */}
                    {selectedTemplatesData?.templates && selectedTemplatesData.templates.length > 0 && (
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Current Templates</h3>
                            <div className="space-y-3">
                                {selectedTemplatesData.templates.map((selectedTemplate) => {
                                    const currentState = templateStates[selectedTemplate.id] || 'KEEP';
                                    // Find the full template data from templatesData
                                    const fullTemplate = templatesData?.find(t => t.id === selectedTemplate.id);

                                    return (
                                        <div key={selectedTemplate.id} className="flex items-center gap-4 p-4 border border-gray-200 dark:border-neutral-600 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-semibold text-gray-900 dark:text-white">
                                                        {fullTemplate?.name || `Template ${selectedTemplate.id}`}
                                                    </h4>
                                                    <span className="text-xs bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">Current</span>
                                                </div>
                                                <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">
                                                    {fullTemplate?.description || 'No description available'}
                                                </p>
                                                {fullTemplate && (
                                                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                                        <span>Burn Rate: {fullTemplate.burnRate}/task</span>
                                                        <span>Selected: {new Date(selectedTemplate.selectedAt).toLocaleDateString()}</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    className={`px-3 py-1 text-sm rounded ${currentState === 'KEEP' ? 'bg-green-600 text-white' : 'bg-gray-200 dark:bg-neutral-600 text-gray-700 dark:text-gray-300'}`}
                                                    onClick={() => handleTemplateStateChange(selectedTemplate.id, 'KEEP')}
                                                >
                                                    KEEP
                                                </button>
                                                <button
                                                    className={`px-3 py-1 text-sm rounded ${currentState === 'DROP' ? 'bg-red-600 text-white' : 'bg-gray-200 dark:bg-neutral-600 text-gray-700 dark:text-gray-300'}`}
                                                    onClick={() => handleTemplateStateChange(selectedTemplate.id, 'DROP')}
                                                >
                                                    DROP
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Available Templates Section */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Available Templates</h3>
                        <div className="space-y-3">
                            {templatesData && templatesData.length > 0 ? (
                                templatesData
                                    .filter(template => !selectedTemplatesData?.templates?.some(currentTemplate => currentTemplate.id === template.id))
                                    .map((template) => {
                                        const currentState = templateStates[template.id] || 'NONE';
                                        const isAdded = currentState === 'ADD';

                                        return (
                                            <div key={template.id} className="flex items-center gap-4 p-4 border border-gray-200 dark:border-neutral-600 rounded-lg hover:bg-gray-50 dark:hover:bg-neutral-700">
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-gray-900 dark:text-white">{template.name}</h4>
                                                    <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">{template.description}</p>
                                                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                                        <span>Burn Rate: {template.burnRate}/task</span>
                                                        <span>Created: {new Date(template.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                                <button
                                                    className={`px-4 py-2 text-sm rounded font-medium transition-colors ${isAdded
                                                        ? 'bg-purple-600 text-white hover:bg-purple-700'
                                                        : 'bg-gray-200 dark:bg-neutral-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-neutral-500'
                                                        }`}
                                                    onClick={() => handleTemplateStateChange(template.id, isAdded ? 'NONE' : 'ADD')}
                                                >
                                                    {isAdded ? 'Remove' : 'Add'}
                                                </button>
                                            </div>
                                        );
                                    })
                            ) : (
                                <div className="text-center py-8">
                                    <div className="text-gray-500 dark:text-neutral-400">No additional templates available</div>
                                </div>
                            )}
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="!p-6 !pt-4 !justify-between !bg-white dark:!bg-neutral-800">
                    <div className="text-sm">
                        {(() => {
                            const activeTemplateCount = Object.values(templateStates).filter(
                                state => state === 'KEEP' || state === 'ADD'
                            ).length;
                            const requiredCount = plansCatalog?.find(p => p.key === currentPlanChange?.targetPlanKey)?.defaultTemplateLimit || 0;
                            const isValid = activeTemplateCount === requiredCount;

                            return (
                                <div className={`${isValid ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                                    Active Templates: {activeTemplateCount} / {requiredCount} required
                                </div>
                            );
                        })()}
                    </div>
                    <div className="flex gap-3">
                        <button
                            className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-neutral-600 hover:bg-gray-200 dark:hover:bg-neutral-500 font-medium rounded-lg transition-colors"
                            onClick={handleTemplateModalClose}
                        >
                            Cancel
                        </button>
                        <button
                            className={`py-2 px-6 font-semibold rounded-lg transition-all duration-200 ${(() => {
                                const activeTemplateCount = Object.values(templateStates).filter(
                                    state => state === 'KEEP' || state === 'ADD'
                                ).length;
                                const requiredCount = plansCatalog?.find(p => p.key === currentPlanChange?.targetPlanKey)?.defaultTemplateLimit || 0;
                                return activeTemplateCount === requiredCount;
                            })()
                                ? 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white transform hover:scale-105 shadow-lg'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                }`}
                            onClick={handleTemplateConfirmation}
                            disabled={(() => {
                                const activeTemplateCount = Object.values(templateStates).filter(
                                    state => state === 'KEEP' || state === 'ADD'
                                ).length;
                                const requiredCount = plansCatalog?.find(p => p.key === currentPlanChange?.targetPlanKey)?.defaultTemplateLimit || 0;
                                return activeTemplateCount !== requiredCount;
                            })()}
                        >
                            Continue
                        </button>
                    </div>
                </DialogActions>
            </Dialog>

        </>
    );
};

export default Subscription;