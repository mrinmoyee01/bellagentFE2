import { type ReactNode, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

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

	const pathname = location.pathname;
	const onCompleteProfilePage = pathname.startsWith("/complete-profile");
	// Allow subscription flow pages even if profile is incomplete
	const allowList = new Set<string>([
		"/dashboard/subscription-plans",
		"/dashboard/billing/success",
		"/dashboard/billing/cancel",
		"/complete-profile",
	]);
	const isAllowed = [...allowList].some((p) => pathname.startsWith(p));

	useEffect(() => {
		if (!isMeLoading && !isMeError && isProfileIncomplete && !isAllowed) {
			const qs = searchParams.toString();
			const url = qs ? `/complete-profile?${qs}` : "/complete-profile";
			navigate(url, { replace: true });
		}
	}, [isMeLoading, isMeError, isProfileIncomplete, isAllowed, searchParams, navigate]);

	if (isMeLoading) {
		return <PageLoader />;
	}

	return <>{children}</>;
};
