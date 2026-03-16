import React from "react";

interface LinkRendererProps {
	href?: string;
	children?: React.ReactNode;
}

export const LinkRenderer: React.FC<LinkRendererProps> = ({ href, children }) => {
	if (!href) {
		return <span>{children}</span>;
	}

	let displayText = children;

	// If the children exactly match the URL (which means it's a raw link), format it cleanly
	if (typeof children === "string" && children.trim() === href.trim()) {
		try {
			const urlObj = new URL(href);
			// Show just the hostname for a cleaner look
			displayText = urlObj.hostname;
		} catch {
			// Ignore if not a valid URL
		}
	}

	return (
		<a
			href={href}
			target="_blank"
			rel="noopener noreferrer"
			className="text-[var(--brand-600)] dark:text-[var(--brand-400)] hover:underline"
		>
			{displayText}
		</a>
	);
};
