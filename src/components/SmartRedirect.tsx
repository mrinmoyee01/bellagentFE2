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
	const token = typeof window !== "undefined" ? localStorage.getItem("bellagent_token") : null;
	if (isLoading) return <SectionLazyLoader />;
	// Do NOT kick to /auth/login if we already have a token – wait for hydration/API.
	if (error || !response || !response.success) {
		if (!token) return <Navigate to="/auth/login" replace />;
		return <SectionLazyLoader />;
	}

	// Pick the first allowed menu item based on permissions
	const pickFirstAllowedPath = (): string => {
		for (const item of unifiedMenuList) {
			// Support both `permission` (single) and `permissions` (array)
			if (item.permission && hasPermission(item.permission)) return item.to;
			if (item.permissions && hasAnyPermission(item.permissions)) return item.to;
			if (!item.permission && !item.permissions) return item.to; // public item (if any)
		}

		// Absolute fallback – but still avoid index:
		return "/dashboard/ai-agents";
	};

	const target = pickFirstAllowedPath();
	const currentParams = searchParams.toString();
	const to = currentParams ? `${target}?${currentParams}` : target;

	return <Navigate to={to} replace />;
};
