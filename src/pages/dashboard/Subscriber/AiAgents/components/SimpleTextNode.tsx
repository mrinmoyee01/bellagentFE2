import React from "react";

import { NODE_STATUS } from "@/helpers/constants";

interface SimpleTextNodeProps {
	label: string;
	subLabel?: string;
	status?: (typeof NODE_STATUS)[keyof typeof NODE_STATUS];
}

const badge = (status?: string) => {
	if (status === NODE_STATUS.COMPLETED) {
		return (
			<>
				<span className="site-btn border-btn gray sm">Configure</span>
				<img src="/images/icons/check-circle.svg" alt="" className="h-6 w-auto" />
			</>
		);
	}
	if (status === NODE_STATUS.PENDING) {
		return (
			<>
				<span className="site-btn border-btn gray sm">Configure</span>
			</>
		);
	}
	return null;
};

export const SimpleTextNode: React.FC<SimpleTextNodeProps> = ({ label, subLabel, status }) => {
	return (
		<div className="node-box">
			{/* border-[var(--success-300)] */}
			<div>
				<span className="node-tl">{label}</span>
				{!!subLabel && <p className="node-sm-txt">{subLabel}</p>}
			</div>
			<div className="node-foot">{badge(status)}</div>
		</div>
	);
};
