import React, { useMemo } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { jwtDecode } from "jwt-decode";

import type { RootState } from "@/store/store";
import { pagePaths } from "@/configs/pagePaths.ts";
import { useGetMeQuery } from "@/store/api/authApi";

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
	useGetMeQuery();
	const location = useLocation();
	const user = useSelector((state: RootState) => state.auth.user);
	const sliceToken = useSelector((state: RootState) => state.auth.token);
	const isAuthenticatedFromSlice = useSelector((state: RootState) => state.auth.isAuthenticated);

	// LocalStorage fallback eliminates flicker on hard refresh/direct URL
	const effectiveToken = sliceToken || localStorage.getItem("bellagent_token") || "";
	const isTokenValid = useMemo(() => isTokenActive(effectiveToken), [effectiveToken]);
	const hasReduxAuth = Boolean(isAuthenticatedFromSlice && user && sliceToken);

	/**
	 * BLOCK AUTH PAGES WHEN LOGGED IN:
	 * - If route is public (requireAuth === false) AND we have a valid token (even if Redux hasn't hydrated user yet),
	 *   immediately redirect to dashboard (or provided redirectPath). This prevents ever seeing /auth/* when logged in.
	 */
	const shouldRedirectAuthenticatedUser = !requireAuth && isTokenValid && hasReduxAuth;

	if (shouldRedirectAuthenticatedUser) {
		const searchParams = new URLSearchParams(location.search);
		const queryString = searchParams.toString();
		const targetPath = redirectPath || pagePaths.dashboard.root;
		const redirectTo = queryString ? `${targetPath}?${queryString}` : targetPath;
		return <Navigate to={redirectTo} replace />;
	}

	// For protected routes (requireAuth === true), leave enforcement to downstream guards/outlets
	return <>{children || <Outlet />}</>;
};

export default AuthMiddleware;
