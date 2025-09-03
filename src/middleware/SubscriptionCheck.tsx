import { type ReactNode, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import type { RootState } from '@/store/store';
import { useGetCurrentSubscriptionQuery, useCheckoutBlankMutation } from '@/store/api/subscriptionApi';
import { USER_ROLES } from '@/helpers/constants';
import PageLoader from '@/components/PageLoader';

export const SubscriptionCheck = ({ children }: { children: ReactNode }) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [hasCalledCheckout, setHasCalledCheckout] = useState(false);

    // Only call subscription API for subscribers
    const shouldFetchSubscription = user?.role === USER_ROLES.SUBSCRIBER;
    
    const { data: subscriptionData, isLoading, isError } = useGetCurrentSubscriptionQuery(undefined, {
        skip: !shouldFetchSubscription
    });

    const [checkoutBlank] = useCheckoutBlankMutation();

    // Handle subscription check and call checkout API if subscription is null
    useEffect(() => {
        const handleSubscriptionCheck = async () => {
            // Only proceed if we have subscription data and haven't called checkout yet
            if (!subscriptionData || hasCalledCheckout) return;

            console.log('SubscriptionCheck - Subscription data:', subscriptionData);

            // If subscription is null, check hasProfile before calling checkout
            if (subscriptionData.subscription === null) {
                // Check if user has completed profile before creating trial
                if (user?.hasProfile === false) {
                    console.log('SubscriptionCheck - User profile not completed, skipping trial creation');
                    return;
                }

                try {
                    console.log('SubscriptionCheck - Subscription is null, calling checkout resolve API');
                    const checkoutResponse = await checkoutBlank().unwrap();
                    console.log('SubscriptionCheck - Checkout response:', checkoutResponse);
                    
                    // Redirect to Stripe checkout URL if available
                    if (checkoutResponse?.stripeCheckoutSessionUrl) {
                        console.log('SubscriptionCheck - Redirecting to Stripe checkout:', checkoutResponse.stripeCheckoutSessionUrl);
                        window.location.href = checkoutResponse.stripeCheckoutSessionUrl;
                    }
                    
                    setHasCalledCheckout(true);
                } catch (error) {
                    console.error('SubscriptionCheck - Failed to call checkout API:', error);
                }
            }
        };

        if (!isLoading && !isError && subscriptionData && shouldFetchSubscription && user) {
            handleSubscriptionCheck();
        }
    }, [subscriptionData, isLoading, isError, checkoutBlank, hasCalledCheckout, shouldFetchSubscription, user]);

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

    return <>{children}</>;
};