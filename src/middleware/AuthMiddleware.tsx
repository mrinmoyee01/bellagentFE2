import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";

import type { RootState } from "@/store/store";
import { pagePaths } from "@/configs/pagePaths.ts";
import { performLogout } from "@/store/authHelpers";

interface AuthMiddlewareProps {
    requireAuth?: boolean;
    redirectPath?: string;
    children?: React.ReactElement;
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


    // Handle invalid/expired tokens - temporarily disabled to prevent loops
    // if (!isTokenValid && token) {
    //     performLogout(dispatch);
    //     return <Navigate to={pagePaths.auth.login} replace />;
    // }

    // Public route: redirect authenticated users
    if (!requireAuth && isAuthenticated) {
        return <Navigate to={redirectPath || pagePaths.dashboard.root} replace />;
    }

    // Protected route: Let dashboard outlet handle authentication
    // Don't redirect here, let UnifiedDashboardOutlet call /me API first


    return <>{children || <Outlet />}</>;
};

export default AuthMiddleware;