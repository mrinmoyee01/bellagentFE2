import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { useGetProfileMeQuery } from '@/store/api/authApi';
import { pagePaths } from '@/configs/pagePaths';

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
    const navigate = useNavigate();
    const { data: profileResponse, isLoading} = useGetProfileMeQuery();

    useEffect(() => {
        if (!isLoading && profileResponse) {
            // If profile API returned success: false (profile not found), stay on complete-profile page
            if (profileResponse.success === false) {
                const response = profileResponse as any;
                const errorStatus = response.meta?.error?.status;
                if (errorStatus === 'PROFILE_NOT_FOUND' || 
                    response.message === 'User profile not found') {
                    // Don't redirect, let user complete profile
                    return;
                }
            }
            
            // If profile exists and is complete, redirect to dashboard
            if (profileResponse.success === true && profileResponse.data) {
                const profile: any = profileResponse.data;
                const hasCompletedProfile = profile?.aiTask && profile?.industry && profile?.jobCategory && profile?.jobRole;
                
                if (hasCompletedProfile) {
                    navigate(pagePaths.dashboard.subscriber, { replace: true });
                }
            }
        }
    }, [profileResponse, navigate, isLoading]);

    if (isLoading) return <p>Loading...</p>;

    return <>{children}</>;
};