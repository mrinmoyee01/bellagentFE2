/// <reference types="vite/client" />
// Centralized env config (Vite). Reads only VITE_* vars.
// Keeps a trailing-slash-free API base and exposes helpers.

type EnvShape = {
    VITE_API_BASE_URL?: string;      // e.g. https://api.example.com/api
    VITE_ENVIRONMENT?: string;       // e.g. "production" | "development" | "staging"
};

// Cast to our shape to get typed access (safe for optional values)
const ENV = (import.meta.env as unknown as EnvShape) || {};

const RAW_API_BASE = ENV.VITE_API_BASE_URL || "https://api.example.com/api";
// normalize: remove trailing slashes once
const API_BASE_URL = RAW_API_BASE.replace(/\/+$/, "");

const ENVIRONMENT = ENV.VITE_ENVIRONMENT || "development";

export const envConfig = {
    API_BASE_URL,
    ENVIRONMENT,
};

export const IS_PRODUCTION = ENVIRONMENT === "production";
export const IS_DEVELOPMENT = ENVIRONMENT === "development";
export const IS_LOCAL = !IS_PRODUCTION && !IS_DEVELOPMENT;

// Join helper to avoid double slashes when building endpoints
export function apiUrl(path: string): string {
    const p = path.startsWith("/") ? path : `/${path}`;
    return `${API_BASE_URL}${p}`;
}

// Optional: URL builder with query params
export function apiUrlWithQuery(path: string, params?: Record<string, string | number | boolean | undefined>) {
    const url = new URL(apiUrl(path));
    if (params) {
        for (const [k, v] of Object.entries(params)) {
            if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
        }
    }
    return url.toString();
}
