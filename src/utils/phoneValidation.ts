/**
 * 🌐 validatePhoneNumber.ts
 * Reusable E.164-style international phone validation
 * Supports formats like:
 * +91 8327285867
 * +91-9876543210
 * +919876543210
 * +1 (202) 555-0173
 */

export interface PhoneValidationResult {
	isValid: boolean;
	error?: string;
}

export const validatePhoneNumber = (value: string): PhoneValidationResult => {
	const raw = value.trim();

	// Optional: empty = valid
	if (!raw) {
		return { isValid: true };
	}

	// Must start with +
	if (!raw.startsWith("+")) {
		return {
			isValid: false,
			error: "Phone number must start with a '+' followed by country code",
		};
	}

	// Remove all non-digits except leading +
	const cleaned = "+" + raw.replace(/[^\d]/g, "");

	// Extract digits after +
	const digits = cleaned.slice(1);

	// ✅ Common valid country code prefixes (E.164 ITU)
	const validCountryPrefixes = [
		"1",
		"7",
		"20",
		"27",
		"30",
		"31",
		"32",
		"33",
		"34",
		"36",
		"39",
		"40",
		"41",
		"43",
		"44",
		"45",
		"46",
		"47",
		"48",
		"49",
		"52",
		"54",
		"55",
		"56",
		"60",
		"61",
		"62",
		"63",
		"64",
		"65",
		"81",
		"82",
		"84",
		"86",
		"90",
		"91",
		"92",
	];

	const matchedPrefix = validCountryPrefixes.find((p) => digits.startsWith(p));
	if (!matchedPrefix) {
		return {
			isValid: false,
			error: "Invalid or unknown country code. Example: +91 8327285867",
		};
	}

	// Total digits (excluding +)
	const totalDigits = digits.length;
	if (totalDigits < 7 || totalDigits > 15) {
		return {
			isValid: false,
			error: "Phone number must contain 7–15 digits (excluding spaces and symbols)",
		};
	}

	// Visible pattern (allow spaces, dashes, parentheses)
	const visiblePattern = /^\+[\d\s\-()]{7,25}$/;
	if (!visiblePattern.test(raw)) {
		return {
			isValid: false,
			error: "Enter a valid phone number (e.g. +91 8327285867 or +1 (202) 555-0173)",
		};
	}

	return { isValid: true };
};
