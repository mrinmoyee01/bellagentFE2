import { useSelector } from "react-redux";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import type { RootState } from "@/store/store";
import PageLoader from "@/components/PageLoader";
import { rememberReturnTo } from "@/utils/returnToStorage";
import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi.ts";
import { USER_ROLES } from "@/helpers/constants";

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
	const user = useSelector((state: RootState) => state.auth.user);
	const sliceToken = useSelector((state: RootState) => state.auth.token);

	const location = useLocation();

	const isSubscriber = user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER;

	// We need subscription info so we don't push non-subscribers to /complete-profile
	const { data: subData, isLoading: isSubLoading } = useGetCurrentSubscriptionQuery(undefined, {
		skip: !isSubscriber || !sliceToken,
	});
	const now = Date.now();
	const sub = subData?.subscription;
	const windowEnd = sub?.window?.end ? new Date(sub.window.end).getTime() : 0;
	const windowValid = !windowEnd || windowEnd > now;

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

	const fullPath = `${location.pathname}${location.search}${location.hash}`;

	// Allowlist: pages that must always be reachable during onboarding/billing
	const normalize = (s: string) => s.replace(/\/+$/, "");
	const normalized = normalize(location.pathname);
	const allowPrefixesNoSubscription = ["/billing", "/onboarding-plans"];
	const isAllowedNoSubscription = allowPrefixesNoSubscription.some((p) => normalized.startsWith(p));

	// If subscriber has NO valid subscription (active or trialing + unexpired), block and send to onboarding-plans.
	if (!subscriptionValidForProfile && !isAllowedNoSubscription) {
		rememberReturnTo(fullPath);
		return <Navigate to="/onboarding-plans" replace />;
	}

	return <>{children}</>;
};
