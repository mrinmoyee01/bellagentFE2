import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

import type { RootState } from '@/store/store';

interface ProfileCompletionGuardProps {
    children: React.ReactNode;
}

export const ProfileCompletionGuard = ({ children }: ProfileCompletionGuardProps) => {
    const location = useLocation();
    const user = useSelector((state: RootState) => state.auth.user);
    
    if (!user) {
        return <>{children}</>;
    }

    const needsProfileCompletion = user.isOnboarded === false || user.isQuestionnairesCompleted === false;
    const isOnCompleteProfilePage = location.pathname === '/complete-profile';

    if (needsProfileCompletion && !isOnCompleteProfilePage) {
        // Preserve search parameters when redirecting to complete profile
        const completeProfileUrl = location.search 
            ? `/complete-profile${location.search}`
            : '/complete-profile';
        return <Navigate to={completeProfileUrl} replace />;
    }

    if (!needsProfileCompletion && isOnCompleteProfilePage) {
        // Preserve search parameters when redirecting to dashboard
        const dashboardUrl = location.search 
            ? `/dashboard${location.search}`
            : '/dashboard';
        return <Navigate to={dashboardUrl} replace />;
    }

    return <>{children}</>;
};