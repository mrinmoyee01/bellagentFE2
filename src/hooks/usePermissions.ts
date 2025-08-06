import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { useMemo } from "react";

interface Permission {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  is_mutable: boolean;
  description: string;
}

interface RoleWithPermissions {
  id: string;
  slug: string;
  name: string;
  description: string;
  is_mutable: boolean;
  created_at: string;
  permissions: Permission[];
}

interface UserWithPermissions {
  sub: string;
  email: string;
  role: string;
  roleWithPermission: RoleWithPermissions;
  fullName: string | null;
  avatarUrl: string | null;
  phone: string | null;
  isOnboarded: boolean;
  isQuestionnairesCompleted: boolean;
}

export const usePermissions = () => {
  const user = useSelector((state: RootState) => state.auth.user) as UserWithPermissions | null;

  const permissions = useMemo(() => {
    if (!user?.roleWithPermission?.permissions) {
      return [];
    }
    return user.roleWithPermission.permissions;
  }, [user]);

  const permissionSlugs = useMemo(() => {
    return permissions.map(p => p.slug);
  }, [permissions]);

  const hasPermission = (permissionSlug: string): boolean => {
    return permissionSlugs.includes(permissionSlug);
  };

  const hasAnyPermission = (permissionSlugs: string[]): boolean => {
    return permissionSlugs.some(slug => hasPermission(slug));
  };

  const hasAllPermissions = (permissionSlugs: string[]): boolean => {
    return permissionSlugs.every(slug => hasPermission(slug));
  };

  // Check if user has manage permission (which implies view permission)
  const hasManagePermission = (baseSlug: string): boolean => {
    return hasPermission(`manage_${baseSlug}`);
  };

  // Check if user has view permission or manage permission
  const hasViewPermission = (baseSlug: string): boolean => {
    return hasPermission(`view_${baseSlug}`) || hasManagePermission(baseSlug);
  };

  // Get effective permissions for a resource (view + manage status)
  const getResourcePermissions = (baseSlug: string) => {
    const manage = hasManagePermission(baseSlug);
    const view = hasViewPermission(baseSlug);
    return {
      canView: view,
      canManage: manage,
      canEdit: manage,
      canDelete: manage,
      canCreate: manage
    };
  };

  return {
    permissions,
    permissionSlugs,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasManagePermission,
    hasViewPermission,
    getResourcePermissions,
    user
  };
};

// Permission constants
export const PERMISSION_SLUGS = {
  DASHBOARD: {
    VIEW: "view_dashboard"
  },
  USERS: {
    VIEW: "view_users",
    MANAGE: "manage_users"
  },
  ROLES: {
    VIEW: "view_role",
    MANAGE: "manage_role"
  }
} as const;