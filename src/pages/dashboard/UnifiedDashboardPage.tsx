import { lazy, Suspense, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";

import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { CheckoutModal } from "@/components/CheckoutModal";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal";
import type { RootState } from "@/store/store";
import { USER_ROLES } from "@/helpers/constants";
import { useCheckoutResolveMutation } from "@/store/api/subscriptionApi";
import { useGetMeQuery } from "@/store/api/authApi";
import { pagePaths } from "@/configs/pagePaths";
import { getStoredIntentId, clearStoredIntentParams } from "@/utils/intentIdStorage";

// Lazy load the dashboard components
const AdminDashboardPage = lazy(() => import("@/pages/dashboard/Admin/AdminDashboardPage"));
const SubscriberDashboardPage = lazy(() => import("@/pages/dashboard/Subscriber/SubscriberDashboardPage"));

const UnifiedDashboardPage = () => {
    const navigate = useNavigate();
    const { hasPermission } = usePermissions();
    const [searchParams] = useSearchParams();
    const user = useSelector((state: RootState) => state.auth.user);
    
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');
    const [notificationType, setNotificationType] = useState<'success' | 'error'>('success');
    const [checkoutResolve] = useCheckoutResolveMutation();
    
    // Call me API to get latest user info and check hasProfile
    const { data: meData, isLoading: meLoading, isError: meError } = useGetMeQuery();
    
    const hasAdminDashboard = hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN);
    const hasSubscriberDashboard = hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER);
    
    const planParam = searchParams.get('plan');
    const typeParam = searchParams.get('type');
    
    // Check hasProfile from me API and redirect to complete-profile if false (ONLY for subscribers)
    useEffect(() => {
        if (!meLoading && !meError && meData?.success && meData.data) {
            const userData = meData.data;
            // Only redirect subscribers with incomplete profiles, not admins
            if (userData.role === 'subscriber' && !userData.hasProfile) {
                navigate(pagePaths.dashboard.completeProfile, { replace: true });
                return;
            }
        }
    }, [meData, meLoading, meError, navigate]);
    
    // Handle trial part
    useEffect(() => {
        if (typeParam === 'trialSuccess') {
            // Preserve intentId when redirecting to complete-profile with success query
            const intentId = searchParams.get('intentId');
            const redirectUrl = intentId 
                ? `/complete-profile?type=success&intentId=${intentId}`
                : '/complete-profile?type=success';
            navigate(redirectUrl, { replace: true });
        } else if (typeParam === 'trialCancel') {
            // Preserve intentId when redirecting to complete-profile with cancel query
            const intentId = searchParams.get('intentId');
            const redirectUrl = intentId 
                ? `/complete-profile?type=cancel&intentId=${intentId}`
                : '/complete-profile?type=cancel';
            navigate(redirectUrl, { replace: true });
        }
    }, [typeParam, navigate, searchParams]);

    // Handle plan parameter for subscribers only
    useEffect(() => {
        if (planParam && user?.role === USER_ROLES.SUBSCRIBER && hasSubscriberDashboard) {
            setShowCheckoutModal(true);
        }
    }, [planParam, user?.role, hasSubscriberDashboard]);

    // Handle success/cancel responses
    useEffect(() => {
        if (typeParam === 'success') {
            setNotificationMessage('Payment completed successfully! Your subscription has been activated.');
            setNotificationType('success');
            setShowNotificationModal(true);
        } else if (typeParam === 'cancel') {
            setNotificationMessage('Payment was cancelled. You can try again anytime.');
            setNotificationType('error');
            setShowNotificationModal(true);
        }
    }, [typeParam]);

    // Handle checkout resolve logic when on dashboard page with intentId
    useEffect(() => {
        const handleCheckoutResolve = async () => {
            try {
                // Check for intentId in URL params first, then fallback to localStorage
                let intentId = searchParams.get('intentId') || getStoredIntentId();
                
                // Only proceed if intentId exists and we're not handling other type params
                if (!intentId) return;
                
                const type = searchParams.get('type');
                // Skip if handling trial success/cancel
                if (type === 'trialSuccess' || type === 'trialCancel') return;
                
                // Call checkout resolve API
                const payload = { intentId };
                console.log('Dashboard: Calling checkout resolve with payload:', payload);
                
                const response = await checkoutResolve(payload).unwrap();
                console.log('Dashboard: Checkout resolve response:', response);
                
                // Clear stored intentId after successful resolve
                clearStoredIntentParams();
                
                // Redirect to the Stripe checkout URL
                if (response.stripeCheckoutSessionUrl) {
                    window.location.href = response.stripeCheckoutSessionUrl;
                }
            } catch (error) {
                console.error('Dashboard: Checkout resolve failed:', error);
                // Clear stored intentId even on error to prevent retry loops
                clearStoredIntentParams();
            }
        };

        // Check for intentId in URL params or localStorage
        const urlIntentId = searchParams.get('intentId');
        const storedIntentId = getStoredIntentId();
        const type = searchParams.get('type');
        
        // Call checkout resolve if we have intentId from either source and we're on dashboard
        if ((urlIntentId || storedIntentId) && !type && window.location.pathname === '/dashboard') {
            handleCheckoutResolve();
        }
    }, [searchParams, checkoutResolve]);

    const handleCheckoutSuccess = (url: string) => {
        setShowCheckoutModal(false);
        window.location.href = url; // Redirect to checkout
    };

    const handleCheckoutError = (error: string) => {
        setShowCheckoutModal(false);
        setNotificationMessage(`Checkout failed: ${error}`);
        setNotificationType('error');
        setShowNotificationModal(true);
    };

    // If user has both permissions, show both dashboards (could be admin with subscriber access)
    if (hasAdminDashboard && hasSubscriberDashboard) {
        const dashboardContent = (
            <div className="space-y-8">
                <div>
                    <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
                    <Suspense fallback={<SectionLazyLoader />}>
                        <AdminDashboardPage />
                    </Suspense>
                </div>
                <div>
                    <h2 className="text-2xl font-bold mb-4">Subscriber Dashboard</h2>
                    <Suspense fallback={<SectionLazyLoader />}>
                        <SubscriberDashboardPage />
                    </Suspense>
                </div>
            </div>
        );

        return (
            <>
                {dashboardContent}
                
                {/* Checkout Modal */}
                <CheckoutModal
                    open={showCheckoutModal}
                    onClose={() => setShowCheckoutModal(false)}
                    planKey={planParam || 'starter'}
                    onSuccess={handleCheckoutSuccess}
                    onError={handleCheckoutError}
                />
                
                {/* Notification Modal */}
                <AutoCloseModal
                    open={showNotificationModal}
                    onClose={() => setShowNotificationModal(false)}
                    message={notificationMessage}
                    type={notificationType}
                />
            </>
        );
    }
    
    // Show admin dashboard if user has admin permissions
    if (hasAdminDashboard) {
        const adminContent = (
            <Suspense fallback={<SectionLazyLoader />}>
                <AdminDashboardPage />
            </Suspense>
        );

        return (
            <>
                {adminContent}
                
                {/* Checkout Modal */}
                <CheckoutModal
                    open={showCheckoutModal}
                    onClose={() => setShowCheckoutModal(false)}
                    planKey={planParam || 'starter'}
                    onSuccess={handleCheckoutSuccess}
                    onError={handleCheckoutError}
                />
                
                {/* Notification Modal */}
                <AutoCloseModal
                    open={showNotificationModal}
                    onClose={() => setShowNotificationModal(false)}
                    message={notificationMessage}
                    type={notificationType}
                />
            </>
        );
    }
    
    // Show subscriber dashboard if user has subscriber permissions
    if (hasSubscriberDashboard) {
        const subscriberContent = (
            <Suspense fallback={<SectionLazyLoader />}>
                <SubscriberDashboardPage />
            </Suspense>
        );

        return (
            <>
                {subscriberContent}
                
                {/* Checkout Modal */}
                <CheckoutModal
                    open={showCheckoutModal}
                    onClose={() => setShowCheckoutModal(false)}
                    planKey={planParam || 'starter'}
                    onSuccess={handleCheckoutSuccess}
                    onError={handleCheckoutError}
                />
                
                {/* Notification Modal */}
                <AutoCloseModal
                    open={showNotificationModal}
                    onClose={() => setShowNotificationModal(false)}
                    message={notificationMessage}
                    type={notificationType}
                />
            </>
        );
    }
    
    // If no permissions, show access denied with more details
    const content = (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center max-w-md mx-auto p-6">
                <div className="mb-4">
                    <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Restricted</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                    You don&apos;t have the necessary permissions to access the dashboard. Please contact your administrator to request access.
                </p>
                {/* <div className="text-sm text-gray-500 dark:text-gray-500">
                    Required permissions: <code>view-admin-dashboard</code> or <code>view-subscriber-dashboard</code>
                </div> */}
            </div>
        </div>
    );

    return (
        <>
            {content}
            
            {/* Checkout Modal */}
            <CheckoutModal
                open={showCheckoutModal}
                onClose={() => setShowCheckoutModal(false)}
                planKey={planParam || 'starter'}
                onSuccess={handleCheckoutSuccess}
                onError={handleCheckoutError}
            />
            
            {/* Notification Modal */}
            <AutoCloseModal
                open={showNotificationModal}
                onClose={() => setShowNotificationModal(false)}
                message={notificationMessage}
                type={notificationType}
            />
        </>
    );
};

export default UnifiedDashboardPage;