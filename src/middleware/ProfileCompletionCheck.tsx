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

	const meUser: any = useMemo(() => (meData as any)?.data ?? (meData as any) ?? null, [meData]);
	const role = (meUser?.role ?? userFromStore?.role) as string | undefined;
	const isProfileComplete = Boolean(meUser?.hasProfile) || Boolean(meUser?.profile?.aiTaskId); // derive from /api/auth/me single source of truth

	// We also need subscription here to avoid sending non-subscribers to /complete-profile.
	const { data: subData, isLoading: isSubLoading } = useGetCurrentSubscriptionQuery(undefined, {
		skip: !role || role !== USER_ROLES.SUBSCRIBER,
	});
	const hasActiveSubscription = Boolean(subData?.subscription?.id);

	const isSubscriber = role === USER_ROLES.SUBSCRIBER;

	// Allowlist for pages that must stay reachable even when profile is incomplete
	const allowPrefixes = [
		"/dashboard/subscription-plans",
		"/dashboard/billing-success",
		"/dashboard/billing-cancel",
		"/complete-profile",
	];

	// Subscription requirement is enforced by SubscriptionCheck;
	if (isSubscriber && !isProfileComplete) {
		const allowed = allowPrefixes.some((p) => location.pathname.startsWith(p));
		if (!allowed) return <Navigate to="/complete-profile" replace />;
	}

	if (isMeLoading || isSubLoading) return <PageLoader />;

	const pathname = location.pathname;
	const isAllowed = allowPrefixes.some((p) => pathname.startsWith(p));

	// Guard logic (subscriber only):
	// 1) If no active subscription, do nothing here (outer SubscriptionCheck will handle).
	if (!hasActiveSubscription) {
		return <>{children}</>;
	}

	// 2) Active sub but profile incomplete ⇒ force /complete-profile (unless already there / allowed).
	if (!isProfileComplete && !isAllowed) {
		const qs = searchParams.toString();
		return <Navigate to={qs ? `/complete-profile?${qs}` : "/complete-profile"} replace />;
	}

	// 3) Optionally, if profile complete and user tries to open /complete-profile, send to dashboard root.
	if (isProfileComplete && pathname.startsWith("/complete-profile")) {
		return <Navigate to="/dashboard" replace />;
	}

	return <>{children}</>;
};
