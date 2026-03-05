import { useMemo } from "react";

import { envConfig } from "@/configs/env";
import { useTheme } from "@/hooks/useTheme";

const CalendlyIframe = () => {
	const { theme } = useTheme();

	const calUrl = useMemo(() => {
		if (typeof window === "undefined") return "";

		const domain = window.location.hostname;
		const base = envConfig.CALENDLY_URL;

		if (!base) return "";

		const isDark = theme === "dark";

		const bg = isDark ? "252b37" : "ffffff";
		const text = isDark ? "FFFFFF" : "000000";
		const primary = isDark ? "7150ff" : "602cfb";

		const params = new URLSearchParams({
			embed_domain: domain,
			embed_type: "Inline",
			background_color: bg,
			text_color: text,
			primary_color: primary,
		});

		return `${base}?${params.toString()}`;
	}, [theme]);

	if (!calUrl) return null;

	return (
		<iframe
			key={theme} // 👈 force reload when theme changes
			src={calUrl}
			width="100%"
			height="800"
			frameBorder="0"
			style={{
				borderRadius: "6px",
				background: "transparent",
			}}
			title="Calendly"
		/>
	);
};

export default CalendlyIframe;
