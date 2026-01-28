import React from "react";

interface LinkRendererProps {
	href?: string;
	children?: React.ReactNode;
}

export const LinkRenderer: React.FC<LinkRendererProps> = ({ href, children }) => {
	if (!href) {
		return <span>{children}</span>;
	}

	return (
		<a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--brand-600)] hover:underline">
			{children}
		</a>
	);
};
