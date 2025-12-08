import { useSelector } from "react-redux";
import { useMemo } from "react";

import type { RootState } from "@/store/store";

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
		console.debug("[usePermissions] computing permissions from user:", user);
		if (!user?.roleWithPermission?.permissions) {
			console.warn("[usePermissions] No permissions found on user");
			return [];
		}
		console.debug("[usePermissions] permissions resolved:", user.roleWithPermission.permissions);
		return user.roleWithPermission.permissions;
	}, [user]);

	const permissionSlugs = useMemo(() => {
		console.debug("[usePermissions] mapping permission slugs from permissions:", permissions);

		const slugs = permissions.map((p) => p.slug);

		console.debug("[usePermissions] permissionSlugs result:", slugs);
		return slugs;
	}, [permissions]);

	const hasPermission = (permissionSlug: string): boolean => {
		const result = permissionSlugs.includes(permissionSlug);

		console.debug("[usePermissions] hasPermission check:", {
			permissionSlug,
			permissionSlugs,
			result,
		});
		return result;
	};

	const hasAnyPermission = (permissionSlugs: string[]): boolean => {
		const result = permissionSlugs.some((slug) => hasPermission(slug));

		console.debug("[usePermissions] hasAnyPermission check:", {
			inputSlugs: permissionSlugs,
			result,
		});
		return result;
	};

	const hasAllPermissions = (permissionSlugs: string[]): boolean => {
		const result = permissionSlugs.every((slug) => hasPermission(slug));

		console.debug("[usePermissions] hasAllPermissions check:", {
			inputSlugs: permissionSlugs,
			result,
		});
		return result;
	};

	// Check if user has manage permission (which implies view permission)
	const hasManagePermission = (baseSlug: string): boolean => {
		const slug = `manage-${baseSlug}`;
		const result = hasPermission(slug);

		console.debug("[usePermissions] hasManagePermission check:", {
			baseSlug,
			manageSlug: slug,
			result,
		});
		return result;
	};

	// Check if user has view permission or manage permission
	const hasViewPermission = (baseSlug: string): boolean => {
		const viewSlug = `view-${baseSlug}`;
		const hasView = hasPermission(viewSlug);
		const hasManage = hasManagePermission(baseSlug);

		const result = hasView || hasManage;

		console.debug("[usePermissions] hasViewPermission check:", {
			baseSlug,
			viewSlug,
			hasView,
			hasManage,
			result,
		});
		return result;
	};

	// Get effective permissions for a resource (view + manage status)
	const getResourcePermissions = (baseSlug: string) => {
		const manage = hasManagePermission(baseSlug);
		const view = hasViewPermission(baseSlug);

		const resourcePermissions = {
			canView: view,
			canManage: manage,
			canEdit: manage,
			canDelete: manage,
			canCreate: manage,
		};

		console.debug("[usePermissions] getResourcePermissions result:", {
			baseSlug,
			resourcePermissions,
		});

		return {
			...resourcePermissions,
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
		user,
	};
};

// Permission constants
export const PERMISSION_SLUGS = {
	DASHBOARD: {
		VIEW_ADMIN: "view-admin-dashboard",
		VIEW_SUBSCRIBER: "view-subscriber-dashboard",
	},
	CREDITS: {
		VIEW: "view-credits",
		MANAGE: "manage-credits",
	},
	USERS: {
		VIEW: "view-users",
		MANAGE: "manage-users",
	},
	ROLES: {
		VIEW: "view-roles",
		MANAGE: "manage-roles",
	},
	USER_SUBSCRIPTIONS: {
		VIEW: "view-user-subscriptions",
		MANAGE: "manage-user-subscriptions",
	},
	PLANS: {
		VIEW: "view-plans",
		MANAGE: "manage-plans",
	},
	AUDIT_LOGS: {
		VIEW: "view-audit-logs",
		MANAGE: "manage-audit-logs",
	},
	SETTINGS: {
		VIEW: "view-settings",
		MANAGE: "manage-settings",
	},
	AI_AGENTS: {
		VIEW: "view-ai-agents",
		MANAGE: "manage-ai-agents",
	},
	TEMPLATES: {
		VIEW: "view-templates",
		MANAGE: "manage-templates",
	},
	SUBSCRIBER_USERS: {
		VIEW: "view-subscriber-users",
		MANAGE: "manage-subscriber-users",
	},
	SUBSCRIBER_ROLES: {
		VIEW: "view-subscriber-roles",
		MANAGE: "manage-subscriber-roles",
	},
	SUBSCRIBER_SETTINGS: {
		VIEW: "view-subscriber-settings",
		MANAGE: "manage-subscriber-settings",
	},
	PROFILE: {
		VIEW: "view-profile",
		MANAGE: "manage-profile",
	},
	AGENT_PERFORMANCE_SUBSCRIBER: {
		VIEW: "view-agent-performance",
	},
	HELP_CENTER_SUBSCRIBER: {
		VIEW: "view-help-center",
		MANAGE: "manage-help-center",
	},
	HELP_CENTER_ADMIN: {
		VIEW: "view-admin-help-center",
		MANAGE: "manage-admin-help-center",
	},
	ADMIN_BLOG: {
		VIEW: "view-admin-blog",
		MANAGE: "manage-admin-blog",
	},
	ADMIN_FAQ: {
		VIEW: "view-admin-faq",
		MANAGE: "manage-admin-faq",
	},
	SUBSCRIPTION_PLANS: {
		VIEW: "view-subscription-plans",
		MANAGE: "manage-subscription-plans",
	},
} as const;
