import React from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { useGetMeQuery } from "@/store/api/authApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { usePermissions } from "@/hooks/usePermissions";
import unifiedMenuList from "@/configs/menuConfig";
import { performLogout } from "@/store/authHelpers";
import type { RootState } from "@/store/store";
import { getLastRoute } from "@/utils/lastRouteStorage";
import { getFirstAllowedMenuPath, isPathAllowedByMenu } from "@/utils/menuAccess";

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
			forceLogout();
		} catch (e) {
			console.log(e);
		}
		// Hard redirect (so all state resets)
		return <Navigate to="/auth/login" replace />;
	}

	const authUser = response?.data;
	const isMenuItemVisible = (item: (typeof unifiedMenuList)[number]) => {
		if (authUser?.roleWithPermission?.slug === "subscriber" && authUser?.isQuestionnairesCompleted === false) {
			return item.text === "Subscription Plans";
		}
		const excludedItems = ["Need Help", "Help Center", "Settings"];
		return !excludedItems.includes(item.text);
	};

	const lastRoute = getLastRoute();
	const guards = {
		hasPermission,
		hasAnyPermission,
		hasAllPermission: (slugs: string[]) => slugs.every((slug) => hasPermission(slug)),
	};

	const allowedLast = lastRoute && isPathAllowedByMenu(lastRoute, guards, isMenuItemVisible);
	const firstAllowed = getFirstAllowedMenuPath(guards, isMenuItemVisible);
	const target = allowedLast ? lastRoute! : firstAllowed;

	const currentParams = searchParams.toString();
	const to = currentParams && allowedLast ? `${target}` : currentParams ? `${target}?${currentParams}` : target;

	return <Navigate to={to} replace />;
};
