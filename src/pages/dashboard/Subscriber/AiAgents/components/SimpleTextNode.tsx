import React, { useState } from "react";

import { NODE_STATUS } from "@/helpers/constants";

interface SimpleTextNodeProps {
	label: string;
	subLabel?: string;
	status?: (typeof NODE_STATUS)[keyof typeof NODE_STATUS];
	showGuide?: boolean;
}

const badge = (status?: string, label?: string) => {
	const isPreviewNode = label === "Preview & Test";
	const btnText = isPreviewNode ? "Preview" : "Configure";

	if (status === NODE_STATUS.COMPLETED) {
		return (
			<>
				<span className="site-btn border-btn gray sm">{btnText}</span>
				<img src="/images/icons/check-circle.svg" alt="" className="h-6 w-auto" />
			</>
		);
	}
	if (status === NODE_STATUS.PENDING) {
		return (
			<>
				<span className="site-btn border-btn gray sm">{btnText}</span>
			</>
		);
	}
	return null;
};

export const SimpleTextNode: React.FC<SimpleTextNodeProps> = ({ label, subLabel, status, showGuide }) => {
	const [showNote, setShowNote] = useState(() => {
		if (!showGuide) return false;
		return localStorage.getItem("bellagent_workflow_guide_dismissed") !== "true";
	});

	const handleDismiss = (e: React.MouseEvent) => {
		e.stopPropagation();
		localStorage.setItem("bellagent_workflow_guide_dismissed", "true");
		setShowNote(false);
	};

	return (
		<>
			<div className={`node-box ${status === NODE_STATUS.COMPLETED ? "!border-[var(--success-300)]" : ""}`}>
				<div>
					<span className="node-tl">{label}</span>
					{!!subLabel && <p className="node-sm-txt">{subLabel}</p>}
				</div>
				<div className="node-foot">{badge(status, label)}</div>
			</div>

			{showNote && (
				<div className="node-note" onClick={(e) => e.stopPropagation()}>
					<span className="arrow">&nbsp;</span>
					{/* <h3>We recommend starting here</h3> */}
					<p>
						Use <strong>Configure</strong> to customize this node. Update each one as you go, then review
						and launch when ready.
					</p>
					<button className="site-btn border-btn gray v2" onClick={handleDismiss}>
						Got it
					</button>
				</div>
			)}
		</>
	);
};
