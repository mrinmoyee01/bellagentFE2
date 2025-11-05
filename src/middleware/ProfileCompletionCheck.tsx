import { type ReactNode } from "react";
import { useSelector } from "react-redux";
import { useLocation, Navigate, useSearchParams } from "react-router-dom";

import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { USER_ROLES } from "@/helpers/constants";
import type { RootState } from "@/store/store";
import PageLoader from "@/components/PageLoader";

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
	const user = useSelector((state: RootState) => state.auth.user);
	const sliceToken = useSelector((state: RootState) => state.auth.token);

	const location = useLocation();
	const [searchParams] = useSearchParams();

	// Profile completeness (strict) – rely on /api/auth/me transform
	const isSubscriber = user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER;
	const prof = user?.profile;
	const isProfileComplete =
		Boolean(user?.isQuestionnairesCompleted) &&
		Boolean(prof?.jobCategoryId) &&
		Boolean(prof?.industryId) &&
		Boolean(prof?.jobRoleId) &&
		Boolean(prof?.aiTaskId);

	// We need subscription info so we don't push non-subscribers to /complete-profile
	const { data: subData, isLoading: isSubLoading } = useGetCurrentSubscriptionQuery(undefined, {
		skip: !isSubscriber || !sliceToken,
	});
	const hasActiveSubscription = Boolean(subData?.subscription?.id);

	// While user/subscription are loading, avoid any redirects (prevents flicker/loops)
	if (isSubscriber && isSubLoading) {
		return <PageLoader />;
	}

	// Non-subscribers are not subject to this guard
	if (!isSubscriber) {
		return <>{children}</>;
	}

	const pathname = location.pathname;

	// Allowlist: pages that must always be reachable during onboarding/billing
	const normalize = (s: string) => s.replace(/\/+$/, "");
	const normalized = normalize(location.pathname);
	const allowPrefixes = ["/billing", "/complete-profile"];
	const isAllowed = allowPrefixes.some((p) => normalized.startsWith(p));

	// If subscriber has NO active subscription, do nothing here.
	// The outer SubscriptionCheck guard will force them to /dashboard/subscription-plans.
	if (!hasActiveSubscription) {
		return <>{children}</>;
	}

	// At this point: subscription is active ⇒ enforce profile completion.
	if (!isProfileComplete && !isAllowed) {
		const qs = searchParams.toString();
		return <Navigate to={qs ? `/complete-profile?${qs}` : "/complete-profile"} replace />;
	}

	// If profile already complete but user opens /complete-profile, send them to dashboard
	if (isProfileComplete && pathname.startsWith("/complete-profile")) {
		return <Navigate to="/dashboard" replace />;
	}

	return <>{children}</>;
};
