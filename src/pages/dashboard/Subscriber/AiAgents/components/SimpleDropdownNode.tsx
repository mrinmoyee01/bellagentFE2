import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NODE_STATUS } from "@/helpers/constants";
import { useClickAway } from "../../AiAgents/hooks/useClickAway";

type Option = {
	label: string;
	value: string;
	icon?: string | React.ReactNode;
	status?: string;
	onClick?: () => void; // optional, if provided
};

interface Props {
	label: string;
	value?: string;
	channelOptions: Option[];
	onChange?: (value: string, option?: Option) => void;
	status?: (typeof NODE_STATUS)[keyof typeof NODE_STATUS];
}

export const SimpleDropdownNode: React.FC<Props> = ({ label, value, channelOptions, onChange, status }) => {
	const [open, setOpen] = useState(false);
	const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
	const buttonRef = useRef<HTMLDivElement | null>(null);
	const dropdownRef = useRef<HTMLDivElement | null>(null);

	const selected = useMemo(() => channelOptions.find((o) => o.value === value), [channelOptions, value]);

	useClickAway(dropdownRef, () => setOpen(false));

	const toggle = () => {
		if (!buttonRef.current) return;
		const r = buttonRef.current.getBoundingClientRect();
		setDropdownPos({ top: r.bottom + 6 + window.scrollY, left: r.left + window.scrollX, width: r.width });
		setOpen((s) => !s);
	};

	const handleSelect = (val: string, opt: Option) => {
		setOpen(false);
		if (opt.onClick) opt.onClick();
		onChange?.(val, opt);
	};

	return (
		<div className="px-4 py-3 bg-[var(--background)] text-gray-900 dark:text-white rounded-lg border border-gray-300 dark:border-gray-600 min-w-[260px] shadow-sm">
			<div className="flex items-start justify-between gap-3">
				<div>
					<p className="text-sm font-semibold">{label}</p>
					<div
						ref={buttonRef}
						className="mt-2 flex items-center justify-between px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 cursor-pointer select-none"
						onClick={toggle}
					>
						<span className="flex items-center gap-2">
							{selected?.icon && typeof selected.icon === "string" ? (
								<img src={selected.icon} alt={selected.label} style={{ width: 16, height: 16 }} />
							) : (
								selected?.icon
							)}
							<span className="text-sm">{selected?.label || "Select Channel"}</span>
						</span>
						<span className="text-xs">▼</span>
					</div>
				</div>

				{/* status */}
				{status === NODE_STATUS.COMPLETED && (
					<span className="inline-flex items-center bg-success-700 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
						<img src="/images/icons/circle-check-icon.svg" alt="" className="w-4 mr-1" /> Completed
					</span>
				)}
				{status === NODE_STATUS.PENDING && (
					<span className="inline-flex items-center bg-warning-400 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
						<img src="/images/icons/info-white-icon.svg" alt="" className="w-4 mr-1" /> Pending
					</span>
				)}
			</div>

			{/* Dropdown */}
			{open &&
				createPortal(
					<div
						ref={dropdownRef}
						className="absolute bg-[var(--background)] rounded-[6px] border border-gray-300 dark:border-gray-600 z-[9999] min-w-[184px]"
						style={{ top: dropdownPos.top, left: dropdownPos.left, width: dropdownPos.width }}
					>
						{channelOptions.map((opt) => (
							<div
								key={opt.value}
								onClick={() => handleSelect(opt.value, opt)}
								className="flex items-center px-3 py-2 gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
							>
								{typeof opt.icon === "string" ? (
									<img src={opt.icon} alt={opt.label} style={{ width: 16, height: 16 }} />
								) : (
									opt.icon
								)}
								<span className="text-sm">{opt.label}</span>
							</div>
						))}
					</div>,
					document.body
				)}
		</div>
	);
};
