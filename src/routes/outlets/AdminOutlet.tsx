import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useGetMeQuery } from '@/store/api/authApi';
import type { RootState } from "@/store/store.ts";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import AdminLayout from "@/components/layouts/DashboardLayout/AdminSideNavbar";

export const AdminOutlet = () => {
    const navigate = useNavigate();
    const token = useSelector((state: RootState) => state.auth.token);
    const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

    const {
        data: response,
        isLoading,
        error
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
            
            // Handle profile not found - redirect to complete-profile
            if (!success && status === 'PROFILE_NOT_FOUND') {
                console.log('Admin: Profile not found, redirecting to complete profile');
                navigate('/dashboard/complete-profile', { replace: true });
                return;
            }

            // Handle successful response
            if (success && user) {
                // Check admin permissions
                if (!user.isAdmin && user.role !== 'admin') {
                    console.log('User is not admin, redirecting to subscriber dashboard');
                    navigate('/dashboard/subscriber', { replace: true });
                    return;
                }
                console.log('Admin access granted for user:', user?.email);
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
        <AdminLayout>
            <Outlet />
        </AdminLayout>
    );
};
