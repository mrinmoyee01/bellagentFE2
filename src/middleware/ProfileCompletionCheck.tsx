import { useMemo, type ReactNode } from "react";
import { useSelector } from "react-redux";
import { useLocation, Navigate } from "react-router-dom";

import { useGetMeQuery } from "@/store/api/authApi";
import { USER_ROLES } from "@/helpers/constants";
import type { RootState } from "@/store/store";
import PageLoader from "@/components/PageLoader";

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
	// Always prefer fresh user data from API
	const { data: meData, isLoading: isMeLoading } = useGetMeQuery();
	const userFromStore = useSelector((state: RootState) => state.auth.user);
	const location = useLocation();

	if (isMeLoading) return <PageLoader />;

	// Prefer API user, fallback to store (defensive)
	const meUser: any = meData?.data ?? meData ?? null;
	const role = (meUser?.role ?? userFromStore?.role) as string | undefined;

	const isSubscriber = role === USER_ROLES.SUBSCRIBER;
	const isProfileComplete = meUser?.hasProfile === true || (meUser as any)?.isProfileComplete === true;

	// Allowlist for pages that must stay reachable even when profile is incomplete
	const allowPrefix = useMemo(
		() => [
			"/dashboard/subscription-plans",
			"/dashboard/billing/success",
			"/dashboard/billing/cancel",
			"/complete-profile",
		],
		[]
	);
	const isAllowedHere = allowPrefix.some((p) => location.pathname.startsWith(p));

	// Subscription requirement is enforced by SubscriptionCheck;
	if (isSubscriber && !isProfileComplete && !isAllowedHere) {
		return <Navigate to="/complete-profile" replace />;
	}

	return <>{children}</>;
};
