import { type ReactNode, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

import type { RootState } from '@/store/store';
import { useGetCurrentSubscriptionQuery, useCheckoutBlankMutation, useCheckoutResolveMutation } from '@/store/api/subscriptionApi';
import { USER_ROLES } from '@/helpers/constants';
import PageLoader from '@/components/PageLoader';
import { getStoredIntentId, clearStoredIntentParams } from '@/utils/intentIdStorage';

export const SubscriptionCheck = ({ children }: { children: ReactNode }) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [searchParams] = useSearchParams();
    const [hasCalledCheckout, setHasCalledCheckout] = useState(false);
    
    // Check if we're on billing success/cancel pages to avoid loops
    const isOnBillingPage = window.location.pathname.includes('/billing/success') || window.location.pathname.includes('/billing/cancel');

    // Only call subscription API for subscribers
    const shouldFetchSubscription = user?.role === USER_ROLES.SUBSCRIBER;
    
    const { data: subscriptionData, isLoading, isError } = useGetCurrentSubscriptionQuery(undefined, {
        skip: !shouldFetchSubscription
    });

    const [checkoutBlank] = useCheckoutBlankMutation();
    const [checkoutResolve] = useCheckoutResolveMutation();

    // Handle subscription check and call checkout API if subscription is null
    useEffect(() => {
        const handleSubscriptionCheck = async () => {
            // Skip if we're on billing pages to avoid infinite loops after Stripe redirect
            if (isOnBillingPage) {
                console.log('SubscriptionCheck - On billing page, skipping subscription check');
                return;
            }

            // Only proceed if we have subscription data and haven't called checkout yet
            if (!subscriptionData || hasCalledCheckout) return;

            console.log('SubscriptionCheck - Subscription data:', subscriptionData);

            // If subscription is null, check for intentId first, then hasProfile
            if (subscriptionData.subscription === null) {
                // Check if user has completed profile before creating trial
                if (user?.hasProfile === false) {
                    console.log('SubscriptionCheck - User profile not completed, skipping trial creation');
                    return;
                }

                // For subscribers with hasProfile = true and subscription = null:
                // 1. First check for intentId in URL or localStorage
                // 2. If intentId found, use checkoutResolve with intentId
                // 3. If intentId not found, fall back to trial logic (checkoutBlank)

                const urlIntentId = searchParams.get('intentId');
                const storedIntentId = getStoredIntentId();
                const intentId = urlIntentId || storedIntentId;

                try {
                    if (intentId) {
                        // Use intentId for checkout resolve
                        console.log('SubscriptionCheck - Found intentId, calling checkout resolve API with intentId:', intentId);
                        const checkoutResponse = await checkoutResolve({ intentId }).unwrap();
                        console.log('SubscriptionCheck - Checkout resolve response:', checkoutResponse);
                        
                        // Clear stored intentId after successful resolve
                        clearStoredIntentParams();
                        
                        // Redirect to Stripe checkout URL if available
                        if (checkoutResponse?.stripeCheckoutSessionUrl) {
                            console.log('SubscriptionCheck - Redirecting to Stripe checkout:', checkoutResponse.stripeCheckoutSessionUrl);
                            window.location.href = checkoutResponse.stripeCheckoutSessionUrl;
                        }
                    } else {
                        // No intentId found, fall back to trial logic
                        console.log('SubscriptionCheck - No intentId found, subscription is null, calling trial checkout API');
                        const checkoutResponse = await checkoutBlank().unwrap();
                        console.log('SubscriptionCheck - Trial checkout response:', checkoutResponse);
                        
                        // Redirect to Stripe checkout URL if available
                        if (checkoutResponse?.stripeCheckoutSessionUrl) {
                            console.log('SubscriptionCheck - Redirecting to Stripe trial checkout:', checkoutResponse.stripeCheckoutSessionUrl);
                            window.location.href = checkoutResponse.stripeCheckoutSessionUrl;
                        }
                    }
                    
                    setHasCalledCheckout(true);
                } catch (error) {
                    console.error('SubscriptionCheck - Failed to call checkout API:', error);
                    // Clear stored intentId on error to prevent retry loops
                    if (intentId) {
                        clearStoredIntentParams();
                    }
                }
            }
        };

        if (!isLoading && !isError && subscriptionData && shouldFetchSubscription && user && !isOnBillingPage) {
            handleSubscriptionCheck();
        }
    }, [subscriptionData, isLoading, isError, checkoutBlank, checkoutResolve, hasCalledCheckout, shouldFetchSubscription, user, searchParams, isOnBillingPage]);

    // Show loader while checking subscription for subscribers
    if (shouldFetchSubscription && isLoading) {
        return <PageLoader />;
    }

    // Log subscription check results
    console.log('SubscriptionCheck - Middleware loaded', {
        userRole: user?.role,
        shouldFetchSubscription,
        subscriptionData,
        hasCalledCheckout
    });

    // Note: This middleware only applies to subscribers
    // Admins go directly to dashboard without subscription checks
    return <>{children}</>;
};