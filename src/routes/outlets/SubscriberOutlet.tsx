import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useGetMeQuery } from '@/store/api/authApi';
import type { RootState } from "@/store/store.ts";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";

export const SubscriberOutlet = () => {
    const navigate = useNavigate();
    const token = useSelector((state: RootState) => state.auth.token);
    const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

    const {
        data: response,
        isLoading,
        error
    } = useGetMeQuery(undefined, {
        skip: !token || !token.trim(),
    });

    // Debug logging
    console.log('SubscriberOutlet Debug:', {
        token: token ? `${token.substring(0, 20)}...` : null,
        response,
        isLoading,
        error,
        hasCheckedAuth
    });

    useEffect(() => {
        if (!token) {
            navigate('/auth/login', { replace: true });
            return;
        }

        if (response && !hasCheckedAuth) {
            const success = response.success;
            const user = response.data;
            const status = (response as any)?.meta?.error?.status;

            setHasCheckedAuth(true);

            // Handle profile not found - redirect to complete-profile
            if (!success && status === 'PROFILE_NOT_FOUND') {
                console.log('Subscriber: Profile not found, redirecting to complete profile');
                navigate('/dashboard/complete-profile', { replace: true });
                return;
            }

            // Handle successful response
            if (success && user) {
                // Check if admin user accidentally ended up here
                if ((user.role === 'admin')) {
                    console.log('Admin user detected, redirecting to admin dashboard');
                    navigate('/dashboard/admin', { replace: true });
                    return;
                }
                console.log('Subscriber access granted for user:', user?.email);
            } else if (success === false) {
                // Other error cases
                console.log('API returned error, redirecting to login');
                navigate('/auth/login', { replace: true });
                return;
            }
        }
    }, [response, navigate, token, hasCheckedAuth]);

    useEffect(() => {
        if (error && !hasCheckedAuth) {
            setHasCheckedAuth(true);
            const errorStatus = (error as any)?.status;
            if (errorStatus === 401 || errorStatus === 403) {
                navigate('/auth/login', { replace: true });
            }
        }
    }, [error, navigate, hasCheckedAuth]);

    // Show loading while checking authentication
    if (isLoading || !hasCheckedAuth) {
        return <SectionLazyLoader />;
    }

    return (
        <DashboardLayout>
            <Outlet />
        </DashboardLayout>
    );
};