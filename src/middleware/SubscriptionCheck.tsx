// SubscriptionCheck.tsx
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
	// -----------------------
	// Hooks — MUST be top-level
	// -----------------------
	const { data: meData, isLoading: isMeLoading, isError: isMeError } = useGetMeQuery();
	const user = useSelector((state: RootState) => state.auth.user);
	const location = useLocation();
	const [searchParams] = useSearchParams();
	const [checkoutResolve] = useCheckoutResolveMutation();
	const [hasCalledCheckout, setHasCalledCheckout] = useState(false);

	// Derive role slug from me endpoint first, fallback to store
	const roleSlug = meData?.data?.roleWithPermission?.slug ?? user?.roleWithPermission?.slug;

	// Only call subscription query for subscribers after me loads successfully
	const shouldFetchSubscription = !isMeLoading && !isMeError && roleSlug === USER_ROLES.SUBSCRIBER;

	const {
		data: subscriptionData,
		isLoading: isSubscriptionLoading,
		isError: isSubscriptionError,
	} = useGetCurrentSubscriptionQuery(undefined, { skip: !shouldFetchSubscription });

	// Use location.pathname (react-router) instead of window.location
	const pathname = location?.pathname ?? "/";
	const isOnBillingPage = pathname.startsWith("/billing/success") || pathname.startsWith("/billing/cancel");

	// -----------------------
	// Effect: subscription checks and checkout resolution
	// -----------------------
	useEffect(() => {
		const handleSubscriptionCheck = async () => {
			if (isOnBillingPage) return;

			// If we already attempted checkout, skip
			if (hasCalledCheckout) return;

			if (!subscriptionData) return;

			if (subscriptionData.subscription === null) {
				// attempt to resolve saved intentId, fallback behaviour if none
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

						clearStoredIntentParams();

						if (checkoutResponse?.stripeCheckoutSessionUrl) {
							window.location.href = checkoutResponse.stripeCheckoutSessionUrl;
						}
					} else {
						// no intent: your trial / blank checkout logic would go here (if needed)
					}

					setHasCalledCheckout(true);
				} catch (err) {
					console.error("SubscriptionCheck - Failed to call checkout API:", err);
					if (intentId) clearStoredIntentParams();
				}
			}
		};

		// Only call handler when we have needed data and the user should be fetched
		if (!isSubscriptionLoading && !isSubscriptionError && shouldFetchSubscription && meData && !isOnBillingPage) {
			handleSubscriptionCheck();
		}
		// Intentionally include dependencies that affect when we should run
	}, [
		subscriptionData,
		isSubscriptionLoading,
		isSubscriptionError,
		shouldFetchSubscription,
		meData,
		searchParams,
		checkoutResolve,
		hasCalledCheckout,
		isOnBillingPage,
	]);

	// -----------------------
	// Conditional UI / early returns (AFTER all hooks)
	// -----------------------

	// While me is loading — show loader
	if (isMeLoading) {
		return <PageLoader />;
	}

	// If NOT a subscriber, skip subscription logic and render children
	if (!isMeError && roleSlug !== USER_ROLES.SUBSCRIBER) {
		return <>{children}</>;
	}

	// For subscribers: show loader while subscription query is loading
	if (shouldFetchSubscription && isSubscriptionLoading) {
		return <PageLoader />;
	}

	// Guard: enforce subscription requirement for subscriber role
	const hasActive = Boolean(subscriptionData?.subscription?.id);
	const allowList = new Set<string>(["/billing/success", "/billing/cancel", "/onboarding-plans"]);
	const currentPath = pathname;
	const isAllowed = [...allowList].some((p) => currentPath.startsWith(p));

	if (user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER && !hasActive && !isAllowed) {
		return <Navigate to="/onboarding-plans" replace state={{ reason: "no_plan" }} />;
	}

	// If subscription loaded and user is unsubscribed, redirect to onboarding-plans
	if (!isSubscriptionLoading && !isSubscriptionError) {
		if (!hasActive && !isAllowed) {
			return <Navigate to="/onboarding-plans" replace />;
		}

		// If user has active subscription but is on onboarding, send them to dashboard/complete-profile
		if (hasActive && currentPath.startsWith("/onboarding-plans")) {
			const prof = (meData as any)?.data?.profile;
			const isProfileComplete =
				Boolean(prof?.aiTaskId) &&
				Boolean(prof?.industryId) &&
				Boolean(prof?.jobCategoryId) &&
				Boolean(prof?.jobRoleId);

			return <Navigate to={isProfileComplete ? "/dashboard" : "/complete-profile"} replace />;
		}
	}

	// Default: render children
	return <>{children}</>;
};
