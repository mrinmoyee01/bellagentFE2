const KEY = "bellagent_return_to";

const safeGet = () => {
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null;
	}
};

const safeSet = (value: string) => {
	try {
		localStorage.setItem(KEY, value);
	} catch {
		/* noop */
	}
};

const safeRemove = () => {
	try {
		localStorage.removeItem(KEY);
	} catch {
		/* noop */
	}
};

/**
 * Persist the user's intended destination so onboarding/billing flows can send them back.
 * - Only sets the value if it's not already present (first intent wins).
 */
export const rememberReturnTo = (path: string) => {
	if (!path) return;
	const existing = safeGet();
	if (!existing) safeSet(path);
};

/** Retrieve and clear the stored return target (one-shot). */
export const consumeReturnTo = (): string | null => {
	const val = safeGet();
	if (val) safeRemove();
	return val;
};

/** Peek without clearing; useful for debugging. */
export const peekReturnTo = (): string | null => safeGet();
