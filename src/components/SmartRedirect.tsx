import React from "react";
import { Navigate, useSearchParams } from "react-router-dom";

import { useGetMeQuery } from "@/store/api/authApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { usePermissions } from "@/hooks/usePermissions";
import unifiedMenuList from "@/configs/menuConfig";

export const SmartRedirect: React.FC = () => {
	const [searchParams] = useSearchParams();
	const { hasPermission, hasAnyPermission } = usePermissions();

	const { data: response, isLoading, error } = useGetMeQuery();
	if (isLoading) return <SectionLazyLoader />;
	if (error || !response || !response.success) return <Navigate to="/auth/login" replace />;

	// Pick the first allowed menu item based on permissions
	const pickFirstAllowedPath = (): string => {
		for (const item of unifiedMenuList) {
			// Support both `permission` (single) and `permissions` (array)
			if (item.permission && hasPermission(item.permission)) return item.to;
			if (item.permissions && hasAnyPermission(item.permissions)) return item.to;
			if (!item.permission && !item.permissions) return item.to; // public item (if any)
		}
		// Fallback to dashboard root if nothing matches
		return "/dashboard";
	};

	const target = pickFirstAllowedPath();
	const currentParams = searchParams.toString();
	const to = currentParams ? `${target}?${currentParams}` : target;

	return <Navigate to={to} replace />;
};
