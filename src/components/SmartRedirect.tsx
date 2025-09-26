import React from "react";
import { Navigate, useSearchParams } from "react-router-dom";

import { useGetMeQuery } from "@/store/api/authApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";
import { pagePaths } from "@/configs/pagePaths";

// ✅ New: SmartRedirect no longer decides profile/subscription.
// Those are enforced only by SubscriptionCheck (outer) and ProfileCompletionCheck (inner).
export const SmartRedirect: React.FC = () => {
	const [searchParams] = useSearchParams();
	const { hasPermission } = usePermissions();

	const { data: response, isLoading, error } = useGetMeQuery();
	if (isLoading) return <SectionLazyLoader />;
	if (error || !response || !response.success) return <Navigate to="/auth/login" replace />;

	const currentParams = searchParams.toString();
	const targets: string[] = [];
	if (hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER)) targets.push(pagePaths.dashboard.root);
	if (hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN)) targets.push(pagePaths.dashboard.root);
	if (hasPermission(PERMISSION_SLUGS.AI_AGENTS.VIEW) || hasPermission(PERMISSION_SLUGS.AI_AGENTS.MANAGE))
		targets.push(pagePaths.aiAgent.list);
	if (
		hasPermission(PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW) ||
		hasPermission(PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE)
	)
		targets.push("/dashboard/help-center");
	if (
		hasPermission(PERMISSION_SLUGS.SETTINGS.VIEW) ||
		hasPermission(PERMISSION_SLUGS.SETTINGS.MANAGE) ||
		hasPermission(PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW) ||
		hasPermission(PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE)
	)
		targets.push("/dashboard/settings");

	const target = targets?.[0] || "/dashboard";
	return <Navigate to={currentParams ? `${target}?${currentParams}` : target} replace />;
};
