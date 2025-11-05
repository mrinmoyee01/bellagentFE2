import React from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";

import { useGetMeQuery } from "@/store/api/authApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { usePermissions } from "@/hooks/usePermissions";
import unifiedMenuList from "@/configs/menuConfig";
import { performLogout } from "@/store/authHelpers";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store/store";

export const SmartRedirect: React.FC = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const reduxToken = useSelector((state: RootState) => state.auth.token);

	const [searchParams] = useSearchParams();
	const { hasPermission, hasAnyPermission } = usePermissions();

	const { data: response, isLoading, error } = useGetMeQuery(undefined, { skip: !reduxToken });
	if (isLoading) return <SectionLazyLoader />;

	// If no token -> always go to login
	const token = typeof window !== "undefined" ? reduxToken || localStorage.getItem("bellagent_token") : null;
	if (!token) return <Navigate to="/auth/login" replace />;

	const forceLogout = async () => {
		await performLogout(dispatch, navigate);
	};

	if (!reduxToken) {
		const qs = searchParams.toString();
		const to = qs ? `/dashboard?${qs}` : `/dashboard`;
		return <Navigate to={to} replace />;
	}

	// At this point we have a token. If the /me call failed (explicitly not auth), force logout/redirect.
	if (error || !response?.success) {
		// We have a token but /auth/me failed -> clear everything and send to login
		try {
			console.log({ error, response: response }, "forceLogout");
			forceLogout();
		} catch (e) {}
		// Hard redirect (so all state resets)
		return <Navigate to="/auth/login" replace />;
	}

	// Pick the first allowed menu item based on permissions
	const pickFirstAllowedPath = (): string => {
		for (const item of unifiedMenuList) {
			// Support both `permission` (single) and `permissions` (array)
			if (item.permission && hasPermission(item.permission)) return item.to;
			if (item.permissions && hasAnyPermission(item.permissions)) return item.to;
			if (!item.permission && !item.permissions) return item.to; // public item (if any)
		}

		// Absolute fallback – but still avoid index:
		return "/dashboard/ai-agents";
	};

	const target = pickFirstAllowedPath();
	const currentParams = searchParams.toString();
	const to = currentParams ? `${target}?${currentParams}` : target;

	return <Navigate to={to} replace />;
};
