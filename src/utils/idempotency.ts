// Utility: Idempotency-Key helpers for mutating HTTP requests
// Best practice: use crypto.randomUUID() when available; fallback to RFC4122-ish random.

import type { FetchArgs } from "@reduxjs/toolkit/query";

export function generateIdempotencyKey(): string {
	try {
		// Modern browsers
		if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
			return crypto.randomUUID();
		}
	} catch {}
	// Fallback: simple uuid v4-ish
	const rnd = (len = 8) => Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join("");
	return `${rnd(8)}-${rnd(4)}-${rnd(4)}-${rnd(4)}-${rnd(12)}`.toLowerCase();
}

/**
 * Ensure Idempotency-Key header exists for a mutating call.
 * - Respects any explicitly provided key (via headers or explicitKey arg).
 * - Returns a shallow-cloned FetchArgs with normalized headers.
 */
export function ensureIdempotencyHeader<T extends FetchArgs>(args: T, explicitKey?: string): T {
	const headersInit = args.headers ?? {};
	// Normalize HeadersInit to a plain object
	const headers: Record<string, string> =
		headersInit instanceof Headers
			? Object.fromEntries(headersInit.entries())
			: (headersInit as Record<string, string>);

	const existing = headers["Idempotency-Key"] || headers["idempotency-key"];
	const key = explicitKey || existing || generateIdempotencyKey();

	return {
		...args,
		headers: {
			...headers,
			"Idempotency-Key": key,
		},
	};
}
