import React from "react";

import { getTextColor, isValidHex, normalizeHex } from "@/utils/colorUtils";

type Props = {
	profilePic?: string | null;
	colorCode?: string | null;
	size?: number; // px
	rounded?: boolean; // default true
	className?: string;
	title?: string;
	alt?: string;
};

const DEFAULT_FALLBACK_SRC = "/assets/icons/fallback.webp";

export const AgentAvatar: React.FC<Props> = ({
	profilePic,
	colorCode,
	size = 48,
	rounded = true,
	className = "",
	title,
	alt,
}) => {
	const hasImage = Boolean(profilePic);
	const hasColor = !hasImage && isValidHex(colorCode || "");
	const side = `${size}px`;
	const ariaLabel = title || name || "Agent";

	if (hasImage) {
		return (
			<div
				className={`${rounded ? "rounded-full" : "rounded"} overflow-hidden ${className}`}
				style={{ width: side, height: side }}
				title={ariaLabel}
			>
				<img
					src={profilePic as string}
					alt={alt || ariaLabel}
					className="w-full h-full object-cover object-center"
					loading="lazy"
					decoding="async"
				/>
			</div>
		);
	}

	if (hasColor) {
		const bg = normalizeHex(colorCode!);
		const fg = getTextColor(bg);
		return (
			<div
				className={`${rounded ? "rounded-full" : "rounded"} flex items-center justify-center ${className}`}
				style={{ width: side, height: side, backgroundColor: bg, color: fg }}
				title={ariaLabel}
				aria-label={ariaLabel}
			></div>
		);
	}

	return (
		<div
			className={`${rounded ? "rounded-full" : "rounded"} overflow-hidden ${className}`}
			style={{ width: side, height: side }}
			title={ariaLabel}
		>
			<img
				src={DEFAULT_FALLBACK_SRC}
				alt={alt || "Default avatar"}
				className="w-full h-full object-cover object-center"
				loading="lazy"
				decoding="async"
			/>
		</div>
	);
};

export default AgentAvatar;
