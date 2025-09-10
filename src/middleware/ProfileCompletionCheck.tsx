import { type ReactNode } from "react";
import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";
import { useGetProfileMeQuery, useGetMeQuery } from "@/store/api/authApi";
import PageLoader from "@/components/PageLoader";

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
	// Call useGetMeQuery first to ensure fresh user data
	const { data: meData, isLoading: isMeLoading, isError: isMeError } = useGetMeQuery();
	const user = useSelector((state: RootState) => state.auth.user);

	// Only call /user/profile/me if useGetMeQuery succeeds AND role === "subscriber" AND hasProfile === false
	const shouldFetchProfile =
		!isMeLoading && !isMeError && meData && user?.role === "subscriber" && user?.hasProfile === false;
	const { isLoading } = useGetProfileMeQuery(undefined, {
		skip: !shouldFetchProfile,
	});

	// Redirect logic removed - SmartRedirect component handles all initial routing
	// This middleware now only handles API calls when needed
	if (isMeLoading || isLoading) return <PageLoader />;

	return <>{children}</>;
};
