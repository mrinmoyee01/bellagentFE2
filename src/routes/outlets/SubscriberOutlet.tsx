import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetMeQuery } from '@/store/api/authApi';
import { setUser } from '@/store/slices/authSlice';
import type { RootState } from "@/store/store.ts";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import SubscriberLayout from "@/components/layouts/DashboardLayout/SubscriberSideNavbar";

export const SubscriberOutlet = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const token = useSelector((state: RootState) => state.auth.token);
    const user = useSelector((state: RootState) => state.auth.user);
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
    const [hasCheckedAuth, setHasCheckedAuth] = useState(false);
    const redirectingRef = useRef(false);

    const {
        data: response,
        isLoading,
        error
    } = useGetMeQuery(undefined, {
        skip: !token || !token.trim(),
    });

    useEffect(() => {
        // Reset check state when token changes (new login)
        setHasCheckedAuth(false);
        redirectingRef.current = false;
    }, [token]);

    useEffect(() => {
        // Prevent multiple redirects
        if (redirectingRef.current) return;

        if (!token) {
            redirectingRef.current = true;
            navigate('/auth/login', { replace: true });
            return;
        }

        // If we already have user data in Redux, use it directly
        if (user && isAuthenticated && !hasCheckedAuth) {
            setHasCheckedAuth(true);
            
            // Check if admin user accidentally ended up here
            if (user.role === 'admin') {
                console.log('Admin user detected (from Redux), redirecting to admin dashboard');
                redirectingRef.current = true;
                navigate('/dashboard/admin', { replace: true });
                return;
            }
            console.log('Subscriber access granted for user (from Redux):', user?.email);
            return;
        }

        // Handle API response only if we don't have user data in Redux
        if (response && !hasCheckedAuth && !redirectingRef.current) {
            const success = response.success;
            const apiUser = response.data;
            const status = (response as any)?.meta?.error?.status;

            setHasCheckedAuth(true);

            // Handle profile not found - redirect to complete-profile
            if (!success && status === 'PROFILE_NOT_FOUND') {
                console.log('Subscriber: Profile not found, redirecting to complete profile');
                redirectingRef.current = true;
                navigate('/dashboard/complete-profile', { replace: true });
                return;
            }

            // Handle successful response
            if (success && apiUser) {
                // Update Redux state with fresh user data
                dispatch(setUser({ user: apiUser, token }));
                
                // Check if admin user accidentally ended up here
                if (apiUser.role === 'admin') {
                    console.log('Admin user detected (from API), redirecting to admin dashboard');
                    redirectingRef.current = true;
                    navigate('/dashboard/admin', { replace: true });
                    return;
                }
                console.log('Subscriber access granted for user (from API):', apiUser?.email);
            } else if (success === false) {
                // Other error cases
                console.log('API returned error, redirecting to login');
                redirectingRef.current = true;
                navigate('/auth/login', { replace: true });
                return;
            }
        }
    }, [response, navigate, token, hasCheckedAuth, user, isAuthenticated]);

    useEffect(() => {
        if (error && !hasCheckedAuth && !redirectingRef.current) {
            setHasCheckedAuth(true);
            const errorStatus = (error as any)?.status;
            if (errorStatus === 401 || errorStatus === 403) {
                redirectingRef.current = true;
                navigate('/auth/login', { replace: true });
            }
        }
    }, [error, navigate, hasCheckedAuth]);

    // Show loading while checking authentication
    if (isLoading || !hasCheckedAuth || redirectingRef.current) {
        return <SectionLazyLoader />;
    }

    return (
        <SubscriberLayout>
            <Outlet />
        </SubscriberLayout>
    );
};