import { Navigate, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { type JSX, useMemo } from "react";
import { jwtDecode } from "jwt-decode";
import { pagePaths } from "@/configs/pagePaths.ts";
import { logout } from "@/store/slices/authSlice.ts";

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

    const token = useSelector((state: RootState) => state.auth.token);
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

    const isTokenValid = useMemo(() => {
        if (!token) return false;
        try {
            const decoded: DecodedToken = jwtDecode(token);
            return decoded.exp * 1000 > Date.now();
        } catch {
            return false;
        }
    }, [token]);

    // Simulate token invalid condition
    if (requireAuth && (!isAuthenticated || !isTokenValid)) {
        dispatch(logout());
        return <Navigate to={redirectPath || pagePaths.auth.login} replace />;
    }

    // Public-only route: redirect if already authenticated
    if (!requireAuth && isAuthenticated && isTokenValid) {
        return <Navigate to={redirectPath || pagePaths.dashboard.root} replace />;
    }

    return <>{children || <Outlet />}</>;
};

export default AuthMiddleware;
