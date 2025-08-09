import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import type { ReactNode } from "react";

import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";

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
    fallback,
    children,
}: PermissionMiddlewareProps) => {
    const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

    let hasAccess = true;

    if (permission) {
        // Check for new dashboard permissions
        if (permission === PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN || permission === PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER) {
            hasAccess = hasPermission(permission);
        } else {
            hasAccess = hasPermission(permission);
        }
    } else if (permissions) {
        // Check if user has any of the new dashboard permissions
        const hasDashboardAccess = permissions.some(p => 
            p === PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN || 
            p === PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER
        );
        
        if (hasDashboardAccess) {
            hasAccess = hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN) || 
                       hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER);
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
        // Instead of redirecting to login (which causes loops), show access denied
        if (redirectPath) {
            return <Navigate to={redirectPath} replace />;
        }
        // Default: show access denied message instead of redirect
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center max-w-md mx-auto p-6">
                    <div className="mb-4">
                        <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Restricted</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                        You don&apos;t have the necessary permissions to access this section.
                    </p>
                </div>
            </div>
        );
    }

    return <>{children || <Outlet />}</>;
};

export default PermissionMiddleware;