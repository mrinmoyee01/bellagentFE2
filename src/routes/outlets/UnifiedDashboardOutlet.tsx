import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import { useGetMeQuery, useGetProfileMeQuery } from '@/store/api/authApi';
import { setUser } from '@/store/slices/authSlice';
import type { RootState } from "@/store/store.ts";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import UnifiedDashboardLayout from "@/components/layouts/DashboardLayout/UnifiedDashboardLayout";

export const UnifiedDashboardOutlet = () => {
    const navigate = useNavigate();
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

    // Also check profile data to override user flags if profile is actually complete
    const {
        data: profileResponse,
        isLoading: profileLoading
    } = useGetProfileMeQuery(undefined, {
        skip: !isReady || !user,
    });



    useEffect(() => {
        if (redirectingRef.current) return;

        // Handle successful API response
        if (response && !isLoading) {
            const success = response.success;
            const apiUser = response.data;

            if (success && apiUser) {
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

    // Check if user needs to complete profile once everything is loaded
    useEffect(() => {
        console.log('UnifiedDashboardOutlet - Profile check:', {
            isReady,
            user,
            profileLoading,
            profileResponse,
            redirectingRef: redirectingRef.current,
            isOnboarded: user?.isOnboarded,
            isQuestionnairesCompleted: user?.isQuestionnairesCompleted,
            pathname: window.location.pathname
        });
        
        if (isReady && user && !redirectingRef.current) {
            // First check if profile data shows completion (overrides user flags)
            if (!profileLoading && profileResponse) {
                if (profileResponse.success === true && profileResponse.data) {
                    const profile: any = profileResponse.data;
                    const isProfileComplete = profile.aiTask && profile.industry && profile.jobCategory && profile.jobRole;
                    
                    if (isProfileComplete) {
                        console.log('UnifiedDashboardOutlet - Profile is complete, staying on dashboard');
                        return; // Don't redirect, profile is actually complete
                    }
                }
            }
            
            // Only redirect if user flags indicate completion needed AND profile isn't loaded yet or is incomplete
            const userNeedsCompletion = user.isOnboarded === false || user.isQuestionnairesCompleted === false;
            if (userNeedsCompletion && !profileLoading) {
                console.log('UnifiedDashboardOutlet - User flags indicate incomplete, redirecting to /complete-profile');
                redirectingRef.current = true;
                navigate('/complete-profile', { replace: true });
            } else if (!userNeedsCompletion) {
                console.log('UnifiedDashboardOutlet - User flags indicate complete, staying on dashboard');
            }
        }
    }, [isReady, user, profileResponse, profileLoading, navigate]);

    if (!isReady || isLoading || redirectingRef.current) {
        return <SectionLazyLoader />;
    }

    return (
        <UnifiedDashboardLayout>
            <Outlet />
        </UnifiedDashboardLayout>
    );
};