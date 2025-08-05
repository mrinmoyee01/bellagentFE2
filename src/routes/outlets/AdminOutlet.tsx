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
    const [shouldSkipQuery, setShouldSkipQuery] = useState(true);

    // Only enable the query after a brief delay to ensure token is properly loaded
    useEffect(() => {
        if (token && token.trim()) {
            const timer = setTimeout(() => {
                setShouldSkipQuery(false);
            }, 100); // Small delay to ensure token is properly set
            return () => clearTimeout(timer);
        } else {
            setShouldSkipQuery(true);
        }
    }, [token]);

    const {
        data: response,
        isLoading,
        error
    } = useGetMeQuery(undefined, {
        skip: shouldSkipQuery,
    });

    // Debug logging
    console.log('AdminOutlet Debug:', {
        token: token ? `${token.substring(0, 20)}...` : null,
        tokenDecoded: token ? (() => {
            try {
                const decoded = JSON.parse(atob(token.split('.')[1]));
                return { role: decoded.role, exp: new Date(decoded.exp * 1000), sub: decoded.sub };
            } catch (e) {
                return 'Invalid token';
            }
        })() : null,
        response,
        isLoading,
        error,
        hasCheckedAuth,
        shouldSkipQuery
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
                console.log('Admin: Profile not found, redirecting to complete profile');
                navigate('/dashboard/complete-profile', { replace: true });
                return;
            }

            // Handle successful response
            if (success && user) {
                // Check admin permissions
                if (user.role !== 'admin') {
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
