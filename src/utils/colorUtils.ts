export function isValidHex(input?: string | null): boolean {
	if (!input) return false;
	const s = input.trim();
	return /^#?([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/.test(s);
}

export function normalizeHex(input: string): string {
	const s = input.replace("#", "").trim();
	if (s.length === 3) {
		return `#${s
			.split("")
			.map((c) => c + c)
			.join("")}`;
	}
	return `#${s}`;
}

// simple contrast picker (white vs slate-900)
export function getTextColor(bgHex: string): string {
	const hex = normalizeHex(bgHex).replace("#", "");
	const r = parseInt(hex.substring(0, 2), 16);
	const g = parseInt(hex.substring(2, 4), 16);
	const b = parseInt(hex.substring(4, 6), 16);
	const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
	return luminance > 0.6 ? "#111827" : "#FFFFFF";
}

export function getInitials(name?: string): string {
	if (!name) return "?";
	const parts = name.trim().split(/\s+/).filter(Boolean);
	const pick = (parts[0]?.[0] || "") + (parts[1]?.[0] || "");
	return pick.toUpperCase() || (parts[0]?.slice(0, 2).toUpperCase() ?? "A");
}
