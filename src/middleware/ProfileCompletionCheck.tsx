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

	// allow-list: let user stay on complete-profile route itself
	const onCompleteProfilePage = location.pathname.includes("/complete-profile");

	useEffect(() => {
		if (!isMeLoading && !isMeError && isProfileIncomplete && !onCompleteProfilePage) {
			const qs = searchParams.toString();
			const url = qs ? `/complete-profile?${qs}` : "/complete-profile";
			navigate(url, { replace: true });
		}
	}, [isMeLoading, isMeError, isProfileIncomplete, onCompleteProfilePage, searchParams, navigate]);

	if (isMeLoading) {
		return <PageLoader />;
	}

	return <>{children}</>;
};
