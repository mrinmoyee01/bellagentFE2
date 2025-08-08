import type { ReactNode } from "react";

import { usePermissions } from "@/hooks/usePermissions";

interface PermissionGateProps {
  permission?: string;
  permissions?: string[];
  requireAll?: boolean;
  fallback?: ReactNode;
  children: ReactNode;
}

export const PermissionGate = ({
  permission,
  permissions,
  requireAll = false,
  fallback = null,
  children
}: PermissionGateProps) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

  let hasAccess = false;

  if (permission) {
    hasAccess = hasPermission(permission);
  } else if (permissions) {
    hasAccess = requireAll 
      ? hasAllPermissions(permissions) 
      : hasAnyPermission(permissions);
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};

interface ResourcePermissionGateProps {
  resource: string;
  action: "view" | "manage";
  fallback?: ReactNode;
  children: ReactNode;
}

export const ResourcePermissionGate = ({
  resource,
  action,
  fallback = null,
  children
}: ResourcePermissionGateProps) => {
  const { hasViewPermission, hasManagePermission } = usePermissions();

  const hasAccess = action === "view" 
    ? hasViewPermission(resource) 
    : hasManagePermission(resource);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};