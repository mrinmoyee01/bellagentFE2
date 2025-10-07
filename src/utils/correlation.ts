import type { FetchArgs } from "@reduxjs/toolkit/query";

export function generateCorrelationId(): string {
	try {
		if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
			return crypto.randomUUID();
		}
	} catch {}
	const rnd = (len = 8) => Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join("");
	return `${rnd(8)}-${rnd(4)}-${rnd(4)}-${rnd(4)}-${rnd(12)}`.toLowerCase();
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

	const correlationId = options?.explicitCorrelationId || existing || generateCorrelationId();
	const next: Record<string, string> = { ...headers, "X-Correlation-Id": correlationId };
	if (options?.caseTag) next["X-Case-Tag"] = options.caseTag;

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
