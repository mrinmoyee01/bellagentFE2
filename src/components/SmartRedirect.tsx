import React from "react";
import { Navigate, useSearchParams } from "react-router-dom";

import { useGetMeQuery } from "@/store/api/authApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { usePermissions } from "@/hooks/usePermissions";
import unifiedMenuList from "@/configs/menuConfig";

export const SmartRedirect: React.FC = () => {
	const [searchParams] = useSearchParams();
	const { hasAnyPermission } = usePermissions();

	const { data: response, isLoading, error } = useGetMeQuery();
	if (isLoading) return <SectionLazyLoader />;
	if (error || !response || !response.success) return <Navigate to="/auth/login" replace />;

	const currentParams = searchParams.toString();

	const targets: string[] = unifiedMenuList
		.filter((item) => {
			const perms = item.permissions || (item.permission ? [item.permission] : []);
			return perms.length > 0 ? hasAnyPermission(perms) : true;
		})
		.map((item) => item.to);

	const target = targets?.[0] || "/dashboard";
	return <Navigate to={currentParams ? `${target}?${currentParams}` : target} replace />;
};
