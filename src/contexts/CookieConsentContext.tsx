import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import type { CookieConsentContextProps, CookieConsentState, CookiePreferences } from "@/types/cookieConsentTypes";

const CookieConsentContext = createContext<CookieConsentContextProps | undefined>(undefined);

const COOKIE_CONSENT_KEY = "bellagent_cookie_consent";
const CONSENT_EXPIRY_DAYS = 365;

const defaultPreferences: CookiePreferences = {
	necessary: true,
	analytics: false,
	marketing: false,
	preferences: false,
};

const defaultState: CookieConsentState = {
	hasConsented: false,
	preferences: defaultPreferences,
};

interface CookieConsentProviderProps {
	children: ReactNode;
}

export const CookieConsentProvider: React.FC<CookieConsentProviderProps> = ({ children }) => {
	const [consentState, setConsentState] = useState<CookieConsentState>(defaultState);
	const [showPreferencesModal, setShowPreferencesModal] = useState(false);
	const [showBanner, setShowBanner] = useState(false);

	// Load consent state from localStorage on mount
	useEffect(() => {
		try {
			const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
			if (stored) {
				const parsedState: CookieConsentState = JSON.parse(stored);

				// Check if consent is expired
				if (parsedState.consentDate) {
					const consentDate = new Date(parsedState.consentDate);
					const expiryDate = new Date(consentDate.getTime() + CONSENT_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

					if (new Date() > expiryDate) {
						// Consent expired, reset to default
						setConsentState(defaultState);
						setShowBanner(true);
						localStorage.removeItem(COOKIE_CONSENT_KEY);
						return;
					}
				}

				setConsentState(parsedState);
				setShowBanner(!parsedState.hasConsented);
			} else {
				setShowBanner(true);
			}
		} catch (error) {
			console.error("Error loading cookie consent state:", error);
			setShowBanner(true);
		}
	}, []);

	// Save consent state to localStorage
	const saveConsentState = (newState: CookieConsentState) => {
		try {
			localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(newState));
			setConsentState(newState);

			// Trigger custom event for external tracking scripts
			window.dispatchEvent(
				new CustomEvent("cookieConsentUpdated", {
					detail: { preferences: newState.preferences },
				})
			);
		} catch (error) {
			console.error("Error saving cookie consent state:", error);
		}
	};

	const generateConsentId = (): string => {
		return `consent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	};

	const updatePreferences = (newPreferences: Partial<CookiePreferences>) => {
		const updatedPreferences = {
			...consentState.preferences,
			...newPreferences,
			necessary: true, // Always true for necessary cookies
		};

		const newState: CookieConsentState = {
			hasConsented: true,
			preferences: updatedPreferences,
			consentDate: new Date(),
			consentId: consentState.consentId || generateConsentId(),
		};

		saveConsentState(newState);
		setShowBanner(false);
		setShowPreferencesModal(false);
	};

	const acceptAll = () => {
		const allAcceptedPreferences: CookiePreferences = {
			necessary: true,
			analytics: true,
			marketing: true,
			preferences: true,
		};

		const newState: CookieConsentState = {
			hasConsented: true,
			preferences: allAcceptedPreferences,
			consentDate: new Date(),
			consentId: generateConsentId(),
		};

		saveConsentState(newState);
		setShowBanner(false);
	};

	const rejectAll = () => {
		const rejectedPreferences: CookiePreferences = {
			necessary: true, // Can't reject necessary cookies
			analytics: false,
			marketing: false,
			preferences: false,
		};

		const newState: CookieConsentState = {
			hasConsented: true,
			preferences: rejectedPreferences,
			consentDate: new Date(),
			consentId: generateConsentId(),
		};

		saveConsentState(newState);
		setShowBanner(false);
	};

	const openPreferences = () => {
		setShowPreferencesModal(true);
		setShowBanner(false); // Hide banner when modal opens
	};

	const closePreferences = () => {
		setShowPreferencesModal(false);
		// Show banner again if user hasn't consented yet
		if (!consentState.hasConsented) {
			setShowBanner(true);
		}
	};

	const hideBanner = () => {
		setShowBanner(false);
	};

	const resetConsent = () => {
		localStorage.removeItem(COOKIE_CONSENT_KEY);
		setConsentState(defaultState);
		setShowBanner(true);
		setShowPreferencesModal(false);
	};

	const value: CookieConsentContextProps = {
		consentState,
		updatePreferences,
		acceptAll,
		rejectAll,
		openPreferences,
		closePreferences,
		showPreferencesModal,
		showBanner,
		resetConsent,
		hideBanner,
	};

	return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
};

export const useCookieConsent = (): CookieConsentContextProps => {
	const context = useContext(CookieConsentContext);
	if (!context) {
		throw new Error("useCookieConsent must be used within a CookieConsentProvider");
	}
	return context;
};
