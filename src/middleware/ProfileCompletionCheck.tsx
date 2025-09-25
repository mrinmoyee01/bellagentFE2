import { type ReactNode } from "react";
import { useSelector } from "react-redux";
import { useLocation, Navigate } from "react-router-dom";
import { USER_ROLES } from "@/helpers/constants";
import type { RootState } from "@/store/store";
import { useGetMeQuery } from "@/store/api/authApi";
import PageLoader from "@/components/PageLoader";

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
	// Call useGetMeQuery first to ensure fresh user data
	const { data: meData, isLoading: isMeLoading } = useGetMeQuery();
	const user = useSelector((state: RootState) => state.auth.user);
	const location = useLocation();

	// const user = meData?.data;
	// SubscriptionCheck runs before this; if subscriber had no sub, user wouldn't reach here (except allowlisted pages).

	const apiUser: any = (meData as any)?.data ?? (meData as any) ?? null;

	const isSubscriber = (apiUser?.role || user?.role) === USER_ROLES.SUBSCRIBER;
	const isProfileComplete = user?.hasProfile === true || (user as any)?.isProfileComplete === true;

	if (isMeLoading) return <PageLoader />;

	// Only enforce profile completion for subscribers, and only outside /complete-profile
	if (isSubscriber && !isProfileComplete) {
		if (!location.pathname.startsWith("/complete-profile")) {
			return <Navigate to="/complete-profile" replace />;
		}
	}

	// Loader states
	if (isMeLoading || (shouldCheckSub && isSubLoading)) return <PageLoader />;

	if (user?.role === USER_ROLES.SUBSCRIBER && !isProfileComplete) {
		// Only allow the complete-profile page itself until finished
		if (!location.pathname.startsWith("/complete-profile")) {
			return <Navigate to="/complete-profile" replace />;
		}
	}

	// Declarative redirect only (no useEffect + setState)
	if (!isMeLoading && !isMeError && isProfileIncomplete && !isAllowed) {
		const qs = searchParams.toString();
		const url = qs ? `/complete-profile?${qs}` : `/complete-profile`;
		return <Navigate to={url} replace />;
	}

	return <>{children}</>;
};
