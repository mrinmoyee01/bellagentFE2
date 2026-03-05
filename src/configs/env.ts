const DEFAULT_API_BASE = "https://api.example.com";

const stripTrailingSlash = (url: string) => url.replace(/\/+$/, "");
const stripApiSuffix = (url: string) => url.replace(/\/api$/i, "");

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE).trim();
const normalizedApiRoot = stripApiSuffix(stripTrailingSlash(rawApiBase)) || DEFAULT_API_BASE;

const normalizeBaseUrl = (url?: string): string => {
	const trimmedUrl = url?.trim();

	if (!trimmedUrl) {
		throw new Error("VITE_CURRENT_URL is not defined");
	}

	return trimmedUrl.endsWith("/") ? trimmedUrl.slice(0, -1) : trimmedUrl;
};

export const envConfig = {
	APP_NAME: import.meta.env.VITE_PUBLIC_APP_NAME || "Bellagent",
	API_BASE_URL: `${normalizedApiRoot}/api/`,
	BACKEND_ROOT_URL: normalizedApiRoot,
	AI_BASE_URL: import.meta.env.VITE_AI_BASE_URL || "https://api.example.com",
	HOMEPAGE: import.meta.env.VITE_HOMEPAGE || "/",
	PUBLIC_URL: import.meta.env.VITE_PUBLIC_URL || "http://localhost:3000",
	DEBUG: import.meta.env.VITE_DEBUG === "true",
	ENCRYPTION_KEY: import.meta.env.VITE_ENCRYPTION_KEY || "U29tZVNlY3JldEtleTIzNDU=",
	SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || null,
	CURRENT_URL: normalizeBaseUrl(import.meta.env.VITE_CURRENT_URL || "https://app-dev.bellagent.ai/"),
	SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || null,
	ENVIRONMENT: import.meta.env.VITE_ENVIRONMENT || "development",
	INTEGRATION_WORKSPACE_JWT_TOKEN: import.meta.env.VITE_INTEGRATION_WORKSPACE_JWT_TOKEN || null,
	VITE_GA_MEASUREMENT_ID: import.meta.env.VITE_GA_MEASUREMENT_ID || "G-XXXXXXXXX",
	CALENDLY_URL: import.meta.env.VITE_CALENDLY_URL || "",
};

export const IS_PRODUCTION = envConfig.ENVIRONMENT === "production";
export const IS_STAGING = envConfig.ENVIRONMENT === "staging";
export const IS_DEVELOPMENT = envConfig.ENVIRONMENT === "dev";

// Billing URL helpers
export const getBillingSuccessUrl = (addonKey?: string) => {
	let base = `${envConfig.CURRENT_URL}/billing/success`;

	if (addonKey) {
		base += `?billingInfo=${encodeURIComponent(addonKey)}`;
	}

	return base;
};
export const getDashboardBillingSuccessUrl = () => `${envConfig.CURRENT_URL}/public/success`; //redirectional

export const getBillingCancelUrl = () =>
	`${envConfig.CURRENT_URL}/dashboard/subscription-plans?payment_status=failed&message=${encodeURIComponent(
		"Payment failed. Please try again."
	)}`;
export const getDashboardBillingCancelUrl = () =>
	`${envConfig.CURRENT_URL}/dashboard/profile?tab=Plan&payment_status=failed&message=${encodeURIComponent(
		"Payment failed. Please try again."
	)}`;

export const getDashboardUrl = (type?: string) =>
	type ? `${envConfig.CURRENT_URL}/dashboard?type=${type}` : `${envConfig.CURRENT_URL}/dashboard`;
