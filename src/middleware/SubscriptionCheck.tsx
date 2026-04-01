// SubscriptionCheck.tsx
import { type ReactNode, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import {
	useCheckoutResolveMutation,
	useFreeSubscriptionMutation,
	useGetCurrentSubscriptionQuery,
} from "@/store/api/subscriptionApi";
import { USER_ROLES } from "@/helpers/constants";
import PageLoader from "@/components/PageLoader";
import { getStoredIntentId, clearStoredIntentParams, getStoredPlan } from "@/utils/intentIdStorage";
import { getDashboardBillingSuccessUrl, envConfig } from "@/configs/env";
import { rememberReturnTo, consumeReturnTo } from "@/utils/returnToStorage";
import type { RootState } from "@/store/store";
import { setUser } from "@/store/slices/authSlice";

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
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const user = useSelector((state: RootState) => state.auth.user);
	const sliceToken = useSelector((state: RootState) => state.auth.token);
	const location = useLocation();
	const [searchParams] = useSearchParams();
	const [checkoutResolve] = useCheckoutResolveMutation();
	const [hasCalledCheckout, setHasCalledCheckout] = useState(false);
	const [isResolvingCheckoutFlow, setIsResolvingCheckoutFlow] = useState(false);
	const [freeSubscription] = useFreeSubscriptionMutation();

	const roleSlug = user?.roleWithPermission?.slug;
	const isProfileComplete = deriveProfileComplete(user);

	const shouldFetchSubscription = roleSlug === USER_ROLES.SUBSCRIBER && sliceToken;

	const {
		data: subscriptionData,
		isLoading: isSubscriptionLoading,
		isError: isSubscriptionError,
	} = useGetCurrentSubscriptionQuery(undefined, { skip: !shouldFetchSubscription });

	/* ================================
	🔴 ADD THIS useEffect HERE
	================================= */
	useEffect(() => {
		if (!subscriptionData) return;

		dispatch(
			setUser({
				subscription: subscriptionData.subscription,
				isFirstTimeSubscriber: subscriptionData.isFirstTimeSubscriber,
			})
		);
	}, [subscriptionData, dispatch]);

	// Use location.pathname (react-router) instead of window.location
	const pathname = location?.pathname ?? "/";
	const fullPath = `${pathname}${location.search}${location.hash}`;
	const isOnBillingPage = pathname.startsWith("/billing/success") || pathname.startsWith("/billing/cancel");

	// 🔴 NEW: detect pending checkout intent
	const urlIntentId = searchParams.get("intentId");
	const storedIntentId = getStoredIntentId();
	const hasPendingIntent = Boolean(urlIntentId || storedIntentId);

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
				const urlIPlanKey = searchParams.get("planKey");
				const storedIntentId = getStoredIntentId();
				const storedPlanKey = getStoredPlan();
				const intentId = urlIntentId || storedIntentId;
				const planKey = urlIPlanKey || storedPlanKey;

				if (intentId) {
					try {
						setIsResolvingCheckoutFlow(true);

						// ✅ FREE PLAN FLOW
						if (planKey === "free") {
							await freeSubscription({ intentId }).unwrap();

							clearStoredIntentParams();

							// redirect to dashboard
							navigate("/dashboard");
							return;
						}

						// ✅ PAID FLOW (existing)

						const checkoutResponse = await checkoutResolve({
							intentId,
							successUrl: getDashboardBillingSuccessUrl(),
							cancelUrl: `${envConfig.PUBLIC_URL}/pricing?payment_status=failed&message=${encodeURIComponent("Payment failed. Please try again.")}`,
						}).unwrap();

						clearStoredIntentParams();

						if (checkoutResponse?.stripeCheckoutSessionUrl) {
							window.location.href = checkoutResponse.stripeCheckoutSessionUrl;
							return;
						}
					} catch (err) {
						console.error(err);
						clearStoredIntentParams();
					} finally {
						setIsResolvingCheckoutFlow(false);
						setHasCalledCheckout(true);
					}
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

	if (isResolvingCheckoutFlow) {
		return <PageLoader />;
	}

	if (
		roleSlug === USER_ROLES.SUBSCRIBER &&
		subscriptionData?.subscription === null &&
		hasPendingIntent &&
		!isOnBillingPage
	) {
		return <PageLoader />;
	}

	const sub = subscriptionData?.subscription;
	const now = Date.now();
	const windowEnd = sub?.window?.end ? new Date(sub.window.end).getTime() : 0;
	const windowValid = !windowEnd || windowEnd > now;

	// Treat trialing subscriptions as "active" for routing/access purposes
	const subscriptionActive =
		Boolean(sub?.id) && (sub?.status === "active" || sub?.status === "trialing") && windowValid;
	const subscriptionValidForProfile = subscriptionActive;

	const allowList = new Set<string>(["/billing", "/onboarding-plans"]);
	const currentPath = pathname;
	const isAllowed = [...allowList].some((p) => currentPath.startsWith(p));

	// No valid subscription (null, expired window, or non-active/non-trialing status) -> force onboarding plans
	if (user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER && !subscriptionValidForProfile && !isAllowed) {
		rememberReturnTo(fullPath);
		return <Navigate to={`/onboarding-plans${location.search}`} replace state={{ reason: "no_plan" }} />;
	}

	// Note: since we treat trialing as active above, there is no separate "activation_required"
	// redirect path anymore. Any subscriber with an eligible subscription window can proceed.

	// If subscription just became active and user is on onboarding, route them to the right place
	if (
		!isSubscriptionLoading &&
		!isSubscriptionError &&
		subscriptionActive &&
		currentPath.startsWith("/onboarding-plans")
	) {
		// "Complete profile" flow is deprecated; always send to dashboard (or returnTo if present)
		const target = consumeReturnTo() || (isProfileComplete ? "/dashboard" : "/dashboard");
		return <Navigate to={target} replace />;
	}

	// Default: render children
	return <>{children}</>;
};
