import React from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

import type { RootState } from '@/store/store';
import { useGetMeQuery } from '@/store/api/authApi';
import SectionLazyLoader from '@/components/SectionLazyLoader';

export const SmartRedirect: React.FC = () => {
    console.log('🚀 SmartRedirect component LOADED - This should show up!');
    
    const [searchParams] = useSearchParams();
    const token = useSelector((state: RootState) => state.auth.token);
    
    // Use API call to get fresh user data instead of potentially stale Redux state
    const { data: response, isLoading, error } = useGetMeQuery();

    console.log('SmartRedirect - Auth state:', {
        hasToken: !!token,
        isLoading,
        hasResponse: !!response,
        apiSuccess: response?.success,
        role: response?.data?.role,
        hasProfile: response?.data?.hasProfile,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
    });

    // Show loading while API call is in progress
    if (isLoading) {
        console.log('SmartRedirect - API loading, showing loader');
        return <SectionLazyLoader />;
    }

    // Handle API error - redirect to login
    if (error || !response || !response.success) {
        console.log('SmartRedirect - API error or no response, redirecting to login');
        return <Navigate to="/auth/login" replace />;
    }

    const user = response.data;

    // Wait for complete user data - if hasProfile is undefined, user data is still loading
    // CRITICAL: For subscribers, we must wait for hasProfile data to avoid dashboard -> complete-profile flickering
    if (user.role === 'subscriber' && user.hasProfile === undefined) {
        console.log('SmartRedirect - SUBSCRIBER data still loading, hasProfile is undefined. MUST WAIT to avoid flickering!');
        return <SectionLazyLoader />;
    }

    console.log('SmartRedirect - Profile check:', {
        role: user.role,
        hasProfile: user.hasProfile,
        needsProfileCompletion: user.role === 'subscriber' && user.hasProfile === false
    });

    // For subscribers with incomplete profile: ALWAYS go to complete-profile (NEVER dashboard)
    if (user.role === 'subscriber' && user.hasProfile === false) {
        const currentParams = searchParams.toString();
        const completeProfileUrl = currentParams 
            ? `/complete-profile?${currentParams}`
            : '/complete-profile';
        console.log('SmartRedirect - Subscriber needs profile completion, redirecting to:', completeProfileUrl);
        return <Navigate to={completeProfileUrl} replace />;
    }
    
    // For everyone else (admins, subscribers with complete profile): go to dashboard
    const currentParams = searchParams.toString();
    const dashboardUrl = currentParams 
        ? `/dashboard?${currentParams}`
        : '/dashboard';
    console.log('SmartRedirect - Redirecting to dashboard:', dashboardUrl);
    return <Navigate to={dashboardUrl} replace />;
};