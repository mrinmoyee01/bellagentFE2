import { Outlet, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useGetMeQuery } from '@/store/api/authApi';
import type { RootState } from "@/store/store.ts";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";

export const SubscriberOutlet = () => {
    const navigate = useNavigate();
    const token = useSelector((state: RootState) => state.auth.token);

    const {
        data: response,
        isLoading,
    } = useGetMeQuery(undefined, {
        skip: !token, // don't call if no token
    });

    useEffect(() => {
        if (response) {
            const status = (response as any)?.meta?.error?.status;
            if (status === 'PROFILE_NOT_FOUND') {
                navigate('/dashboard/subscriber/complete-profile');
            }
        }
    }, [response, navigate]);

    if (isLoading) return <SectionLazyLoader/>;

    return <Outlet />;
};
