import React, { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

import type { RootState } from '@/store/store';
import { useGetMeQuery } from '@/store/api/authApi';
import SectionLazyLoader from '@/components/SectionLazyLoader';

interface DashboardGuardProps {
    children: React.ReactNode;
}

export const DashboardGuard: React.FC<DashboardGuardProps> = ({ children }) => {
    const [searchParams] = useSearchParams();
    const user = useSelector((state: RootState) => state.auth.user);
    const token = useSelector((state: RootState) => state.auth.token);
    const [hasCheckedLocalStorage, setHasCheckedLocalStorage] = useState(false);
    
    // Check localStorage first before making any decisions (only run once)
    useEffect(() => {
        const storedToken = localStorage.getItem('bellagent_token');
        const storedUser = localStorage.getItem('bellagent_user');
        
        console.log('DashboardGuard - localStorage check:', {
            hasStoredToken: !!storedToken,
            hasStoredUser: !!storedUser,
            hasReduxToken: !!token,
            hasReduxUser: !!user
        });
        
        setHasCheckedLocalStorage(true);
    }, []); // Remove dependencies to prevent loop
    
    // Make sure we're making the same API call as UnifiedDashboardOutlet to get user data
    const { data: response, isLoading } = useGetMeQuery();

    console.log('🛡️ DashboardGuard - Detailed state:', {
        hasUser: !!user,
        hasToken: !!token,
        role: user?.role,
        hasProfile: user?.hasProfile,
        isLoading,
        hasApiResponse: !!response,
        apiSuccess: response?.success,
        timestamp: new Date().toISOString()
    });

    // Wait for localStorage check before making any redirect decisions
    if (!hasCheckedLocalStorage) {
        console.log('DashboardGuard - Still checking localStorage, showing loader');
        return <SectionLazyLoader />;
    }

    // Check if we have stored auth data that UnifiedDashboardOutlet should load
    const storedToken = localStorage.getItem('bellagent_token');
    const storedUser = localStorage.getItem('bellagent_user');
    
    // If no stored auth and no current auth, redirect to login
    if (!user && !token && !storedToken && !storedUser && !isLoading) {
        console.log('DashboardGuard - No auth data anywhere, redirecting to login');
        return <Navigate to="/auth/login" replace />;
    }

    // If we have stored auth but no Redux auth yet, wait for UnifiedDashboardOutlet to load it
    // But only wait if API is still loading - if API finished and still no Redux auth, proceed with stored auth
    if ((storedToken || storedUser) && (!user || !token) && isLoading) {
        console.log('DashboardGuard - Stored auth exists, Redux empty, but API still loading - waiting...');
        return <SectionLazyLoader />;
    }
    
    // If stored auth exists but API finished and Redux is still empty, use stored data
    if ((storedToken && storedUser) && (!user || !token) && !isLoading) {
        console.log('DashboardGuard - Using stored auth data since API finished but Redux empty');
        try {
            const parsedUser = JSON.parse(storedUser);
            console.log('DashboardGuard - Parsed stored user:', {
                role: parsedUser?.role,
                hasProfile: parsedUser?.hasProfile
            });
            
            // Apply the same logic using stored user data
            if (parsedUser?.role === 'subscriber' && parsedUser?.hasProfile === false) {
                console.log('DashboardGuard - BLOCKING dashboard access using stored data, redirecting to complete-profile');
                const currentParams = searchParams.toString();
                const completeProfileUrl = currentParams 
                    ? `/complete-profile?${currentParams}`
                    : '/complete-profile';
                return <Navigate to={completeProfileUrl} replace />;
            }
            
            // Allow access for everyone else
            console.log('DashboardGuard - Access granted using stored data');
            return <>{children}</>;
        } catch {
            console.log('DashboardGuard - Error parsing stored user, redirecting to login');
            return <Navigate to="/auth/login" replace />;
        }
    }

    // If no user data and still loading API, show loader
    if (!user && isLoading) {
        console.log('DashboardGuard - No user data but API still loading, showing loader');
        return <SectionLazyLoader />;
    }

    // If API is loading AND user doesn't have complete data, show loader
    if (isLoading && user && user.role === 'subscriber' && user.hasProfile === undefined) {
        console.log('DashboardGuard - API loading and subscriber data incomplete, showing loader');
        return <SectionLazyLoader />;
    }

    if (user) {
        console.log('DashboardGuard - User data:', {
            role: user.role,
            hasProfile: user.hasProfile
        });

        // BLOCK dashboard access for subscribers with incomplete profiles
        if (user.role === 'subscriber' && user.hasProfile === false) {
            console.log('DashboardGuard - BLOCKING dashboard access, redirecting to complete-profile');
            const currentParams = searchParams.toString();
            const completeProfileUrl = currentParams 
                ? `/complete-profile?${currentParams}`
                : '/complete-profile';
            return <Navigate to={completeProfileUrl} replace />;
        }
    }

    // Allow dashboard access for everyone else
    console.log('DashboardGuard - Access granted to dashboard');
    return <>{children}</>;
};