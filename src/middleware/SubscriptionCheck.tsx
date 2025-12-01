// SubscriptionCheck.tsx
import { type ReactNode, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";

import type { RootState } from "@/store/store";
import { useCheckoutResolveMutation, useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { USER_ROLES } from "@/helpers/constants";
import PageLoader from "@/components/PageLoader";
import { getStoredIntentId, clearStoredIntentParams } from "@/utils/intentIdStorage";
import { getDashboardBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";
import { rememberReturnTo, consumeReturnTo } from "@/utils/returnToStorage";
import type { RootState } from "@/store/store";

const deriveProfileComplete = (user?: RootState["auth"]["user"]) => {
	if (!user) return false;
	if (typeof user.profileCompleted === "boolean") return user.profileCompleted;
	if (typeof user.isQuestionnairesCompleted === "boolean") return user.isQuestionnairesCompleted;
	const p = user.profile;
	return Boolean(p?.aiTaskId && p?.industryId && p?.jobCategoryId && p?.jobRoleId);
};

export const SubscriptionCheck = ({ children }: { children: ReactNode }) => {
	// -----------------------
	// Hooks — MUST be top-level
	// -----------------------
	const user = useSelector((state: RootState) => state.auth.user);
	const sliceToken = useSelector((state: RootState) => state.auth.token);
	const location = useLocation();
	const [searchParams] = useSearchParams();
	const [checkoutResolve] = useCheckoutResolveMutation();
	const [hasCalledCheckout, setHasCalledCheckout] = useState(false);

	const roleSlug = user?.roleWithPermission?.slug;
	const isProfileComplete = deriveProfileComplete(user);

	const shouldFetchSubscription = roleSlug === USER_ROLES.SUBSCRIBER && sliceToken;

	const {
		data: subscriptionData,
		isLoading: isSubscriptionLoading,
		isError: isSubscriptionError,
	} = useGetCurrentSubscriptionQuery(undefined, { skip: !shouldFetchSubscription });

	// Use location.pathname (react-router) instead of window.location
	const pathname = location?.pathname ?? "/";
	const fullPath = `${pathname}${location.search}${location.hash}`;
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
		if (!isSubscriptionLoading && !isSubscriptionError && shouldFetchSubscription && !isOnBillingPage) {
			handleSubscriptionCheck();
		}
		// Intentionally include dependencies that affect when we should run
	}, [
		subscriptionData,
		isSubscriptionLoading,
		isSubscriptionError,
		shouldFetchSubscription,
		searchParams,
		checkoutResolve,
		hasCalledCheckout,
		isOnBillingPage,
	]);

	// -----------------------
	// Conditional UI / early returns (AFTER all hooks)
	// -----------------------

	// If NOT a subscriber, skip subscription logic and render children
	if (roleSlug !== USER_ROLES.SUBSCRIBER) {
		return <>{children}</>;
	}

	// For subscribers: show loader while subscription query is loading
	if (shouldFetchSubscription && isSubscriptionLoading) {
		return <PageLoader />;
	}

	const sub = subscriptionData?.subscription;
	const now = Date.now();
	const windowEnd = sub?.window?.end ? new Date(sub.window.end).getTime() : 0;
	const windowValid = !windowEnd || windowEnd > now;

	const subscriptionActive = Boolean(sub?.id) && sub?.status === "active" && windowValid;
	const subscriptionValidForProfile =
		Boolean(sub?.id) && (sub?.status === "active" || sub?.status === "trialing") && windowValid;

	const allowList = new Set<string>(["/billing", "/onboarding-plans"]);
	const allowListWhileInactive = new Set<string>(["/billing", "/onboarding-plans", "/complete-profile"]);
	const currentPath = pathname;
	const isAllowed = [...allowList].some((p) => currentPath.startsWith(p));
	const isAllowedWhileInactive = [...allowListWhileInactive].some((p) => currentPath.startsWith(p));

	// No valid subscription (null, expired window, or non-active/non-trialing status) -> force onboarding plans
	if (user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER && !subscriptionValidForProfile && !isAllowed) {
		rememberReturnTo(fullPath);
		return <Navigate to="/onboarding-plans" replace state={{ reason: "no_plan" }} />;
	}

	// If subscription is valid for profile but NOT active (e.g., trialing), block dashboard/features but allow onboarding/profile
	if (subscriptionValidForProfile && !subscriptionActive && !isAllowedWhileInactive) {
		rememberReturnTo(fullPath);
		return <Navigate to="/onboarding-plans" replace state={{ reason: "activation_required" }} />;
	}

	// If subscription just became active and user is on onboarding, route them to the right place
	if (
		!isSubscriptionLoading &&
		!isSubscriptionError &&
		subscriptionActive &&
		currentPath.startsWith("/onboarding-plans")
	) {
		const target = consumeReturnTo() || (isProfileComplete ? "/dashboard" : "/complete-profile");
		return <Navigate to={target} replace />;
	}

	// Default: render children
	return <>{children}</>;
};
