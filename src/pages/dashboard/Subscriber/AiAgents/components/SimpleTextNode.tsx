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
		<div className="flex flex-col px-4 py-3 bg-[var(--background)] text-gray-900 dark:text-white rounded-lg border-2 border-gray-300 dark:border-gray-600 min-w-[200px] min-h-[140px]">
			{/* border-[var(--success-300)] */}
			<div>
				<span className="text-sm font-semibold">{label}</span>
				{!!subLabel && <p className="text-xs leading-[16px] mt-1.5">{subLabel}</p>}
			</div>
			<div className="flex items-center justify-between mt-auto pt-4">{badge(status)}</div>
		</div>
	);
};
