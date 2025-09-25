import React, { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";
import { useGetMeQuery } from "@/store/api/authApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";

interface DashboardGuardProps {
	children: React.ReactNode;
}

export const DashboardGuard: React.FC<DashboardGuardProps> = ({ children }) => {
	const [searchParams] = useSearchParams();
	const user = useSelector((state: RootState) => state.auth.user);
	const token = useSelector((state: RootState) => state.auth.token);
	const [hasCheckedLocalStorage, setHasCheckedLocalStorage] = useState(false);

	// Check localStorage first before making any decisions (only run once)
	useEffect(() => {
		localStorage.getItem("bellagent_token");
		localStorage.getItem("bellagent_user");

		setHasCheckedLocalStorage(true);
	}, []); // Remove dependencies to prevent loop

	// Make sure we're making the same API call as UnifiedDashboardOutlet to get user data
	const { isLoading } = useGetMeQuery();

	// Wait for localStorage check before making any redirect decisions
	if (!hasCheckedLocalStorage) {
		return <SectionLazyLoader />;
	}

	// Check if we have stored auth data that UnifiedDashboardOutlet should load
	const storedToken = localStorage.getItem("bellagent_token");
	const storedUser = localStorage.getItem("bellagent_user");

	// If no stored auth and no current auth, redirect to login
	if (!user && !token && !storedToken && !storedUser && !isLoading) {
		return <Navigate to="/auth/login" replace />;
	}

	// If we have stored auth but no Redux auth yet, wait for UnifiedDashboardOutlet to load it
	// But only wait if API is still loading - if API finished and still no Redux auth, proceed with stored auth
	if ((storedToken || storedUser) && (!user || !token) && isLoading) {
		return <SectionLazyLoader />;
	}

	// If stored auth exists but API finished and Redux is still empty, use stored data
	if (storedToken && storedUser && (!user || !token) && !isLoading) {
		try {
			const parsedUser = JSON.parse(storedUser);
			// Apply the same logic using stored user data
			const pathname = window.location.pathname || "";
			const allowList = new Set<string>([
				"/dashboard/subscription-plans",
				"/dashboard/billing/success",
				"/dashboard/billing/cancel",
				"/complete-profile",
			]);
			const isAllowed = [...allowList].some((p) => pathname.startsWith(p));
			if (parsedUser?.role === "subscriber" && parsedUser?.hasProfile === false && !isAllowed) {
				const currentParams = searchParams.toString();
				const completeProfileUrl = currentParams ? `/complete-profile?${currentParams}` : "/complete-profile";
				return <Navigate to={completeProfileUrl} replace />;
			}

			return <>{children}</>;
		} catch {
			return <Navigate to="/auth/login" replace />;
		}
	}

	// If no user data and still loading API, show loader
	if (!user && isLoading) {
		return <SectionLazyLoader />;
	}

	// If API is loading AND user doesn't have complete data, show loader
	if (isLoading && user && user.role === "subscriber" && user.hasProfile === undefined) {
		return <SectionLazyLoader />;
	}

	if (user) {
		// BLOCK dashboard access for subscribers with incomplete profiles
		const pathname = window.location.pathname || "";
		const allowList = new Set<string>([
			"/dashboard/subscription-plans",
			"/dashboard/billing/success",
			"/dashboard/billing/cancel",
			"/complete-profile",
		]);
		const isAllowed = [...allowList].some((p) => pathname.startsWith(p));
		if (user.role === "subscriber" && user.hasProfile === false && !isAllowed) {
			const currentParams = searchParams.toString();
			const completeProfileUrl = currentParams ? `/complete-profile?${currentParams}` : "/complete-profile";
			return <Navigate to={completeProfileUrl} replace />;
		}
	}

	return <>{children}</>;
};
