export interface ChatbotTheme {
	id: string;
	label: string;
	colors: {
		header: {
			bg: string;
			text: string;
		};
		chatBody: {
			bg: string;
		};
		botMessage: {
			bg: string;
			text: string;
			avatarBg: string; // Background for the avatar circle
		};
		userMessage: {
			bg: string;
			text: string;
		};
		button: {
			bg: string;
			text: string;
		};
		input: {
			bg: string;
			text: string;
			border: string;
			placeholder: string;
		};
	};
	isDark: boolean;
}

export const THEME_OPTIONS: ChatbotTheme[] = [
	{
		id: "purple",
		label: "Purple (Default)",
		colors: {
			header: { bg: "#602cfb", text: "#ffffff" },
			chatBody: { bg: "#f5f6fb" },
			botMessage: { bg: "rgba(199,184,255,0.2)", text: "#000000", avatarBg: "#C7B8FF" },
			userMessage: { bg: "#602cfb", text: "#ffffff" }, // Primary brand color
			button: { bg: "#602cfb", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af" },
		},
		isDark: false,
	},
	{
		id: "yellow",
		label: "Yellow",
		colors: {
			header: { bg: "rgba(255,223,120,1)", text: "#000000" }, // Increased opacity for header
			chatBody: { bg: "#fffdf5" },
			botMessage: { bg: "rgba(255,223,120,0.3)", text: "#000000", avatarBg: "#FFD86B" },
			userMessage: { bg: "#FFD86B", text: "#000000" },
			button: { bg: "#FFD86B", text: "#000000" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af" },
		},
		isDark: false,
	},
	{
		id: "green",
		label: "Green",
		colors: {
			header: { bg: "rgba(172,241,196,1)", text: "#000000" },
			chatBody: { bg: "#f6fff8" },
			botMessage: { bg: "rgba(172,241,196,0.3)", text: "#000000", avatarBg: "#9AE6B4" },
			userMessage: { bg: "#48bb78", text: "#ffffff" },
			button: { bg: "#48bb78", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af" },
		},
		isDark: false,
	},
	{
		id: "blue",
		label: "Blue",
		colors: {
			header: { bg: "rgba(206,236,255,1)", text: "#000000" },
			chatBody: { bg: "#f0f9ff" },
			botMessage: { bg: "rgba(206,236,255,0.3)", text: "#000000", avatarBg: "#8FD8FF" },
			userMessage: { bg: "#3182ce", text: "#ffffff" },
			button: { bg: "#3182ce", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af" },
		},
		isDark: false,
	},
	{
		id: "pink",
		label: "Pink",
		colors: {
			header: { bg: "rgba(255,215,235,1)", text: "#000000" },
			chatBody: { bg: "#fff5f9" },
			botMessage: { bg: "rgba(255,215,235,0.3)", text: "#000000", avatarBg: "#FFC7E0" },
			userMessage: { bg: "#d53f8c", text: "#ffffff" },
			button: { bg: "#d53f8c", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af" },
		},
		isDark: false,
	},
	{
		id: "dark",
		label: "Dark mode",
		colors: {
			header: { bg: "#0f1720", text: "#ffffff" },
			chatBody: { bg: "#0b1220" },
			botMessage: { bg: "#1e293b", text: "#e2e8f0", avatarBg: "#334155" },
			userMessage: { bg: "#3b82f6", text: "#ffffff" }, // Blue accent for user in dark mode
			button: { bg: "#3b82f6", text: "#ffffff" },
			input: { bg: "#1e293b", text: "#ffffff", border: "#334155", placeholder: "#94a3b8" },
		},
		isDark: true,
	},
];

export const DEFAULT_THEME_ID = "purple";

export const getThemeById = (id?: string | null): ChatbotTheme => {
	if (!id) return THEME_OPTIONS[0];
	return THEME_OPTIONS.find((t) => t.id === id) || THEME_OPTIONS[0];
};
