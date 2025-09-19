const resolveApiBaseUrl = () => {
	const raw = (import.meta.env.VITE_API_BASE_URL || "https://api.example.com").trim();
	const trimmed = raw.replace(/\/+$/, "");
	const base = trimmed.endsWith("/api") ? trimmed : (`${trimmed}/api` as const);
	return `${base}/` as const;
};

export const envConfig = {
	APP_NAME: import.meta.env.VITE_PUBLIC_APP_NAME || "Bellagent",
	API_BASE_URL: resolveApiBaseUrl(),
	AI_BASE_URL: import.meta.env.VITE_AI_BASE_URL || "https://api.example.com/api/",
	HOMEPAGE: import.meta.env.VITE_HOMEPAGE || "/",
	PUBLIC_URL: import.meta.env.VITE_PUBLIC_URL || "http://localhost:5173",
	DEBUG: import.meta.env.VITE_DEBUG === "true",
	ENCRYPTION_KEY: import.meta.env.VITE_ENCRYPTION_KEY || "U29tZVNlY3JldEtleTIzNDU=",
	SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || null,
	CURRENT_URL: import.meta.env.VITE_CURRENT_URL || "https://app-staging.bellagent.ai",
	SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || null,
	ENVIRONMENT: import.meta.env.VITE_ENVIRONMENT || "development",
	INTEGRATION_WORKSPACE_JWT_TOKEN: import.meta.env.VITE_INTEGRATION_WORKSPACE_JWT_TOKEN || null,
	VITE_GA_MEASUREMENT_ID: import.meta.env.VITE_GA_MEASUREMENT_ID || "G-XXXXXXXXX",
};

export const IS_PRODUCTION = envConfig.ENVIRONMENT === "production";
export const IS_DEVELOPMENT = envConfig.ENVIRONMENT === "development";
export const IS_LOCAL = !IS_PRODUCTION && !IS_DEVELOPMENT;

// Billing URL helpers
export const getBillingSuccessUrl = () => `${envConfig.PUBLIC_URL}dashboard/billing/success`;
export const getBillingCancelUrl = () => `${envConfig.PUBLIC_URL}dashboard/billing/cancel`;
export const getDashboardBillingSuccessUrl = () => `${envConfig.PUBLIC_URL}dashboard/billing/success`;
export const getDashboardBillingCancelUrl = () => `${envConfig.PUBLIC_URL}dashboard/billing/cancel`;
export const getDashboardUrl = (type?: string) =>
	type ? `${envConfig.PUBLIC_URL}dashboard?type=${type}` : `${envConfig.PUBLIC_URL}dashboard`;

export const socketOrigin = () => `${import.meta.env.VITE_API_BASE_URL || "https://api.example.com"}`;
