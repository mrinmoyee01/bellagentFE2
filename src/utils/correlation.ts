import type { FetchArgs } from "@reduxjs/toolkit/query";

const rnd = (len = 8) => Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join("");

export function generateCorrelationId(): string {
	try {
		if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
			return crypto.randomUUID();
		}
	} catch {}
	return `${rnd(8)}-${rnd(4)}-${rnd(4)}-${rnd(4)}-${rnd(12)}`.toLowerCase();
}

// -------------------------------
// Session-scoped trace primitives
// -------------------------------
const CORRELATION_KEY = "x-correlation-id";
const CASE_TAG_KEY = "x-case-tag";

function getOrInitSessionValue(key: string, factory: () => string): string {
	try {
		const existing = sessionStorage.getItem(key);
		if (existing) return existing;
		const v = factory();
		sessionStorage.setItem(key, v);
		return v;
	} catch {
		// SSR/Storage blocked → fallback to ephemeral
		return factory();
	}
}

export function getSessionCorrelationId(): string {
	return getOrInitSessionValue(CORRELATION_KEY, generateCorrelationId);
}

export function getSessionCaseTag(): string {
	return getOrInitSessionValue(CASE_TAG_KEY, () => `CASE-${Date.now().toString(36)}-${rnd(6)}`);
}

export function getTraceHeaders(): Record<string, string> {
	return {
		"X-Correlation-Id": getSessionCorrelationId(),
		"X-Case-Tag": getSessionCaseTag(),
	};
}

let _traceLoggedOnce = false;
export function logTraceIdsForDev(): void {
	if (_traceLoggedOnce) return;
	_traceLoggedOnce = true;
	try {
		const cid = sessionStorage.getItem(CORRELATION_KEY) || getSessionCorrelationId();
		const tag = sessionStorage.getItem(CASE_TAG_KEY) || getSessionCaseTag();
		// eslint-disable-next-line no-console
		console.info("[Trace] Correlation-ID:", cid, "| Case-Tag:", tag);
	} catch {}
}

/**
 * Ensure X-Correlation-Id (and optional X-Case-Tag) on a request.
 * - If caller passed headers, we keep them and add missing ones.
 * - If caller passed an explicit correlationId, we respect it.
 */
export function ensureCorrelationHeaders<T extends FetchArgs>(
	args: T,
	options?: { explicitCorrelationId?: string; caseTag?: string }
): T {
	const headersInit = args.headers ?? {};
	const headers: Record<string, string> =
		headersInit instanceof Headers ? Object.fromEntries(headersInit.entries()) : (headersInit as any);

	const existing =
		headers["X-Correlation-Id"] ||
		headers["x-correlation-id"] ||
		headers["Correlation-Id"] ||
		headers["correlation-id"];

	// ⬇️ Use stable session values by default
	const correlationId = options?.explicitCorrelationId || existing || getSessionCorrelationId();
	const existingCase = headers["X-Case-Tag"] || headers["x-case-tag"];
	const caseTag = options?.caseTag || existingCase || getSessionCaseTag();

	const next: Record<string, string> = {
		...headers,
		"X-Correlation-Id": correlationId,
		"X-Case-Tag": caseTag,
	};

	return { ...args, headers: next } as T;
}

/** Helper to read correlation headers from a fetchBaseQuery meta response */
export function extractCorrelationFromMeta(meta: any): { correlationId?: string; caseTag?: string } {
	try {
		const h: Headers | undefined = meta?.response?.headers;
		if (!h) return {};
		const get = (k: string) => h.get(k) || undefined;
		return {
			correlationId: get("x-correlation-id") || get("X-Correlation-Id") || get("correlation-id") || undefined,
			caseTag: get("x-case-tag") || get("X-Case-Tag") || undefined,
		};
	} catch {
		return {};
	}
}
