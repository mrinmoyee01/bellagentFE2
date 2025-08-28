import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { useGetProfileMeQuery } from '@/store/api/authApi';

interface RequireProfileCompletionProps {
    children: React.ReactNode;
}

export const RequireProfileCompletion = ({ children }: RequireProfileCompletionProps) => {
    const location = useLocation();
    const { data: profileResponse, isLoading } = useGetProfileMeQuery();
    
    if (isLoading) {
        return <div>Loading...</div>;
    }
    
    if (!profileResponse?.data) {
        return <>{children}</>;
    }

    const profile: any = profileResponse.data;
    // Check if profile fields are missing
    const needsProfileCompletion = !profile.aiTask || !profile.industry || !profile.jobCategory || !profile.jobRole;
    
    if (needsProfileCompletion) {
        // Preserve search parameters when redirecting to complete profile
        const completeProfileUrl = location.search 
            ? `/complete-profile${location.search}`
            : '/complete-profile';
        return <Navigate to={completeProfileUrl} replace />;
    }

    return <>{children}</>;
};