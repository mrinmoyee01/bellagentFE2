import { Navigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";

import type { RootState } from "@/store/store";
import { pagePaths } from "@/configs/pagePaths";
import { SmartRedirect } from "@/components/SmartRedirect";

interface DecodedToken {
	exp: number;
}

const RootRedirect = () => {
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

	if (isAuthenticated) {
		return <SmartRedirect />;
	}

	// Not authenticated: login এ পাঠাই (intent/query params preserve)
	const plan = searchParams.get("plan");
	const authUrl = plan ? `${pagePaths.auth.login}?plan=${encodeURIComponent(plan)}` : pagePaths.auth.login;
	return <Navigate to={authUrl} replace />;
};

export default RootRedirect;
