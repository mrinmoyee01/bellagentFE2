export interface ChatbotTheme {
	id: string;
	label: string;
	colors: {
		header: {
			bg: string;
			text: string;
		};
		footer: {
			bg: string;
			border: string;
			text: string;
		};
		chatBody: {
			bg: string;
			text: string;
		};
		progress: {
			text: string;
			color: string;
		};
		botMessage: {
			bg: string;
			text: string;
			avatarBg: string; // Background for the avatar circle
		};
		userMessage: {
			bg: string;
			text: string;
			border: string;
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
			footer: { bg: "#ffffff", border: "#F5F5F5", text: "#3c3c3c" },
			chatBody: { bg: "#F2F2FF", text: "#101828" },
			progress: { text: "#3c3c3c", color: "#602cfb" },
			botMessage: { bg: "#602cfb", text: "#ffffff", avatarBg: "#602cfb" }, // Primary brand color
			// userMessage: { bg: "rgba(96, 44, 251, 0.1)", text: "#000000" },
			userMessage: { bg: "#fff", text: "#000000", border: "#E9EAEB" },
			button: { bg: "#602cfb", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#602cfb" },
		},
		isDark: false,
	},
	{
		id: "yellow",
		label: "Yellow",
		colors: {
			header: { bg: "#FFD86B", text: "#000000" },
			footer: { bg: "#ffffff", border: "#F5F5F5", text: "#3c3c3c" },
			chatBody: { bg: "#fffbef", text: "#101828" },
			progress: { text: "#3c3c3c", color: "#c69200" },
			botMessage: { bg: "#FFD86B", text: "#000000", avatarBg: "#FFD86B" },
			// userMessage: { bg: "rgba(255, 216, 107, 0.2)", text: "#000000" },
			userMessage: { bg: "#fff", text: "#000000", border: "#E9EAEB" },
			button: { bg: "#FFD86B", text: "#000000" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#FFD86B" },
		},
		isDark: false,
	},
	{
		id: "green",
		label: "Green",
		colors: {
			header: { bg: "#039855", text: "#ffffff" },
			footer: { bg: "#ffffff", border: "#F5F5F5", text: "#3c3c3c" },
			chatBody: { bg: "#f6fff8", text: "#101828" },
			progress: { text: "#3c3c3c", color: "#039855" },
			botMessage: { bg: "#039855", text: "#ffffff", avatarBg: "#039855" },
			// userMessage: { bg: "rgba(3, 152, 85, 0.1)", text: "#000000" },
			userMessage: { bg: "#fff", text: "#000000", border: "#E9EAEB" },
			button: { bg: "#039855", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#039855" },
		},
		isDark: false,
	},
	{
		id: "blue",
		label: "Blue",
		colors: {
			header: { bg: "#287ae8", text: "#ffffff" },
			footer: { bg: "#ffffff", border: "#F5F5F5", text: "#3c3c3c" },
			chatBody: { bg: "#f0f9ff", text: "#101828" },
			progress: { text: "#3c3c3c", color: "#287ae8" },
			botMessage: { bg: "#287ae8", text: "#ffffff", avatarBg: "#287ae8" },
			// userMessage: { bg: "rgba(40, 122, 232, 0.1)", text: "#000000" },
			userMessage: { bg: "#fff", text: "#000000", border: "#E9EAEB" },
			button: { bg: "#287ae8", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#287ae8" },
		},
		isDark: false,
	},
	{
		id: "pink",
		label: "Pink",
		colors: {
			header: { bg: "#c8317e", text: "#ffffff" },
			footer: { bg: "#ffffff", border: "#F5F5F5", text: "#3c3c3c" },
			chatBody: { bg: "#fff5f9", text: "#101828" },
			progress: { text: "#3c3c3c", color: "#c8317e" },
			botMessage: { bg: "#c8317e", text: "#ffffff", avatarBg: "#c8317e" },
			userMessage: { bg: "#fff", text: "#000000", border: "#E9EAEB" },
			// userMessage: { bg: "rgba(200, 49, 126, 0.1)", text: "#000000" },
			button: { bg: "#c8317e", text: "#ffffff" },
			input: { bg: "#ffffff", text: "#000000", border: "#e0e0e0", placeholder: "#9ca3af", focus: "#c8317e" },
		},
		isDark: false,
	},
	{
		id: "dark",
		label: "Dark mode",
		colors: {
			header: { bg: "#0b1220", text: "#ffffff" },
			footer: { bg: "#0b1220", border: "#303644", text: "#a9acb1" },
			chatBody: { bg: "#303644", text: "#ffffff" },
			progress: { text: "#ffffff", color: "#c2c8d2" },
			botMessage: { bg: "#0b1220", text: "#ffffff", avatarBg: "#0b1220" }, // Blue accent
			userMessage: { bg: "#444852", text: "#ffffff", border: "#545966" },
			button: { bg: "#ffffff", text: "#000000" },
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
