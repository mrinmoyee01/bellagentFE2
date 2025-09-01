import { type ReactNode } from 'react';
import { useSelector } from 'react-redux';

import type { RootState } from '@/store/store';
import { useGetProfileMeQuery } from '@/store/api/authApi';
import PageLoader from '@/components/PageLoader';

export const ProfileCompletionCheck = ({ children }: { children: ReactNode }) => {
    const user = useSelector((state: RootState) => state.auth.user);

    // Only call /user/profile/me if role === "subscriber" AND hasProfile === false
    const shouldFetchProfile = user?.role === 'subscriber' && user?.hasProfile === false;
    const { isLoading } = useGetProfileMeQuery(undefined, {
        skip: !shouldFetchProfile
    });

    // Redirect logic removed - SmartRedirect component handles all initial routing
    // This middleware now only handles API calls when needed
    console.log('ProfileCompletionCheck - Middleware loaded, letting SmartRedirect handle routing');

    if (isLoading) return <PageLoader />;

    return <>{children}</>;
};