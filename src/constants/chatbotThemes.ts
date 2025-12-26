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
			focus: string; // Color for the input focus state (outline/border)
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
			botMessage: { bg: "#602cfb", text: "#ffffff", avatarBg: "#C7B8FF" }, // Primary brand color
			userMessage: { bg: "rgba(199,184,255,0.2)", text: "#000000" },
			button: { bg: "#602cfb", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#602cfb" },
		},
		isDark: false,
	},
	{
		id: "yellow",
		label: "Yellow",
		colors: {
			header: { bg: "rgba(255,223,120,1)", text: "#000000" },
			chatBody: { bg: "#fffdf5" },
			botMessage: { bg: "rgba(255,223,120,1)", text: "#000000", avatarBg: "#FFD86B" },
			userMessage: { bg: "rgba(255,223,120,0.3)", text: "#000000" },
			button: { bg: "#FFD86B", text: "#000000" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#FFD86B" },
		},
		isDark: false,
	},
	{
		id: "green",
		label: "Green",
		colors: {
			header: { bg: "rgba(172,241,196,1)", text: "#000000" },
			chatBody: { bg: "#f6fff8" },
			botMessage: { bg: "#48bb78", text: "#ffffff", avatarBg: "#9AE6B4" },
			userMessage: { bg: "rgba(172,241,196,0.3)", text: "#000000" },
			button: { bg: "#48bb78", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#48bb78" },
		},
		isDark: false,
	},
	{
		id: "blue",
		label: "Blue",
		colors: {
			header: { bg: "rgba(206,236,255,1)", text: "#000000" },
			chatBody: { bg: "#f0f9ff" },
			botMessage: { bg: "#3182ce", text: "#ffffff", avatarBg: "#8FD8FF" },
			userMessage: { bg: "rgba(206,236,255,0.3)", text: "#000000" },
			button: { bg: "#3182ce", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#3182ce" },
		},
		isDark: false,
	},
	{
		id: "pink",
		label: "Pink",
		colors: {
			header: { bg: "rgba(255,215,235,1)", text: "#000000" },
			chatBody: { bg: "#fff5f9" },
			botMessage: { bg: "#d53f8c", text: "#ffffff", avatarBg: "#FFC7E0" },
			userMessage: { bg: "rgba(255,215,235,0.3)", text: "#000000" },
			button: { bg: "#d53f8c", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#d53f8c" },
		},
		isDark: false,
	},
	{
		id: "dark",
		label: "Dark mode",
		colors: {
			header: { bg: "#0f1720", text: "#ffffff" },
			chatBody: { bg: "#0b1220" },
			botMessage: { bg: "#3b82f6", text: "#ffffff", avatarBg: "#334155" }, // Blue accent
			userMessage: { bg: "#1e293b", text: "#e2e8f0" }, // Dark gray
			button: { bg: "#3b82f6", text: "#ffffff" },
			input: { bg: "#1e293b", text: "#ffffff", border: "#334155", placeholder: "#94a3b8", focus: "#3b82f6" },
		},
		isDark: true,
	},
];

export const DEFAULT_THEME_ID = "purple";

export const getThemeById = (id?: string | null): ChatbotTheme => {
	if (!id) return THEME_OPTIONS[0];
	return THEME_OPTIONS.find((t) => t.id === id) || THEME_OPTIONS[0];
};
