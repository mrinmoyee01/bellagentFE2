// SubscriberOutlet.tsx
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
    } = useGetMeQuery(undefined, {
        skip: !token,
    });

    useEffect(() => {
        if (!token) {
            navigate('/auth/login', { replace: true });
            return;
        }

        if (response && !hasCheckedAuth) {
            const success = (response as any)?.success;
            const user = (response as any)?.data?.user;
            const status = (response as any)?.meta?.error?.status;
            
            setHasCheckedAuth(true);

            // Handle profile not found FIRST - redirect to top-level route
            if (!success && status === 'PROFILE_NOT_FOUND') {
                console.log('Subscriber: Profile not found, redirecting to complete profile');
                navigate('/dashboard/complete-profile', { replace: true });
                return;
            }

            // If successful response with user data
            if (success && user) {
                // Check if admin user accidentally ended up here
                if ((user.isAdmin || user.role === 'admin') && !window.location.pathname.startsWith('/dashboard/admin')) {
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

    if (isLoading || !hasCheckedAuth) {
        return <SectionLazyLoader/>;
    }

    return (
        <DashboardLayout>
            <Outlet />
        </DashboardLayout>
    );
};