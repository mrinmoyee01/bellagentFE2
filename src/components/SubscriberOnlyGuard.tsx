import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import type { RootState } from '@/store/store';
import { pagePaths } from '@/configs/pagePaths';

interface SubscriberOnlyGuardProps {
    children: React.ReactNode;
}

export const SubscriberOnlyGuard = ({ children }: SubscriberOnlyGuardProps) => {
    const user = useSelector((state: RootState) => state.auth.user);
    
    // If no user or not a subscriber, redirect to main dashboard
    if (!user || user.role !== 'subscriber') {
        return <Navigate to={pagePaths.dashboard.root} replace />;
    }

    return <>{children}</>;
};