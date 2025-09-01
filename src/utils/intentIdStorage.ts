/**
 * Utility functions for managing intentId in localStorage across authentication flows
 */

const INTENT_ID_KEY = 'bellagent_intent_id';
const PLAN_KEY = 'bellagent_plan_param';

/**
 * Store intentId and plan parameter in localStorage
 */
export const storeIntentParams = (intentId?: string | null, plan?: string | null): void => {
    try {
        if (intentId) {
            localStorage.setItem(INTENT_ID_KEY, intentId);
        }
        if (plan) {
            localStorage.setItem(PLAN_KEY, plan);
        }
    } catch (error) {
        console.warn('Failed to store intent parameters:', error);
    }
};

/**
 * Get intentId from localStorage
 */
export const getStoredIntentId = (): string | null => {
    try {
        return localStorage.getItem(INTENT_ID_KEY);
    } catch (error) {
        console.warn('Failed to get stored intentId:', error);
        return null;
    }
};

/**
 * Get plan parameter from localStorage
 */
export const getStoredPlan = (): string | null => {
    try {
        return localStorage.getItem(PLAN_KEY);
    } catch (error) {
        console.warn('Failed to get stored plan:', error);
        return null;
    }
};

/**
 * Get both intentId and plan from localStorage
 */
export const getStoredIntentParams = (): { intentId: string | null; plan: string | null } => {
    return {
        intentId: getStoredIntentId(),
        plan: getStoredPlan(),
    };
};

/**
 * Build URL with stored intent parameters
 */
export const buildUrlWithStoredParams = (baseUrl: string): string => {
    const { intentId, plan } = getStoredIntentParams();
    const params = new URLSearchParams();
    
    if (intentId) {
        params.set('intentId', intentId);
    }
    if (plan) {
        params.set('plan', plan);
    }
    
    return params.toString() ? `${baseUrl}?${params.toString()}` : baseUrl;
};

/**
 * Clear stored intent parameters (called after successful authentication)
 */
export const clearStoredIntentParams = (): void => {
    try {
        localStorage.removeItem(INTENT_ID_KEY);
        localStorage.removeItem(PLAN_KEY);
    } catch (error) {
        console.warn('Failed to clear stored intent parameters:', error);
    }
};

/**
 * Store intent parameters from URL search params
 */
export const storeIntentParamsFromUrl = (searchParams: URLSearchParams): void => {
    const intentId = searchParams.get('intentId');
    const plan = searchParams.get('plan');
    storeIntentParams(intentId, plan);
};