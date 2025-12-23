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

const mergeQueryToTarget = (targetPath: string, search: string) => {
	const qs = new URLSearchParams(search).toString(); // no leading '?'
	if (!qs) return targetPath;
	const sep = targetPath.includes("?") ? "&" : "?";
	return `${targetPath}${sep}${qs}`;
};

const AuthMiddleware = ({ requireAuth = false, redirectPath, children }: AuthMiddlewareProps) => {
	const location = useLocation();
	const user = useSelector((state: RootState) => state.auth.user);
	const sliceToken = useSelector((state: RootState) => state.auth.token);
	const effectiveToken =
		sliceToken || (typeof window !== "undefined" ? localStorage.getItem("bellagent_token") : null);
	useGetMeQuery(undefined, { skip: !effectiveToken });

	const isTokenValid = useMemo(() => isTokenActive(effectiveToken), [effectiveToken]);
	const hasReduxAuth = Boolean(user && effectiveToken);

	// If the app wants to allow smoother UX on hard refreshes:
	// "hasOnlyLocalToken" = we don't have Redux auth yet, but there's a valid token in localStorage.
	// This permits rendering protected UI until /me finishes; change behavior if you prefer strict blocking.
	const hasOnlyLocalToken = !hasReduxAuth && isTokenValid && !!localStorage.getItem("bellagent_token");

	// ---------- Public/Auth route: logged-in ⇒ redirect (preserve/merge query safely) ----------
	if (!requireAuth && (hasReduxAuth || hasOnlyLocalToken) && isTokenValid) {
		const searchParams = new URLSearchParams(location.search);
		const nextParam = searchParams.get("next");
		if (nextParam) {
			return <Navigate to={nextParam} replace />;
		}

		const target = redirectPath || pagePaths.dashboard.root;
		const redirectTo = mergeQueryToTarget(target, location.search);
		return <Navigate to={redirectTo} replace />;
	}

	// ---------- Protected route: no auth in Redux ⇒ block (allow hydration if only local token) ----------
	if (requireAuth && !hasReduxAuth && !hasOnlyLocalToken) {
		const fullCurrent = location.pathname + location.search + location.hash;
		const loginTarget = redirectPath || pagePaths.auth.login;
		const sep = loginTarget.includes("?") ? "&" : "?";
		return <Navigate to={`${loginTarget}${sep}next=${encodeURIComponent(fullCurrent)}`} replace />;
	}

	/**
	 * BLOCK AUTH PAGES WHEN LOGGED IN:
	 * - If route is public (requireAuth === false) AND we have a valid token (even if Redux hasn't hydrated user yet),
	 *   immediately redirect to dashboard (or provided redirectPath). This prevents ever seeing /auth/* when logged in.
	 */
	/* const shouldRedirectAuthenticatedUser = !requireAuth && isTokenValid && hasReduxAuth;

	if (shouldRedirectAuthenticatedUser) {
		const searchParams = new URLSearchParams(location.search);
		const queryString = searchParams.toString();
		const targetPath = redirectPath || pagePaths.dashboard.root;
		const redirectTo = queryString ? `${targetPath}?${queryString}` : targetPath;
		return <Navigate to={redirectTo} replace />;
	} */

	// For protected routes (requireAuth === true), leave enforcement to downstream guards/outlets
	return <>{children || <Outlet />}</>;
};

export default AuthMiddleware;
