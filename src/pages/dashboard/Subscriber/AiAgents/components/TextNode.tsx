import { Position, Handle } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useRef, useState } from "react";

// import { useThreeDotTrigger } from "../hooks/useThreeDotTrigger";
import { useClickAway } from "../hooks/useClickAway";

import { NODE_STATUS } from "@/helpers/constants";

// interface DropdownOption {
//   label: string;
//   onClick: () => void;
// }

let hasDismissedNote = false;

const TextNode = ({ id, data, className }: any) => {
	//   const TriggerThreeDots = useThreeDotTrigger(() => data.onThreeDots?.(id));
	const [open, setOpen] = useState(false);
	const [showNote, setShowNote] = useState(!hasDismissedNote);

	//   const handleThreeDots = () => setOpen((prev) => !prev);
	//   const OpenOptions = useThreeDotTrigger(handleThreeDots);

	const wrapperRef = useRef<HTMLDivElement>(null);

	useClickAway(wrapperRef, () => open && setOpen(false));

	return (
		<>
			<div
				ref={wrapperRef}
				className={`node-box ${data.status === NODE_STATUS.COMPLETED ? "!border-green-300" : ""} ${className ?? ""}`}
			>
				{/* Three dots */}
				{/* <div className="absolute top-2 right-2">
			<button className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
			{data.dropdownOptions?.length > 0 ? OpenOptions : TriggerThreeDots}
			</button>

			{open && (
			<div className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-500 rounded shadow z-10 right-0 top-8 min-w-36">
				{data.dropdownOptions?.map((opt: DropdownOption) => (
				<div
					key={opt.label}
					onClick={() => {
					opt.onClick();
					setOpen(false);
					}}
					className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
				>
					{opt.label}
				</div>
				))}
			</div>
			)}
		</div> */}
				<div>
					{/* Title */}
					<span className="node-tl">{data.label}</span>

					{/* Subtitle */}
					{data.subtitle && <p className="node-sm-txt">{data.subtitle}</p>}
				</div>
				<div className="node-foot">
					{/* Detect preview node */}
					{(() => {
						const isPreviewNode = data.label === "Preview and test";
						const btnText = isPreviewNode ? "Preview" : data.buttonLabel || "Configure";

						return (
							<button
								onClick={(e) => {
									e.stopPropagation(); // ← this stops node-click propagation
									data.onThreeDots?.(id);
								}}
								className="site-btn border-btn gray sm"
							>
								{btnText}
							</button>
						);
					})()}

					{/* Completed Checkmark */}
					{data.status === NODE_STATUS.COMPLETED && (
						<img src="/images/icons/check-circle.svg" alt="completed" className="h-6 w-auto" />
					)}
				</div>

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
			{showNote && (
				<div className="node-note" onClick={(e) => e.stopPropagation()}>
					<span className="arrow">&nbsp;</span>
					{/* <h3>We recommend starting here</h3> */}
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
