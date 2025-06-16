import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { type JSX, useMemo } from "react";
import { jwtDecode } from "jwt-decode";
import { pagePaths } from "@/configs/pagePaths.ts";
import { logout } from "@/store/slices/authSlice.ts";
import { getRolePathCorrection } from "@/libs/utils";
import { useGetMeQuery } from "@/store/api/authApi";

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
    const { data: profile } = useGetMeQuery(undefined, { skip: !token });

    if (requireAuth && !token) {
        return <Navigate to={redirectPath || pagePaths.auth.login} replace />;
    }
    return <Navigate to="/complete-profile" replace />;
    // const profileComplete = Boolean(profile?.jobRole && profile?.industry && profile?.aiTask);
    // if (token && !profileComplete) {
    //     return <Navigate to="/complete-profile" replace />;
    // }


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

    // If not authenticated or invalid token
    if (!requireAuth && isAuthenticated) {
        return <Navigate to={redirectPath || pagePaths.auth.login} replace />;
    }

    if (requireAuth && !isAuthenticated) {
        return <Navigate to={redirectPath || pagePaths.auth.login} replace />;
    }

    // Protected route: redirect if authenticated
    if (requireAuth && isAuthenticated) {
        const result = getRolePathCorrection(user.role, location.pathname);
        if (!result.isInPath) {
            if (result.expectedPathByRole) {
                return <Navigate to={result.expectedPathByRole} replace />;
            } else {
                dispatch(logout());
            }
        }
    }

    return <>{children || <Outlet />}</>;
};

export default AuthMiddleware;
