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
        return <Navigate to="/complete-profile" replace />;
    }

    if (!needsProfileCompletion && isOnCompleteProfilePage) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};