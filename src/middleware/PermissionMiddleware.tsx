import { Navigate, Outlet } from "react-router-dom";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import { pagePaths } from "@/configs/pagePaths.ts";
import type { ReactNode } from "react";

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
    redirectPath = pagePaths.auth.login,
    fallback,
    children,
}: PermissionMiddlewareProps) => {
    const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

    let hasAccess = true;

    if (permission) {
        // Allow dashboard access for all roles even with empty permissions
        if (permission === PERMISSION_SLUGS.DASHBOARD.VIEW) {
            hasAccess = true;
        } else {
            hasAccess = hasPermission(permission);
        }
    } else if (permissions) {
        // Allow dashboard access for all roles even with empty permissions
        if (permissions.includes(PERMISSION_SLUGS.DASHBOARD.VIEW)) {
            hasAccess = true;
        } else {
            hasAccess = requireAll 
                ? hasAllPermissions(permissions) 
                : hasAnyPermission(permissions);
        }
    }

    if (!hasAccess) {
        if (fallback) {
            return <>{fallback}</>;
        }
        return <Navigate to={redirectPath} replace />;
    }

    return <>{children || <Outlet />}</>;
};

export default PermissionMiddleware;