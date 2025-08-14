import React from 'react';
import { Navigate } from 'react-router-dom';

import { useGetProfileMeQuery } from '@/store/api/authApi';

interface RequireProfileCompletionProps {
    children: React.ReactNode;
}

export const RequireProfileCompletion = ({ children }: RequireProfileCompletionProps) => {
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
        return <Navigate to="/complete-profile" replace />;
    }

    return <>{children}</>;
};