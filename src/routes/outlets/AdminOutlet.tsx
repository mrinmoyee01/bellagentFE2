import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetMeQuery } from '@/store/api/authApi';
import { setUser } from '@/store/slices/authSlice';
import type { RootState } from "@/store/store.ts";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import AdminLayout from "@/components/layouts/DashboardLayout/AdminSideNavbar";

export const AdminOutlet = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const token = useSelector((state: RootState) => state.auth.token);
    const user = useSelector((state: RootState) => state.auth.user);
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
    const [hasCheckedAuth, setHasCheckedAuth] = useState(false);
    const redirectingRef = useRef(false);

    const userMemo = useMemo(() => user, [user?.email, user?.role]);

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
        if (userMemo && userMemo.email && isAuthenticated && !hasCheckedAuth) {
            setHasCheckedAuth(true);
            
            // Check admin permissions
            if (userMemo.role !== 'admin') {
                console.log('User is not admin (from Redux), redirecting to subscriber dashboard');
                redirectingRef.current = true;
                navigate('/dashboard/subscriber', { replace: true });
                return;
            }
            console.log('Admin access granted for user (from Redux):', userMemo.email);
            return;
        }

        // If no user data and not loading, need to wait for API response
        if (!userMemo && !isLoading && !hasCheckedAuth) {
            return; // Wait for API response
        }

        // Handle API response only if we don't have user data in Redux
        if (response && !hasCheckedAuth && !redirectingRef.current) {
            const success = response.success;
            const apiUser = response.data;
            const status = (response as any)?.meta?.error?.status;

            setHasCheckedAuth(true);

            // Handle profile not found - redirect to complete-profile
            if (!success && status === 'PROFILE_NOT_FOUND') {
                console.log('Admin: Profile not found, redirecting to complete profile');
                redirectingRef.current = true;
                navigate('/dashboard/complete-profile', { replace: true });
                return;
            }

            // Handle successful response
            if (success && apiUser) {
                // Update Redux state with fresh user data
                dispatch(setUser({ user: apiUser, token }));
                
                // Check admin permissions
                if (apiUser.role !== 'admin') {
                    console.log('User is not admin (from API), redirecting to subscriber dashboard');
                    redirectingRef.current = true;
                    navigate('/dashboard/subscriber', { replace: true });
                    return;
                }
                console.log('Admin access granted for user (from API):', apiUser?.email);
            } else if (success === false) {
                // Other error cases
                console.log('API returned error, redirecting to login');
                redirectingRef.current = true;
                navigate('/auth/login', { replace: true });
                return;
            }
        }
    }, [response, navigate, token, hasCheckedAuth, userMemo, isAuthenticated]);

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

    // Show loading while checking authentication or if user is incomplete
    if (isLoading || !hasCheckedAuth || redirectingRef.current || (userMemo && !userMemo.email)) {
        return <SectionLazyLoader />;
    }

    return (
        <AdminLayout>
            <Outlet />
        </AdminLayout>
    );
};
