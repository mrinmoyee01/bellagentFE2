import React from 'react';
import { useSelector } from 'react-redux';

import type { RootState } from '@/store/store';

interface RequireProfileCompletionProps {
    children: React.ReactNode;
}

export const RequireProfileCompletion = ({ children }: RequireProfileCompletionProps) => {
    const user = useSelector((state: RootState) => state.auth.user);
    
    if (!user) {
        return <>{children}</>;
    }

    // Profile completion redirect logic removed - handled by middleware instead
    // Just render children without any redirection

    return <>{children}</>;
};