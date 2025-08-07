import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetMeQuery } from '@/store/api/authApi';
import { setUser } from '@/store/slices/authSlice';
import type { RootState } from "@/store/store.ts";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import UnifiedDashboardLayout from "@/components/layouts/DashboardLayout/UnifiedDashboardLayout";

export const UnifiedDashboardOutlet = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const token = useSelector((state: RootState) => state.auth.token);
    const user = useSelector((state: RootState) => state.auth.user);
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
    const [isReady, setIsReady] = useState(false);
    const redirectingRef = useRef(false);

    const {
        data: response,
        isLoading,
        error
    } = useGetMeQuery(undefined, {
        skip: !token || !token.trim(),
    });

    useEffect(() => {
        if (redirectingRef.current) return;

        if (!token) {
            redirectingRef.current = true;
            navigate('/auth/login', { replace: true });
            return;
        }

        if (user && isAuthenticated && !isLoading) {
            setIsReady(true);
            return;
        }

        if (response && !isLoading) {
            const success = response.success;
            const apiUser = response.data;
            const status = (response as any)?.meta?.error?.status;

            if (!success && status === 'PROFILE_NOT_FOUND') {
                redirectingRef.current = true;
                navigate('/dashboard/complete-profile', { replace: true });
                return;
            }

            if (success && apiUser) {
                dispatch(setUser({ user: apiUser, token }));
                setIsReady(true);
                return;
            }

            if (!success) {
                redirectingRef.current = true;
                navigate('/auth/login', { replace: true });
                return;
            }
        }

        if (error && !isLoading) {
            const errorStatus = (error as any)?.status;
            if (errorStatus === 401 || errorStatus === 403) {
                redirectingRef.current = true;
                navigate('/auth/login', { replace: true });
            }
        }
    }, [token, user, isAuthenticated, response, isLoading, error, navigate, dispatch]);

    if (!isReady || isLoading || redirectingRef.current) {
        return <SectionLazyLoader />;
    }

    return (
        <UnifiedDashboardLayout>
            <Outlet />
        </UnifiedDashboardLayout>
    );
};