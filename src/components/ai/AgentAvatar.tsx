import React from "react";

import { getTextColor, isValidHex, normalizeHex } from "@/utils/colorUtils";

type Props = {
	name?: string | null;
	profilePic?: string | null;
	colorCode?: string | null;
	size?: number; // px
	rounded?: boolean;
	className?: string;
	alt?: string;
};

const DEFAULT_FALLBACK_SRC = "/assets/icons/fallback.webp";

/* ---------------------------------------------
   Perfect Initials Generator 
--------------------------------------------- */
function getInitials(name?: string | null) {
	if (!name) return "A";

	const parts = name.trim().split(" ").filter(Boolean);

	// Only one word → return first 2 letters
	if (parts.length === 1) {
		return parts[0].slice(0, 2).toUpperCase();
	}

	// Multiple words → first + last initials
	const first = parts[0][0];
	const last = parts[parts.length - 1][0];

	return (first + last).toUpperCase();
}

/* ---------------------------------------------
   Avatar Component
--------------------------------------------- */
const AgentAvatar: React.FC<Props> = ({
	name,
	profilePic,
	colorCode,
	size = 48,
	rounded = true,
	className = "",
	alt,
}) => {
	const displayName = name?.trim() || "Agent";
	const initials = getInitials(displayName);

	const hasImage = Boolean(profilePic);
	const hasColor = !hasImage && isValidHex(colorCode || "");

	const side = `${size}px`;
	const ariaLabel = displayName;

	/* ---------------------
       1. If image exists
	---------------------- */
	if (hasImage) {
		return (
			<div
				className={`${rounded ? "rounded-full" : "rounded"} overflow-hidden ${className}`}
				style={{ width: side, height: side }}
				title={ariaLabel}
			>
				<img
					src={profilePic!}
					alt={alt || `${displayName} avatar`}
					className="w-full h-full object-cover object-center"
					loading="lazy"
					decoding="async"
				/>
			</div>
		);
	}

	/* ---------------------
       2. Show Color Initials
	---------------------- */
	if (hasColor) {
		const bg = normalizeHex(colorCode!);
		const fg = getTextColor(bg);

		return (
			<div
				className={`${rounded ? "rounded-full" : "rounded"} flex items-center justify-center font-semibold select-none ${className}`}
				style={{
					width: side,
					height: side,
					backgroundColor: bg,
					color: fg,
					fontSize: Math.max(12, size / 2.5),
				}}
				title={ariaLabel}
				aria-label={`${displayName} avatar`}
			>
				{initials}
			</div>
		);
	}

	/* ---------------------
       3. Fallback avatar
	---------------------- */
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

/* added for testing CI/CD */
