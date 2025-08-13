import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { useGetProfileMeQuery } from '@/store/api/authApi';
import { pagePaths } from '@/configs/pagePaths';

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
    const navigate = useNavigate();
    const { data: profileResponse, isSuccess, isLoading } = useGetProfileMeQuery();

    useEffect(() => {
        if (!isLoading && isSuccess && profileResponse?.data) {
            const profile: any = profileResponse.data;
            if (profile?.aiTask && profile?.industry && profile?.jobCategory && profile?.jobRole) {
                navigate(pagePaths.dashboard.subscriber, { replace: true });
            }
        }
    }, [isSuccess, profileResponse, navigate, isLoading]);

    if (isLoading) return <p>Loading...</p>;

    return <>{children}</>;
};