import { Navigate, useSearchParams } from "react-router-dom";
import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";

import { pagePaths } from "@/configs/pagePaths";
import { SmartRedirect } from "@/components/SmartRedirect";

interface DecodedToken {
	exp: number;
}

const RootRedirect = () => {
	const [searchParams] = useSearchParams();
	// Use localStorage fallback so a hard refresh or direct URL never misroutes
	const rawToken = useMemo(() => localStorage.getItem("bellagent_token") || "", []);
	const token = useMemo(() => {
		if (!rawToken) return "";
		return rawToken.startsWith("Bearer ") ? rawToken.slice(7) : rawToken;
	}, [rawToken]);

	const isTokenValid = useMemo(() => {
		if (!token) return false;
		const isLikelyJwt = token.split(".").length === 3;
		if (!isLikelyJwt) return true; // treat non-JWT tokens as opaque but valid
		try {
			const decoded: DecodedToken = jwtDecode(token);
			return decoded?.exp ? decoded.exp * 1000 > Date.now() : true;
		} catch {
			return true; // fail-open on decode to avoid flicker loops
		}
	}, [token]);

	if (isTokenValid) {
		return <SmartRedirect />;
	}

	// Not authenticated: send to login (intent/query params preserve)
	const plan = searchParams.get("plan");
	const authUrl = plan ? `${pagePaths.auth.login}?plan=${encodeURIComponent(plan)}` : pagePaths.auth.login;
	return <Navigate to={authUrl} replace />;
};

export default RootRedirect;
