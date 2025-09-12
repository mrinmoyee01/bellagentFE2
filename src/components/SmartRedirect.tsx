import React from "react";
import { Navigate, useSearchParams } from "react-router-dom";

import { useGetMeQuery } from "@/store/api/authApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";

export const SmartRedirect: React.FC = () => {
	const [searchParams] = useSearchParams();

	// Use API call to get fresh user data instead of potentially stale Redux state
	const { data: response, isLoading, error } = useGetMeQuery();

	// Show loading while API call is in progress
	if (isLoading) {
		return <SectionLazyLoader />;
	}

	// Handle API error - redirect to login
	if (error || !response || !response.success) {
		return <Navigate to="/auth/login" replace />;
	}

	const user = response.data;

	// Wait for complete user data - if hasProfile is undefined, user data is still loading
	// CRITICAL: For subscribers, we must wait for hasProfile data to avoid dashboard -> complete-profile flickering
	if (user.role === "subscriber" && user.hasProfile === undefined) {
		return <SectionLazyLoader />;
	}

	// For subscribers with incomplete profile: ALWAYS go to complete-profile (NEVER dashboard)
	if (user.role === "subscriber" && user.hasProfile === false) {
		const currentParams = searchParams.toString();
		const completeProfileUrl = currentParams ? `/complete-profile?${currentParams}` : "/complete-profile";
		return <Navigate to={completeProfileUrl} replace />;
	}

	// For everyone else (admins, subscribers with complete profile): go to dashboard
	const currentParams = searchParams.toString();
	const dashboardUrl = currentParams ? `/dashboard?${currentParams}` : "/dashboard";
	return <Navigate to={dashboardUrl} replace />;
};
