import { Navigate } from "react-router-dom";

import unifiedMenuList from "@/configs/menuConfig";
import { usePermissions } from "@/hooks/usePermissions";

export const FirstMenuRedirect = () => {
	const { hasPermission, hasAnyPermission } = usePermissions();
	const params = new URLSearchParams(window.location.search);
	const navigables = unifiedMenuList.filter((i) => i.to !== "/dashboard");
	let target = "/dashboard/ai-agents";
	for (const item of navigables) {
		if (
			(item.permission && hasPermission(item.permission)) ||
			(item.permissions && hasAnyPermission(item.permissions)) ||
			(!item.permission && !item.permissions)
		) {
			target = item.to;
			break;
		}
	}
	const to = params.toString() ? `${target}?${params}` : target;
	return <Navigate to={to} replace />;
};
