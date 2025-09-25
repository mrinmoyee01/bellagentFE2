import React from "react";
import { Navigate, useSearchParams } from "react-router-dom";

import { useGetMeQuery } from "@/store/api/authApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";
import { pagePaths } from "@/configs/pagePaths";
import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { USER_ROLES } from "@/helpers/constants";

/* 
1) subscriber & no active sub ⇒ /dashboard/subscription-plans
2) subscriber & profile incomplete ⇒ /complete-profile 
*/

export const SmartRedirect: React.FC = () => {
	const [searchParams] = useSearchParams();
	const { hasPermission } = usePermissions();

	// Use API call to get fresh user data instead of potentially stale Redux state
	const { data: response, isLoading, error } = useGetMeQuery();

	// Show loading while API call is in progress
	if (isLoading) {
		return <SectionLazyLoader />;
	}

	// Handle API error - redirect to login
	if (error || !response || !response.success) {
		return <Navigate to="/auth/login" replace />;
	}

	const user = response.data;

	// Prefer subscription-first flow:
	// 1) If no active subscription → plans
	// 2) Else if profile incomplete → complete-profile
	let subSkip = user.role !== "subscriber";
	const { data: subRes, isLoading: subLoading } = useGetCurrentSubscriptionQuery(undefined, { skip: subSkip });
	if (!subSkip && (subLoading || user.hasProfile === undefined)) {
		return <SectionLazyLoader />;
	}
	const hasActiveSub = Boolean(subRes?.subscription?.id);
	if (user.role === "subscriber" && !hasActiveSub) {
		const qs = searchParams.toString();
		const url = qs ? `/dashboard/subscription-plans?${qs}` : "/dashboard/subscription-plans";
		return <Navigate to={url} replace />;
	}

	/* // For subscribers with incomplete profile: ALWAYS go to complete-profile (NEVER dashboard)
	if (user.role === "subscriber" && user.hasProfile === false) {
		const currentParams = searchParams.toString();
		const completeProfileUrl = currentParams ? `/complete-profile?${currentParams}` : "/complete-profile";
		return <Navigate to={completeProfileUrl} replace />;
	} */

	// NEW: subscription-first then profile
	if (user.role === USER_ROLES.SUBSCRIBER) {
		if (!hasActiveSub) {
			return <Navigate to="/dashboard/subscription-plans" replace />;
		}
		if (user.hasProfile === false || (user as any)?.isProfileComplete === false) {
			const currentParams = searchParams.toString();
			const completeProfileUrl = currentParams ? `/complete-profile?${currentParams}` : "/complete-profile";
			return <Navigate to={completeProfileUrl} replace />;
		}
	}

	// For everyone else (admins, subscribers with complete profile): go to dashboard
	const currentParams = searchParams.toString();
	// const dashboardUrl = currentParams ? `/dashboard?${currentParams}` : "/dashboard";

	const targets: string[] = [];
	if (hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER)) {
		targets.push(pagePaths.dashboard.root);
	}
	if (hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN)) {
		targets.push(pagePaths.dashboard.root);
	}
	if (hasPermission(PERMISSION_SLUGS.AI_AGENTS.VIEW) || hasPermission(PERMISSION_SLUGS.AI_AGENTS.MANAGE)) {
		targets.push(pagePaths.aiAgent.list);
	}
	if (
		hasPermission(PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW) ||
		hasPermission(PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE)
	) {
		targets.push("/dashboard/help-center");
	}
	if (
		hasPermission(PERMISSION_SLUGS.SETTINGS.VIEW) ||
		hasPermission(PERMISSION_SLUGS.SETTINGS.MANAGE) ||
		hasPermission(PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW) ||
		hasPermission(PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE)
	) {
		targets.push("/dashboard/settings");
	}

	const target = targets?.[0] || "/dashboard";
	const finalRedirection = currentParams ? target + `?${currentParams}` : target;
	return <Navigate to={finalRedirection} replace />;

	// return <Navigate to={dashboardUrl} replace />;
};
