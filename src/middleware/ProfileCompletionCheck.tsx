import { type ReactNode, useMemo } from "react";
import { useSelector } from "react-redux";
import { useLocation, Navigate, useSearchParams } from "react-router-dom";

import { useGetMeQuery } from "@/store/api/authApi";
import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { USER_ROLES } from "@/helpers/constants";
import type { RootState } from "@/store/store";
import PageLoader from "@/components/PageLoader";

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
	const { data: meData, isLoading: isMeLoading } = useGetMeQuery();
	const userFromStore = useSelector((state: RootState) => state.auth.user);
	const location = useLocation();
	const [searchParams] = useSearchParams();

	// Normalize user object from /api/auth/me single source of truth
	const meUser: any = useMemo(() => (meData as any)?.data ?? (meData as any) ?? null, [meData]);
	const role = (meUser?.role ?? userFromStore?.role) as string | undefined;

	// Profile completeness (strict) – rely on /api/auth/me transform
	const prof = meUser?.profile;
	const isProfileComplete =
		Boolean(prof?.aiTaskId) &&
		Boolean(prof?.industryId) &&
		Boolean(prof?.jobCategoryId) &&
		Boolean(prof?.jobRoleId);

	const isSubscriber = role === USER_ROLES.SUBSCRIBER;

	// We need subscription info so we don't push non-subscribers to /complete-profile
	const { data: subData, isLoading: isSubLoading } = useGetCurrentSubscriptionQuery(undefined, {
		skip: !isSubscriber,
	});
	const hasActiveSubscription = Boolean(subData?.subscription?.id);

	// While user/subscription are loading, avoid any redirects (prevents flicker/loops)
	if (isMeLoading || (isSubscriber && isSubLoading)) {
		return <PageLoader />;
	}

	// Non-subscribers are not subject to this guard
	if (!isSubscriber) {
		return <>{children}</>;
	}

	const pathname = location.pathname;

	// Allowlist: pages that must always be reachable during onboarding/billing
	const allowPrefixes = [
		"/dashboard/subscription-plans",
		// common success/cancel patterns (cover both styles to avoid path drift)
		"/dashboard/billing/success",
		"/dashboard/billing/cancel",
		// profile page itself
		"/complete-profile",
	];
	const isAllowed = allowPrefixes.some((p) => pathname.startsWith(p));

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
