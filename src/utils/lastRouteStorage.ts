const KEY = "bellagent_last_route";

const safeGet = () => {
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null;
	}
};

const safeSet = (value: string) => {
	if (!value) return;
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

export const setLastRoute = (path: string) => {
	if (!path) return;
	safeSet(path);
};

export const getLastRoute = (): string | null => safeGet();

export const clearLastRoute = () => safeRemove();
