import { type ReactNode, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useSearchParams, Navigate } from "react-router-dom";

import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { USER_ROLES } from "@/helpers/constants";

import type { RootState } from "@/store/store";
import { useGetMeQuery } from "@/store/api/authApi";
import PageLoader from "@/components/PageLoader";

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
	// Call useGetMeQuery first to ensure fresh user data
	const { data: meData, isLoading: isMeLoading, isError: isMeError } = useGetMeQuery();
	const user = useSelector((state: RootState) => state.auth.user);
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();

	// const user = meData?.data;

	const shouldCheckSub = !!user && user.role === USER_ROLES.SUBSCRIBER && !isMeLoading && !isMeError;
	const { data: subData, isLoading: isSubLoading } = useGetCurrentSubscriptionQuery(undefined, {
		skip: !shouldCheckSub,
	});
	const hasActive = Boolean(subData?.subscription?.id);

	// If subscriber has NO active subscription, never allow anything except plans/billing
	if (user?.role === USER_ROLES.SUBSCRIBER && !hasActive) {
		const allowList = new Set<string>([
			"/dashboard/subscription-plans",
			"/dashboard/billing/success",
			"/dashboard/billing/cancel",
		]);
		const path = location.pathname;
		const isAllowed = [...allowList].some((p) => path.startsWith(p));
		if (!isAllowed) {
			return <Navigate to="/dashboard/subscription-plans" replace />;
		}
		return <>{children}</>;
	}

	// At this point subscriber has an active subscription => enforce profile completion
	const isProfileComplete = user?.hasProfile === true || (user as any)?.isProfileComplete === true;

	// be resilient about API envelope shape
	const apiUser: any = useMemo(() => {
		// some places return { success, data }, others may return user directly
		const raw = (meData as any) ?? null;
		return raw?.data ?? raw ?? null;
	}, [meData]);

	const profile = apiUser?.profile ?? null;
	const isSubscriber = (apiUser?.role || user?.role) === "subscriber";

	const isProfileIncomplete =
		isSubscriber &&
		(!profile || !profile.aiTaskId || !profile.industryId || !profile.jobCategoryId || !profile.jobRoleId);

	if (isMeLoading) return <PageLoader />;

	const pathname = location.pathname;
	const onCompleteProfilePage = pathname.startsWith("/complete-profile");
	// Allow subscription flow pages even if profile is incomplete
	const allowList = new Set<string>([
		"/dashboard/subscription-plans",
		"/dashboard/billing/success",
		"/dashboard/billing/cancel",
		"/complete-profile",
	]);
	const isAllowed = [...allowList].some((p) => location.pathname.startsWith(p));

	useEffect(() => {
		if (!isMeLoading && !isMeError && isProfileIncomplete && !isAllowed) {
			const qs = searchParams.toString();
			const url = qs ? `/complete-profile?${qs}` : "/complete-profile";
			navigate(url, { replace: true });
		}
	}, [isMeLoading, isMeError, isProfileIncomplete, isAllowed, searchParams, navigate]);

	// Loader states
	if (isMeLoading || (shouldCheckSub && isSubLoading)) return <PageLoader />;

	if (user?.role === USER_ROLES.SUBSCRIBER && !isProfileComplete) {
		// Only allow the complete-profile page itself until finished
		if (!location.pathname.startsWith("/complete-profile")) {
			return <Navigate to="/complete-profile" replace />;
		}
	}

	if (isProfileIncomplete && !isAllowed) {
		return <Navigate to="/complete-profile" replace />;
	}

	return <>{children}</>;
};
