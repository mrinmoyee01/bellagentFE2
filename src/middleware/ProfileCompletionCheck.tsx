import { type ReactNode } from "react";
import { useSelector } from "react-redux";
import { useLocation, Navigate, useSearchParams } from "react-router-dom";

import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { USER_ROLES } from "@/helpers/constants";
import type { RootState } from "@/store/store";
import PageLoader from "@/components/PageLoader";
import { rememberReturnTo, consumeReturnTo } from "@/utils/returnToStorage";

const deriveProfileComplete = (user?: RootState["auth"]["user"]) => {
	if (!user) return false;
	if (typeof user.profileCompleted === "boolean") return user.profileCompleted;
	if (typeof user.isQuestionnairesCompleted === "boolean") return user.isQuestionnairesCompleted;
	const p = user.profile;
	return Boolean(p?.aiTaskId && p?.industryId && p?.jobCategoryId && p?.jobRoleId);
};

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
	const user = useSelector((state: RootState) => state.auth.user);
	const sliceToken = useSelector((state: RootState) => state.auth.token);

	const location = useLocation();
	const [searchParams] = useSearchParams();

	// Profile completeness (strict) – rely on /api/auth/me transform
	const isSubscriber = user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER;
	const isProfileComplete = deriveProfileComplete(user);

	// We need subscription info so we don't push non-subscribers to /complete-profile
	const { data: subData, isLoading: isSubLoading } = useGetCurrentSubscriptionQuery(undefined, {
		skip: !isSubscriber || !sliceToken,
	});
	const now = Date.now();
	const sub = subData?.subscription;
	const windowEnd = sub?.window?.end ? new Date(sub.window.end).getTime() : 0;
	const windowValid = !windowEnd || windowEnd > now;
	const subscriptionActive = Boolean(sub?.id) && sub?.status === "active" && windowValid;
	const subscriptionValidForProfile =
		Boolean(sub?.id) && (sub?.status === "active" || sub?.status === "trialing") && windowValid;

	// While user/subscription are loading, avoid any redirects (prevents flicker/loops)
	if (isSubscriber && isSubLoading) {
		return <PageLoader />;
	}

	// Non-subscribers are not subject to this guard
	if (!isSubscriber) {
		return <>{children}</>;
	}

	const pathname = location.pathname;
	const fullPath = `${location.pathname}${location.search}${location.hash}`;

	// Allowlist: pages that must always be reachable during onboarding/billing
	const normalize = (s: string) => s.replace(/\/+$/, "");
	const normalized = normalize(location.pathname);
	const allowPrefixesNoSubscription = ["/billing", "/onboarding-plans"];
	const allowPrefixesProfile = ["/billing", "/complete-profile", "/onboarding-plans"];
	const isAllowedNoSubscription = allowPrefixesNoSubscription.some((p) => normalized.startsWith(p));
	const isAllowedProfile = allowPrefixesProfile.some((p) => normalized.startsWith(p));

	// If subscriber has NO valid subscription (active or trialing + unexpired), block and send to onboarding-plans.
	if (!subscriptionValidForProfile && !isAllowedNoSubscription) {
		rememberReturnTo(fullPath);
		return <Navigate to="/onboarding-plans" replace />;
	}

	// At this point: subscription is active or trialing ⇒ enforce profile completion.
	if (!isProfileComplete && !isAllowedProfile) {
		rememberReturnTo(fullPath);
		const qs = searchParams.toString();
		return <Navigate to={qs ? `/complete-profile?${qs}` : "/complete-profile"} replace />;
	}

	// If profile already complete but user opens /complete-profile, send them to dashboard
	if (isProfileComplete && pathname.startsWith("/complete-profile")) {
		const target = consumeReturnTo() || (subscriptionActive ? "/dashboard" : "/onboarding-plans");
		return <Navigate to={target} replace />;
	}

	return <>{children}</>;
};
