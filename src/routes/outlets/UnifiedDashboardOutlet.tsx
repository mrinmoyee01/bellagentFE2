import { Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import { useGetMeQuery } from '@/store/api/authApi';
import { setUser } from '@/store/slices/authSlice';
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
        const storedToken = localStorage.getItem('bellagent_token');
        const storedUser = localStorage.getItem('bellagent_user');

        if (storedToken && storedUser && !token) {
            try {
                const parsedUser = JSON.parse(storedUser);
                dispatch(setUser({ user: parsedUser, token: storedToken }));
            } catch {
                localStorage.removeItem('bellagent_token');
                localStorage.removeItem('bellagent_user');
            }
        }
    }, [token, dispatch]);



    // Always fetch /me when we have a token - let RTK Query handle caching
    const {
        data: response,
        isLoading,
        error
    } = useGetMeQuery(undefined, {
        skip: false, // Always try to fetch, let the baseQuery handle auth
    });

    // No longer need to fetch profile data separately since we use hasProfile from /auth/me



    useEffect(() => {
        if (redirectingRef.current) return;

        // Handle successful API response
        if (response && !isLoading) {
            const success = response.success;
            const apiUser = response.data;

            if (success && apiUser) {
                // CRITICAL: Check if subscriber needs profile completion BEFORE setting as ready
                if (apiUser.role === 'subscriber' && apiUser.hasProfile === false) {
                    console.log('UnifiedDashboardOutlet - Subscriber needs profile completion, redirecting...');
                    redirectingRef.current = true;
                    const currentParams = searchParams.toString();
                    const completeProfileUrl = currentParams 
                        ? `/complete-profile?${currentParams}`
                        : '/complete-profile';
                    navigate(completeProfileUrl, { replace: true });
                    return;
                }

                // Get token from Redux or localStorage
                const currentToken = token || localStorage.getItem('bellagent_token') || '';
                dispatch(setUser({ user: apiUser, token: currentToken }));

                // Save to localStorage
                localStorage.setItem('bellagent_token', currentToken);
                localStorage.setItem('bellagent_user', JSON.stringify(apiUser));

                setIsReady(true);
                return;
            }

            if (!success) {
                redirectingRef.current = true;
                navigate('/auth/login', { replace: true });
                return;
            }
        }

        // If we have a persisted user and token, stay logged in even if /me fails
        if (token && user && !response && error) {
            setIsReady(true); // Use existing user data
            return;
        }

        // Only logout on auth errors if no persisted token/user
        if (error && !isLoading && !token && !user) {
            const errorStatus = (error as any)?.status;
            if (errorStatus === 401 || errorStatus === 403) {
                redirectingRef.current = true;
                navigate('/auth/login', { replace: true });
            }
        }
    }, [response, isLoading, error, navigate, dispatch, token, user]);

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