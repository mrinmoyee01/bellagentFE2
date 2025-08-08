import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

import { usePermissions } from "@/hooks/usePermissions";
import { pagePaths } from "@/configs/pagePaths";

interface ProtectedRouteProps {
  permission?: string;
  permissions?: string[];
  requireAll?: boolean;
  redirectTo?: string;
  fallback?: ReactNode;
  children: ReactNode;
}

export const ProtectedRoute = ({
  permission,
  permissions,
  requireAll = false,
  redirectTo = pagePaths.dashboard.root,
  fallback,
  children
}: ProtectedRouteProps) => {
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
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

interface ResourceProtectedRouteProps {
  resource: string;
  action: "view" | "manage";
  redirectTo?: string;
  fallback?: ReactNode;
  children: ReactNode;
}

export const ResourceProtectedRoute = ({
  resource,
  action,
  redirectTo = pagePaths.dashboard.root,
  fallback,
  children
}: ResourceProtectedRouteProps) => {
  const { hasViewPermission, hasManagePermission } = usePermissions();

  const hasAccess = action === "view" 
    ? hasViewPermission(resource) 
    : hasManagePermission(resource);

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};