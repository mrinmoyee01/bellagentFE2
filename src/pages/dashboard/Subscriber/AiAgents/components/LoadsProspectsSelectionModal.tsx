import { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";

export type ProspectOption = "UPLOAD" | "PASTE" | "MANUAL";

interface LoadsProspectsSelectionModalProps {
	open: boolean;
	onClose: () => void;
	onSelect: (key: ProspectOption) => void;
}

const OPTIONS: { key: ProspectOption; label: string; icon: React.ReactNode }[] = [
	{ key: "UPLOAD", label: "Upload a file", icon: <img src="/images/icons/upload-icon.svg" alt="" /> },
	{ key: "PASTE", label: "Paste a link", icon: <img src="/images/icons/link-icon-dark.svg" alt="" /> },
	{ key: "MANUAL", label: "Manual Entry", icon: <img src="/images/icons/file-icon.svg" alt="" /> },
];

const LoadsProspectsSelectionModal = ({ open, onClose, onSelect }: LoadsProspectsSelectionModalProps) => {
	// ✅ Hooks MUST always be here at the top
	const [selected, setSelected] = useState<ProspectOption | "">("");

	// ❌ NO HOOKS BELOW THIS RETURN CHECK
	if (!open) return null;

	return (
		<>
			<Dialog
				open={open}
				onClose={onClose}
				PaperProps={{
					sx: {
						width: "100%",
						maxWidth: "1000px",
						borderRadius: "10px",
					},
				}}
			>
				<DialogTitle>Connect </DialogTitle>
				<DialogContent>
					<span className="block mb-3">
						Link your existing customer or lead database for direct syncing or skip to use Bellagent’s
						built-in storage.
					</span>
					<div className="mb-4 min-h-50">
						<div className="select-option-img">
							<SelectMenu selected={selected} setSelected={setSelected} options={OPTIONS} />
						</div>
					</div>
					<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end">
						<button className="site-btn border-btn gray v2 md danger" onClick={onClose}>
							Cancel
						</button>

						<button
							className="site-btn md"
							disabled={!selected}
							onClick={() => onSelect(selected as ProspectOption)}
						>
							Next
						</button>
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
};

interface SelectMenuProps {
	selected: ProspectOption | "";
	setSelected: (key: ProspectOption) => void;
	options: { key: ProspectOption; label: string; icon: React.ReactNode }[];
}

const SelectMenu = ({ selected, setSelected, options }: SelectMenuProps) => {
	const [open, setOpen] = useState(false);

	return (
		<div className="relative">
			<div
				className="field flex flex-wrap align-center !pr-8.5 relative cursor-pointer"
				onClick={() => setOpen(!open)}
			>
				<span className="leading-[26px] flex items-center w-full gap-2 [&_img]:h-5 [&_img]:w-auto dark:[&_img]:filter dark:[&_img]:brightness-0 dark:[&_img]:invert">
					{selected ? options.find((o) => o.key === selected)?.icon : ""}
					{selected ? options.find((o) => o.key === selected)?.label : "Select entry type"}
				</span>
				<svg
					className="w-8.5 h-8.5 absolute top-1/2 right-0 transform -translate-y-1/2 dark:fill-white"
					aria-hidden="true"
					viewBox="0 0 24 24"
					data-testid="ArrowDropDownIcon"
				>
					<path d="M7 10l5 5 5-5z"></path>
				</svg>
			</div>

			{open && (
				<div className="absolute top-full left-0 right-0 border border-gray-300 dark:border-[#BABABA] rounded-[6px] shadow-md z-50">
					{options.map((opt) => (
						<div
							key={opt.key}
							className="px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 first:rounded-[6px_6px_0_0] last:rounded-[0_0_6px_6px] text-sm leading-[20px] dark:[&_img]:filter dark:[&_img]:brightness-0 dark:[&_img]:invert"
							onClick={() => {
								setSelected(opt.key);
								setOpen(false);
							}}
						>
							{opt.icon}
							{opt.label}
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default LoadsProspectsSelectionModal;
