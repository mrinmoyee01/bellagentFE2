import { Position, Handle } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useRef, useState } from "react";
import { useClickAway } from "../hooks/useClickAway";
import { NODE_STATUS } from "@/helpers/constants";

let hasDismissedNote = false;

const TextNode = ({ id, data, className }: any) => {
	const [open, setOpen] = useState(false);
	const [showNote, setShowNote] = useState(!hasDismissedNote);

	const wrapperRef = useRef<HTMLDivElement>(null);

	// Dropdown auto-close on outside click
	useClickAway(wrapperRef, () => open && setOpen(false));

	// Show dropdown OR call onThreeDots from parent
	const handleConfigureClick = (e: any) => {
		e.stopPropagation();

		// Dropdown options have dropdown open
		if (data.dropdownOptions?.length > 0) {
			setOpen((prev) => !prev);
			return;
		}

		// Otherwise → parent’s modal trigger
		data.onThreeDots?.(id);
	};

	return (
		<>
			<div
				ref={wrapperRef}
				className={`node-box ${
					data.status === NODE_STATUS.COMPLETED ? "!border-green-300" : ""
				} ${className ?? ""}`}
				style={{ position: "relative" }}
				onClick={() => {
					// ONLY for Load Prospects node → full box click opens dropdown
					if (id === "1" && data.dropdownOptions?.length > 0) {
						setOpen(true);
					}
				}}
			>
				{/* TITLE */}
				<div className="max-w-[200px]">
					<span className="node-tl">{data.label}</span>
					{data.subtitle && <p className="node-sm-txt">{data.subtitle}</p>}
				</div>

				{/* FOOTER */}
				<div className="node-foot">
					<button onClick={handleConfigureClick} className="site-btn border-btn gray sm">
						{data.label === "Preview and test" ? "Preview" : data.buttonLabel || "Configure"}
					</button>

					{/* COMPLETED CHECKMARK */}
					{data.status === NODE_STATUS.COMPLETED && (
						<img src="/images/icons/check-circle.svg" alt="completed" className="h-6 w-auto" />
					)}
				</div>

				{/* 🔽 DROPDOWN — finally visible! */}
				{open && data.dropdownOptions?.length > 0 && (
					<div
						className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-500 rounded shadow z-10"
						style={{
							top: "100%",
							right: 0,
							minWidth: "160px",
							marginTop: "6px",
						}}
					>
						{data.dropdownOptions.map((opt: any) => (
							<div
								key={opt.label}
								onClick={(e) => {
									e.stopPropagation();
									opt.onClick();
									setOpen(false);
								}}
								className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm"
							>
								{opt.label}
							</div>
						))}
					</div>
				)}

				{/* ReactFlow Handles */}
				<Handle
					type="source"
					position={Position.Right}
					style={{ background: "#9747FF", width: 10, height: 10, borderRadius: 7 }}
				/>
				<Handle
					type="target"
					position={Position.Left}
					style={{ background: "#9747FF", width: 10, height: 10, borderRadius: 7 }}
				/>
			</div>

			{/* Node Note */}
			{showNote && (
				<div className="node-note" onClick={(e) => e.stopPropagation()}>
					<span className="arrow">&nbsp;</span>
					<p>
						Use <strong>Configure</strong> to customize this node. Update each one as you go, then review
						and launch when ready.
					</p>
					<button
						className="site-btn border-btn gray v2"
						onClick={(e) => {
							e.stopPropagation();
							hasDismissedNote = true;
							setShowNote(false);
						}}
					>
						Got it
					</button>
				</div>
			)}
		</>
	);
};

export default TextNode;
