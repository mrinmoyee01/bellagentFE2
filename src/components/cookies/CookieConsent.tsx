import React, { useEffect } from "react";

import { CookieBanner } from "./CookieBanner";
import { CookiePreferencesModal } from "./CookiePreferencesModal";

import { useCookieConsent } from "@/contexts/CookieConsentContext";
import { CookieManager, setupCookieConsentListener } from "@/utils/cookieUtils";

export const CookieConsent: React.FC = () => {
	const { consentState } = useCookieConsent();

	// Initialize cookie consent listener and tracking scripts
	useEffect(() => {
		try {
			setupCookieConsentListener();

			// Initialize tracking based on existing consent
			if (consentState.hasConsented) {
				CookieManager.initializeAll(consentState.preferences);
			}
		} catch (error) {
			console.warn("Failed to initialize cookie tracking:", error);
		}
	}, []);

	// Update tracking when consent state changes
	useEffect(() => {
		try {
			if (consentState.hasConsented) {
				CookieManager.initializeAll(consentState.preferences);
			} else {
				CookieManager.resetAll();
			}
		} catch (error) {
			console.warn("Failed to update cookie tracking:", error);
		}
	}, [consentState]);

	return (
		<>
			<CookieBanner />
			<CookiePreferencesModal />
		</>
	);
};
