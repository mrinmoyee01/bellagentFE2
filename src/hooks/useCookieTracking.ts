import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { useCookieConsent } from "@/contexts/CookieConsentContext";
import { CookieManager } from "@/utils/cookieUtils";

/**
 * Hook to automatically track page views when analytics consent is given
 */
export const useCookieTracking = () => {
	const location = useLocation();
	const { consentState } = useCookieConsent();

	useEffect(() => {
		if (consentState.hasConsented && consentState.preferences.analytics) {
			CookieManager.trackPageView(location.pathname);
		}
	}, [location.pathname, consentState.hasConsented, consentState.preferences.analytics]);

	const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
		if (consentState.hasConsented && consentState.preferences.analytics) {
			CookieManager.trackEvent(eventName, parameters);
		}
	};

	const trackConversion = (eventName: string, parameters?: Record<string, any>) => {
		if (consentState.hasConsented && consentState.preferences.marketing) {
			CookieManager.trackConversion(eventName, parameters);
		}
	};

	return {
		trackEvent,
		trackConversion,
		canTrackAnalytics: consentState.hasConsented && consentState.preferences.analytics,
		canTrackMarketing: consentState.hasConsented && consentState.preferences.marketing,
	};
};
