import { type ReactNode, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";

import type { RootState } from "@/store/store";
import { useCheckoutResolveMutation, useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { useGetMeQuery } from "@/store/api/authApi";
import { USER_ROLES } from "@/helpers/constants";
import PageLoader from "@/components/PageLoader";
import { getStoredIntentId, clearStoredIntentParams } from "@/utils/intentIdStorage";
import { getDashboardBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";

export const SubscriptionCheck = ({ children }: { children: ReactNode }) => {
	// Call useGetMeQuery first to ensure fresh user data
	const { data: meData, isLoading: isMeLoading, isError: isMeError } = useGetMeQuery();
	const user = useSelector((state: RootState) => state.auth.user);
	const location = useLocation();
	const [checkoutResolve] = useCheckoutResolveMutation();

	const [searchParams] = useSearchParams();
	const [hasCalledCheckout, setHasCalledCheckout] = useState(false);
	// const [loadingTimeout, setLoadingTimeout] = useState(false);

	// Check if we're on billing success/cancel pages to avoid loops
	const isOnBillingPage =
		window.location.pathname.startsWith("/billing/success") ||
		window.location.pathname.startsWith("/billing/cancel");

	// Only call subscription API for subscribers AND only after useGetMeQuery succeeds
	const shouldFetchSubscription =
		!isMeLoading && !isMeError && meData && meData?.data?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER;

	const {
		data: subscriptionData,
		isLoading,
		isError,
	} = useGetCurrentSubscriptionQuery(undefined, {
		skip: !shouldFetchSubscription,
	});
	const hasActive = Boolean(subscriptionData?.subscription?.id);

	console.log({ subscriptionData, meData, user });

	// Allow only plans & billing status pages when there is NO active subscription
	// IMPORTANT: Do NOT include /complete-profile here.
	const allowList = new Set<string>(["/billing/success", "/billing/cancel", "/onboarding-plans"]);

	// Handle subscription check and call checkout API if subscription is null
	useEffect(() => {
		const handleSubscriptionCheck = async () => {
			// Skip if we're on billing pages to avoid infinite loops after Stripe redirect
			if (isOnBillingPage) {
				return;
			}

			// New: If user has no subscription yet, force them to the subscription plans page
			// const isOnSubscriptionPlansPage = window.location.pathname.includes("/dashboard/subscription-plans");

			// Only proceed if we have subscription data and haven't called checkout yet
			if (!subscriptionData || hasCalledCheckout) return;

			// If subscription is null, redirect to subscription plans page (after profile completion)
			/* if (subscriptionData.subscription === null) {
				// Check if user has completed profile first
				if (user?.hasProfile === false) {
					return;
				} */

			if (subscriptionData.subscription === null) {
				// Clear any leftover intent params to avoid stale redirects
				const urlIntentId = searchParams.get("intentId");
				const storedIntentId = getStoredIntentId();
				const intentId = urlIntentId || storedIntentId;

				try {
					if (intentId) {
						const checkoutResponse = await checkoutResolve({
							intentId,
							successUrl: getDashboardBillingSuccessUrl(),
							cancelUrl: getDashboardBillingCancelUrl(),
						}).unwrap();
						// Clear stored intentId after successful resolve
						clearStoredIntentParams();

						// Redirect to Stripe checkout URL if available
						if (checkoutResponse?.stripeCheckoutSessionUrl) {
							window.location.href = checkoutResponse.stripeCheckoutSessionUrl;
						}
					} else {
						// No intentId found, fall back to trial logic
						// const checkoutResponse = await checkoutBlank().unwrap();
						// Redirect to Stripe checkout URL if available
						/* if (checkoutResponse?.stripeCheckoutSessionUrl) {
							console.log(
								"SubscriptionCheck - Redirecting to Stripe trial checkout:",
								checkoutResponse.stripeCheckoutSessionUrl
							);
							window.location.href = checkoutResponse.stripeCheckoutSessionUrl;
						} */
					}

					setHasCalledCheckout(true);
				} catch (error) {
					console.error("SubscriptionCheck - Failed to call checkout API:", error);
					// Clear stored intentId on error to prevent retry loops
					if (intentId) {
						clearStoredIntentParams();
					}
				}
			}
		};

		if (!isLoading && !isError && subscriptionData && shouldFetchSubscription && meData && !isOnBillingPage) {
			handleSubscriptionCheck();
		}
	}, [
		subscriptionData,
		isLoading,
		isError,
		hasCalledCheckout,
		shouldFetchSubscription,
		meData,
		searchParams,
		isOnBillingPage,
	]);

	// Show loader while checking user data first, then subscription for subscribers
	if (isMeLoading) {
		return <PageLoader />;
	}

	if (shouldFetchSubscription && isLoading) {
		return <PageLoader />;
	}

	// Only enforce subscription requirement for subscribers
	if (user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER && !hasActive) {
		const path = location.pathname;
		const isAllowed = [...allowList].some((p) => path.startsWith(p));
		if (!isAllowed) {
			return <Navigate to="/onboarding-plans" replace state={{ reason: "no_plan" }} />;
		}
	}

	if (!isLoading && !isError) {
		const hasActive = Boolean(subscriptionData?.subscription?.id);
		const currentPath = location.pathname;
		const isAllowed = [...allowList].some((p) => currentPath.startsWith(p));
		if (!hasActive && !isAllowed) {
			// Still unsubscribed → trap to onboarding-plans
			return <Navigate to="/onboarding-plans" replace />;
		}

		// If user has an active subscription, they must not see onboarding-plans anymore.
		if (hasActive && currentPath.startsWith("/onboarding-plans")) {
			// Derive profile completion from /auth/me (same as ProfileCompletionCheck)
			const prof = (meData as any)?.data?.profile;
			const isProfileComplete =
				Boolean(prof?.aiTaskId) &&
				Boolean(prof?.industryId) &&
				Boolean(prof?.jobCategoryId) &&
				Boolean(prof?.jobRoleId);
			return <Navigate to={isProfileComplete ? "/dashboard" : "/complete-profile"} replace />;
		}
	}

	// Note: This middleware only applies to subscribers
	// Admins go directly to dashboard without subscription checks
	return <>{children}</>;
};
