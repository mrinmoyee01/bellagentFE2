import React from "react";

import { getTextColor, isValidHex, normalizeHex } from "@/utils/colorUtils";

type Props = {
	name?: string | null; // 🆕 added name prop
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
	name,
	profilePic,
	colorCode,
	size = 48,
	rounded = true,
	className = "",
	// title,
	alt,
}) => {
	const hasImage = Boolean(profilePic);
	const hasColor = !hasImage && isValidHex(colorCode || "");
	const side = `${size}px`;

	// 🔤 derive initials from name
	const displayName = name?.trim() || "Agent";
	const initials =
		displayName
			.split(" ")
			.map((w) => w.charAt(0).toUpperCase())
			.join("")
			.slice(0, 2) || "A1";

	const ariaLabel = displayName;

	if (hasImage) {
		return (
			<div
				className={`${rounded ? "rounded-full" : "rounded"} overflow-hidden ${className}`}
				style={{ width: side, height: side }}
				title={ariaLabel}
			>
				<img
					src={profilePic as string}
					alt={alt || `${displayName} avatar`}
					className="w-full h-full object-cover object-center"
					loading="lazy"
					decoding="async"
				/>
			</div>
		);
	}

	// 🎨 If colorCode exists, show initials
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
					fontSize: Math.max(12, size / 2.5), // dynamic font scaling
				}}
				title={ariaLabel}
				aria-label={`${displayName} avatar`}
			>
				{initials}
			</div>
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
