import unifiedMenuList from "@/configs/menuConfig";

type HasPermissionFn = (slug: string) => boolean;
type HasAnyPermissionFn = (slugs: string[]) => boolean;
type HasAllPermissionFn = (slugs: string[]) => boolean;
type VisibilityPredicate = (item: (typeof unifiedMenuList)[number]) => boolean;

interface PermissionGuards {
	hasPermission?: HasPermissionFn;
	hasAnyPermission?: HasAnyPermissionFn;
	hasAllPermission?: HasAllPermissionFn;
}

const isItemAllowed = (
	item: (typeof unifiedMenuList)[number],
	{ hasPermission, hasAnyPermission, hasAllPermission }: PermissionGuards
) => {
	// Special rule: Agent Performance requires ALL permissions when specified
	if (item.permissions && item.permissions.length > 0) {
		if (item.text === "Agent Performance") {
			return Boolean(hasAllPermission && hasAllPermission(item.permissions));
		}
		// Default: any permission suffices
		return Boolean(hasAnyPermission && hasAnyPermission(item.permissions));
	}

	if (item.permission) {
		return Boolean(hasPermission && hasPermission(item.permission));
	}

	// If no permission requirement, allow by default
	return true;
};

export const getFirstAllowedMenuPath = (
	guards: PermissionGuards,
	isVisible: VisibilityPredicate = () => true
): string => {
	for (const item of unifiedMenuList) {
		if (!isVisible(item)) continue;
		if (!isItemAllowed(item, guards)) continue;
		return item.to;
	}
	// Safe fallback
	return "/dashboard";
};

export const isPathAllowedByMenu = (
	path: string,
	guards: PermissionGuards,
	isVisible: VisibilityPredicate = () => true
): boolean => {
	if (!path) return false;
	const normalized = path.replace(/\/+$/, "");
	return unifiedMenuList.some((item) => {
		if (!isVisible(item)) return false;
		const allow = isItemAllowed(item, guards);
		if (!allow) return false;
		const itemPath = item.to.replace(/\/+$/, "");
		return normalized === itemPath || normalized.startsWith(itemPath + "/");
	});
};
