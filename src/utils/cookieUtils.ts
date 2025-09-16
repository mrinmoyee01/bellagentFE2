import type { CookiePreferences } from "@/types/cookieConsentTypes";

export class CookieManager {
	private static analyticsInitialized = false;
	private static marketingInitialized = false;

	/**
	 * Initialize analytics scripts based on consent
	 */
	static initializeAnalytics(preferences: CookiePreferences): void {
		if (preferences.analytics && !this.analyticsInitialized) {
			this.loadGoogleAnalytics();
			this.analyticsInitialized = true;
		} else if (!preferences.analytics && this.analyticsInitialized) {
			this.disableAnalytics();
		}
	}

	/**
	 * Initialize marketing scripts based on consent
	 */
	static initializeMarketing(preferences: CookiePreferences): void {
		if (preferences.marketing && !this.marketingInitialized) {
			this.loadMarketingScripts();
			this.marketingInitialized = true;
		} else if (!preferences.marketing && this.marketingInitialized) {
			this.disableMarketing();
		}
	}

	/**
	 * Load Google Analytics script
	 */
	private static loadGoogleAnalytics(): void {
		const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

		if (!GA_MEASUREMENT_ID) {
			console.warn("Google Analytics Measurement ID not found in environment variables");
			return;
		}

		// Load gtag script
		const script = document.createElement("script");
		script.async = true;
		script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
		document.head.appendChild(script);

		// Initialize gtag
		window.dataLayer = window.dataLayer || [];
		window.gtag = function gtag() {
			window.dataLayer.push(arguments);
		};
		window.gtag("js", new Date());
		window.gtag("config", GA_MEASUREMENT_ID, {
			anonymize_ip: true,
			cookie_flags: "SameSite=Strict;Secure",
		});

		console.log("Google Analytics initialized");
	}

	/**
	 * Load marketing scripts (Facebook Pixel, etc.)
	 */
	private static loadMarketingScripts(): void {
		const FB_PIXEL_ID = import.meta.env.VITE_FB_PIXEL_ID;

		if (FB_PIXEL_ID) {
			this.loadFacebookPixel(FB_PIXEL_ID);
		}

		console.log("Marketing scripts initialized");
	}

	/**
	 * Load Facebook Pixel
	 */
	private static loadFacebookPixel(pixelId: string): void {
		window.fbq =
			window.fbq ||
			function () {
				(window.fbq.q = window.fbq.q || []).push(arguments);
			};
		window.fbq.l = +new Date();

		const script = document.createElement("script");
		script.async = true;
		script.src = "https://connect.facebook.net/en_US/fbevents.js";
		document.head.appendChild(script);

		window.fbq("init", pixelId);
		window.fbq("track", "PageView");
	}

	/**
	 * Disable analytics tracking
	 */
	private static disableAnalytics(): void {
		// Disable Google Analytics
		if (window.gtag) {
			window.gtag("config", import.meta.env.VITE_GA_MEASUREMENT_ID, {
				send_page_view: false,
			});
		}

		// Clear analytics cookies
		this.clearCookiesByPattern(/^_ga/);
		this.clearCookiesByPattern(/^_gid/);
		this.clearCookiesByPattern(/^_gat/);

		this.analyticsInitialized = false;
		console.log("Analytics disabled and cookies cleared");
	}

	/**
	 * Disable marketing tracking
	 */
	private static disableMarketing(): void {
		// Clear Facebook Pixel cookies
		this.clearCookiesByPattern(/^_fbp/);
		this.clearCookiesByPattern(/^_fbc/);

		// Clear other marketing cookies
		this.clearCookiesByPattern(/^_utm/);

		this.marketingInitialized = false;
		console.log("Marketing tracking disabled and cookies cleared");
	}

	/**
	 * Clear cookies matching a pattern
	 */
	private static clearCookiesByPattern(pattern: RegExp): void {
		const cookies = document.cookie.split(";");

		cookies.forEach((cookie) => {
			const [name] = cookie.trim().split("=");
			if (pattern.test(name)) {
				this.deleteCookie(name);
			}
		});
	}

	/**
	 * Delete a specific cookie
	 */
	private static deleteCookie(name: string): void {
		const domains = [window.location.hostname, `.${window.location.hostname}`];
		const paths = ["/", "/dashboard", "/auth"];

		domains.forEach((domain) => {
			paths.forEach((path) => {
				document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; domain=${domain}; path=${path}`;
			});
		});
	}

	/**
	 * Track page view (only if analytics consent given)
	 */
	static trackPageView(url: string, title?: string): void {
		if (this.analyticsInitialized && window.gtag) {
			window.gtag("config", import.meta.env.VITE_GA_MEASUREMENT_ID, {
				page_path: url,
				page_title: title,
			});
		}
	}

	/**
	 * Track custom event (only if analytics consent given)
	 */
	static trackEvent(eventName: string, parameters?: Record<string, any>): void {
		if (this.analyticsInitialized && window.gtag) {
			window.gtag("event", eventName, parameters);
		}
	}

	/**
	 * Track conversion (only if marketing consent given)
	 */
	static trackConversion(eventName: string, parameters?: Record<string, any>): void {
		if (this.marketingInitialized) {
			if (window.fbq) {
				window.fbq("track", eventName, parameters);
			}
			if (window.gtag) {
				window.gtag("event", "conversion", {
					send_to: import.meta.env.VITE_GA_CONVERSION_ID,
					...parameters,
				});
			}
		}
	}

	/**
	 * Initialize all scripts based on current preferences
	 */
	static initializeAll(preferences: CookiePreferences): void {
		this.initializeAnalytics(preferences);
		this.initializeMarketing(preferences);
	}

	/**
	 * Reset all tracking (useful when consent is withdrawn)
	 */
	static resetAll(): void {
		this.disableAnalytics();
		this.disableMarketing();

		// Clear any remaining tracking cookies
		this.clearCookiesByPattern(/^_/);

		console.log("All tracking disabled and cookies cleared");
	}
}

// Extend Window interface for TypeScript
declare global {
	interface Window {
		dataLayer: any[];
		gtag: (...args: any[]) => void;
		fbq: {
			(...args: any[]): void;
			q?: any[];
			l?: number;
		};
	}
}

/**
 * Hook to listen for cookie consent changes
 */
export const setupCookieConsentListener = (): void => {
	window.addEventListener("cookieConsentUpdated", (event) => {
		// cast to the custom event type
		const customEvent = event as CustomEvent<{ preferences: CookiePreferences }>;
		const { preferences } = customEvent.detail;
		CookieManager.initializeAll(preferences);
	});
};
