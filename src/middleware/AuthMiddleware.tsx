import React, { useMemo } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { jwtDecode } from "jwt-decode";

import type { RootState } from "@/store/store";
import { pagePaths } from "@/configs/pagePaths.ts";

interface AuthMiddlewareProps {
	requireAuth?: boolean;
	redirectPath?: string;
	children?: React.ReactElement;
}

interface DecodedToken {
	exp?: number;
}

const normalizeToken = (value?: string | null) => {
	if (!value) return "";
	return value.startsWith("Bearer ") ? value.slice(7) : value;
};

const isTokenActive = (value?: string | null) => {
	const normalizedToken = normalizeToken(value);
	if (!normalizedToken) return false;
	const isLikelyJwt = normalizedToken.split(".").length === 3;
	if (!isLikelyJwt) return true;
	try {
		const decoded = jwtDecode<DecodedToken>(normalizedToken);
		if (typeof decoded.exp !== "number") {
			return true;
		}
		return decoded.exp * 1000 > Date.now();
	} catch {
		return true;
	}
};

const AuthMiddleware = ({ requireAuth = false, redirectPath, children }: AuthMiddlewareProps) => {
	const location = useLocation();
	const user = useSelector((state: RootState) => state.auth.user);
	const token = useSelector((state: RootState) => state.auth.token);
	const isAuthenticatedFromSlice = useSelector((state: RootState) => state.auth.isAuthenticated);

	const isTokenValid = useMemo(() => isTokenActive(token), [token]);
	const hasReduxAuth = Boolean(isAuthenticatedFromSlice && user && token);
	const hasPersistedSession = useMemo(() => {
		if (typeof window === "undefined") return false;
		const storedToken = window.localStorage.getItem("bellagent_token");
		const storedUser = window.localStorage.getItem("bellagent_user");
		if (!storedToken || !storedUser || storedUser === "null") {
			return false;
		}
		return isTokenActive(storedToken);
	}, [token, user, isAuthenticatedFromSlice]);
	const shouldRedirectAuthenticatedUser =
		!requireAuth && ((hasReduxAuth && isTokenValid) || (!hasReduxAuth && hasPersistedSession));

	// Handle invalid/expired tokens - temporarily disabled to prevent loops
	// if (!isTokenValid && token) {
	//     performLogout(dispatch);
	//     return <Navigate to={pagePaths.auth.login} replace />;
	// }

	// Public route: redirect authenticated users
	if (shouldRedirectAuthenticatedUser) {
		// Preserve query parameters when redirecting from auth routes
		const searchParams = new URLSearchParams(location.search);
		const queryString = searchParams.toString();
		const targetPath = redirectPath || pagePaths.dashboard.root;
		const redirectTo = queryString ? `${targetPath}?${queryString}` : targetPath;

		return <Navigate to={redirectTo} replace />;
	}

	// Protected route: Let dashboard outlet handle authentication
	// Don't redirect here, let UnifiedDashboardOutlet call /me API first

	return <>{children || <Outlet />}</>;
};

export default AuthMiddleware;
