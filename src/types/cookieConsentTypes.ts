export type CookieCategory = "necessary" | "analytics" | "marketing" | "preferences";

export interface CookiePreferences {
	necessary: boolean;
	analytics: boolean;
	marketing: boolean;
	preferences: boolean;
}

export interface CookieConsentState {
	hasConsented: boolean;
	preferences: CookiePreferences;
	consentDate?: Date;
	consentId?: string;
}

export interface CookieConsentContextProps {
	consentState: CookieConsentState;
	updatePreferences: (preferences: Partial<CookiePreferences>) => void;
	acceptAll: () => void;
	rejectAll: () => void;
	openPreferences: () => void;
	closePreferences: () => void;
	showPreferencesModal: boolean;
	showBanner: boolean;
	resetConsent: () => void;
	hideBanner: () => void;
}

export interface CookieInfo {
	name: string;
	category: CookieCategory;
	description: string;
	duration: string;
	provider: string;
}
