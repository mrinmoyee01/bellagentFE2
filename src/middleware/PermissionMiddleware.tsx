import React from "react";
import type { ReactNode } from "react";
import { Navigate, Outlet, useSearchParams } from "react-router-dom";

import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import unifiedMenuList from "@/configs/menuConfig";

interface PermissionMiddlewareProps {
	permission?: string;
	permissions?: string[];
	requireAll?: boolean;
	redirectPath?: string;
	fallback?: ReactNode;
	children?: React.ReactElement;
}

const PermissionMiddleware = ({
	permission,
	permissions,
	requireAll = false,
	redirectPath,
	children,
}: PermissionMiddlewareProps) => {
	const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();
	const [searchParams] = useSearchParams();

	let hasAccess = true;

	if (permission) {
		// Check for new dashboard permissions
		if (
			permission === PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN ||
			permission === PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER
		) {
			hasAccess = hasPermission(permission);
		} else {
			hasAccess = hasPermission(permission);
		}
	} else if (permissions) {
		// Check if user has any of the new dashboard permissions
		const hasDashboardAccess = permissions.some(
			(p) => p === PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN || p === PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER
		);

		if (hasDashboardAccess) {
			hasAccess =
				hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN) ||
				hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER);
		} else {
			hasAccess = requireAll ? hasAllPermissions(permissions) : hasAnyPermission(permissions);
		}
	}

	if (!hasAccess) {
		// Compute first allowed route from unifiedMenuList
		const pickFirstAllowedPath = () => {
			for (const item of unifiedMenuList) {
				if (item.permission && hasPermission(item.permission)) return item.to;
				if (item.permissions && hasAnyPermission(item.permissions)) return item.to;
				if (!item.permission && !item.permissions) return item.to;
			}
			return "/dashboard/ai-agents";
		};
		const target = redirectPath || pickFirstAllowedPath();
		const qs = searchParams.toString();
		const to = qs ? `${target}?${qs}` : target;
		return <Navigate to={to} replace />;
	}

	return <>{children || <Outlet />}</>;
};

export default PermissionMiddleware;
