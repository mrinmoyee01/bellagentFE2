import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { type JSX, useMemo } from "react";
import { jwtDecode } from "jwt-decode";

import type { RootState } from "@/store/store";
import { pagePaths } from "@/configs/pagePaths.ts";
import { performLogout } from "@/store/authHelpers";
import { getRolePathCorrection } from "@/libs/utils";

interface AuthMiddlewareProps {
    requireAuth?: boolean;
    redirectPath?: string;
    children?: JSX.Element;
}

interface DecodedToken {
    exp: number;
}

const AuthMiddleware = ({
    requireAuth = false,
    redirectPath,
    children,
}: AuthMiddlewareProps) => {
    const dispatch = useDispatch();
    const location = useLocation();

    const user = useSelector((state: RootState) => state.auth.user);
    const token = useSelector((state: RootState) => state.auth.token);
    const isAuthenticatedFromSlice = useSelector((state: RootState) => state.auth.isAuthenticated);

    const isTokenValid = useMemo(() => {
        if (!token) return false;
        try {
            const decoded: DecodedToken = jwtDecode(token);
            return decoded.exp * 1000 > Date.now();
        } catch {
            return false;
        }
    }, [token]);

    const isAuthenticated = isAuthenticatedFromSlice && user && isTokenValid;

    // Handle invalid/expired tokens
    if (!isTokenValid && token) {
        performLogout(dispatch);
        return <Navigate to={pagePaths.auth.login} replace />;
    }

    // Public route: redirect authenticated users
    if (!requireAuth && isAuthenticated) {
        return <Navigate to={redirectPath || pagePaths.dashboard.root} replace />;
    }

    // Protected route: redirect unauthenticated users
    if (requireAuth && !isAuthenticated) {
        return <Navigate to={redirectPath || pagePaths.auth.login} replace />;
    }

    // Protected route with authenticated user: check role-based paths
    if (requireAuth && isAuthenticated && user) {
        const result = getRolePathCorrection(user.role, location.pathname);
        if (!result.isInPath && result.expectedPathByRole) {
            return <Navigate to={result.expectedPathByRole} replace />;
        }
    }

    return <>{children || <Outlet />}</>;
};

export default AuthMiddleware;