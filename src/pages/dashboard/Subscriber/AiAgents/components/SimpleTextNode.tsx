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
			<span className="inline-flex items-center bg-success-700 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
				<img src="/images/icons/circle-check-icon.svg" alt="" className="w-4 mr-1" /> Completed
			</span>
		);
	}
	if (status === NODE_STATUS.PENDING) {
		return (
			<span className="inline-flex items-center bg-warning-400 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
				<img src="/images/icons/info-white-icon.svg" alt="" className="w-4 mr-1" /> Pending
			</span>
		);
	}
	return null;
};

export const SimpleTextNode: React.FC<SimpleTextNodeProps> = ({ label, subLabel, status }) => {
	return (
		<div className="px-4 py-3 bg-[var(--background)] text-gray-900 dark:text-white rounded-lg border border-gray-300 dark:border-gray-600 min-w-[220px] shadow-sm">
			<div className="flex items-start justify-between gap-3">
				<div>
					<p className="text-sm font-semibold">{label}</p>
					{!!subLabel && <p className="text-xs opacity-80">{subLabel}</p>}
				</div>
				{badge(status)}
			</div>
		</div>
	);
};
