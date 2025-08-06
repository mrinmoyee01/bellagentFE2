import { Navigate, Outlet } from "react-router-dom";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import { pagePaths } from "@/configs/pagePaths.ts";
import type { JSX, ReactNode } from "react";

interface PermissionMiddlewareProps {
    permission?: string;
    permissions?: string[];
    requireAll?: boolean;
    redirectPath?: string;
    fallback?: ReactNode;
    children?: JSX.Element;
}

const PermissionMiddleware = ({
    permission,
    permissions,
    requireAll = false,
    redirectPath = pagePaths.dashboard.root,
    fallback,
    children,
}: PermissionMiddlewareProps) => {
    const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

    let hasAccess = true;

    if (permission) {
        hasAccess = hasPermission(permission);
    } else if (permissions) {
        hasAccess = requireAll 
            ? hasAllPermissions(permissions) 
            : hasAnyPermission(permissions);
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