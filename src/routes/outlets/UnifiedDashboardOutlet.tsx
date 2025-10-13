import { Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";

import { useGetMeQuery } from "@/store/api/authApi";
import { subscriptionApi } from "@/store/api/subscriptionApi";
import { setUser } from "@/store/slices/authSlice";
import type { RootState } from "@/store/store.ts";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import UnifiedDashboardLayout from "@/components/layouts/DashboardLayout/UnifiedDashboardLayout";

export const UnifiedDashboardOutlet = () => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const dispatch = useDispatch();
	const token = useSelector((state: RootState) => state.auth.token);
	const user = useSelector((state: RootState) => state.auth.user);
	// const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
	const [isReady, setIsReady] = useState(false);
	const redirectingRef = useRef(false);

	// Check localStorage for auth data on mount
	useEffect(() => {
		const storedToken = localStorage.getItem("bellagent_token");
		const storedUser = localStorage.getItem("bellagent_user");

		if (storedToken && storedUser && !token) {
			try {
				const parsedUser = JSON.parse(storedUser);
				dispatch(setUser({ user: parsedUser, token: storedToken }));
			} catch {
				localStorage.removeItem("bellagent_token");
				localStorage.removeItem("bellagent_user");
			}
		}
	}, [token, dispatch]);

	// Always fetch /me when we have a token - let RTK Query handle caching
	const { data: response, isLoading, error } = useGetMeQuery(undefined, { skip: false });

	useEffect(() => {
		if (!response?.success || !response?.data) return;
		const roleSlug = response.data?.roleWithPermission?.slug;
		if (roleSlug === "subscriber") {
			// fire-and-forget prefetch; subscriptionApi.onQueryStarted will merge into auth slice
			(dispatch as any)(
				subscriptionApi.endpoints.getCurrentSubscription.initiate(undefined, {
					forceRefetch: true,
					subscribe: false,
				})
			);
		}
	}, [response, dispatch]);

	useEffect(() => {
		if (redirectingRef.current) return;

		if (response && !isLoading) {
			const success = response.success;
			const apiUser = response.data;

			if (success && apiUser) {
				// ✅ set user and mark ready
				const currentToken = token || localStorage.getItem("bellagent_token") || "";
				dispatch(setUser({ user: apiUser, token: currentToken }));
				localStorage.setItem("bellagent_token", currentToken);
				localStorage.setItem("bellagent_user", JSON.stringify(apiUser));

				setIsReady(true);
				return;
			}

			if (!success) {
				redirectingRef.current = true;
				navigate("/auth/login", { replace: true });
				return;
			}
		}

		if (token && user && !response && error) {
			setIsReady(true);
			return;
		}

		if (error && !isLoading && !token && !user) {
			const status = (error as any)?.status;
			if (status === 401 || status === 403) {
				redirectingRef.current = true;
				navigate("/auth/login", { replace: true });
			}
		}
	}, [response, isLoading, error, navigate, dispatch, token, user, searchParams]);

	// Profile completion logic moved to DashboardGuard - this outlet only handles auth loading

	if (!isReady || isLoading || redirectingRef.current) {
		return <SectionLazyLoader />;
	}

	return (
		<UnifiedDashboardLayout>
			<Outlet />
		</UnifiedDashboardLayout>
	);
};
