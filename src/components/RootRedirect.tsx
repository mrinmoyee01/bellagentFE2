import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";

import type { RootState } from "@/store/store";
import { pagePaths } from "@/configs/pagePaths";

interface DecodedToken {
    exp: number;
}

const RootRedirect = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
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

    useEffect(() => {
        const planParam = searchParams.get('plan');
        const queryString = planParam ? `?plan=${planParam}` : '';

        if (isAuthenticated) {
            navigate(`${pagePaths.dashboard.root}${queryString}`, { replace: true });
        } else {
            navigate(`${pagePaths.auth.login}${queryString}`, { replace: true });
        }
    }, [isAuthenticated, searchParams, navigate]);

    return null;
};

export default RootRedirect;