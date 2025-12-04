import React, { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";
import SectionLazyLoader from "@/components/SectionLazyLoader";
import { rememberReturnTo } from "@/utils/returnToStorage";

const deriveProfileComplete = (user?: RootState["auth"]["user"] | any) => {
	if (!user) return false;
	if (typeof user.profileCompleted === "boolean") return user.profileCompleted;
	if (typeof user.isQuestionnairesCompleted === "boolean") return user.isQuestionnairesCompleted;
	const p = user.profile;
	return Boolean(p?.aiTaskId && p?.industryId && p?.jobCategoryId && p?.jobRoleId);
};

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

	// Wait for localStorage check before making any redirect decisions
	if (!hasCheckedLocalStorage) {
		return <SectionLazyLoader />;
	}

	// Check if we have stored auth data that UnifiedDashboardOutlet should load
	const storedToken = localStorage.getItem("bellagent_token");
	const storedUser = localStorage.getItem("bellagent_user");

	// If no stored auth and no current auth, redirect to login
	if (!user && !token && !storedToken && !storedUser) {
		return <Navigate to="/auth/login" replace />;
	}

	// If we have stored auth but no Redux auth yet, wait for UnifiedDashboardOutlet to load it
	// But only wait if API is still loading - if API finished and still no Redux auth, proceed with stored auth
	if ((storedToken || storedUser) && (!user || !token)) {
		return <SectionLazyLoader />;
	}

	// If stored auth exists but API finished and Redux is still empty, use stored data
	if (storedToken && storedUser && (!user || !token)) {
		try {
			const parsedUser = JSON.parse(storedUser);
			// Apply the same logic using stored user data
			const pathname = window.location.pathname || "";
			const fullPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
			const allowList = new Set<string>(["/billing", "/complete-profile", "/onboarding-plans"]);
			const isAllowed = [...allowList].some((p) => pathname.startsWith(p));
			const profileComplete = deriveProfileComplete(parsedUser);
			if (parsedUser?.role === "subscriber" && !profileComplete && !isAllowed) {
				const currentParams = searchParams.toString();
				const completeProfileUrl = currentParams ? `/complete-profile?${currentParams}` : "/complete-profile";
				rememberReturnTo(fullPath);
				return <Navigate to={completeProfileUrl} replace />;
			}

			return <>{children}</>;
		} catch {
			return <Navigate to="/auth/login" replace />;
		}
	}

	// If no user data and still loading API, show loader
	if (!user) {
		return <SectionLazyLoader />;
	}

	// If API is loading AND user doesn't have complete data, show loader
	if (user && user.roleWithPermission?.slug === "subscriber" && user.isQuestionnairesCompleted === undefined) {
		return <SectionLazyLoader />;
	}

	if (user) {
		// BLOCK dashboard access for subscribers with incomplete profiles
		const pathname = window.location.pathname || "";
		const fullPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
		const allowList = new Set<string>([
			"/billing/success",
			"/billing/cancel",
			"/complete-profile",
			"/onboarding-plans",
		]);
		const isAllowed = [...allowList].some((p) => pathname.startsWith(p));
		const profileComplete = deriveProfileComplete(user);

		if (user.roleWithPermission?.slug === "subscriber" && !profileComplete && !isAllowed) {
			const currentParams = searchParams.toString();
			const completeProfileUrl = currentParams ? `/complete-profile?${currentParams}` : "/complete-profile";
			rememberReturnTo(fullPath);
			return <Navigate to={completeProfileUrl} replace />;
		}
	}

	return <>{children}</>;
};
