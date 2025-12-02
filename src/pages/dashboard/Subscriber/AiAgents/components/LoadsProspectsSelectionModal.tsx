import React, { useState } from "react";

export type ProspectOption = "UPLOAD" | "PASTE" | "MANUAL";

interface LoadsProspectsSelectionModalProps {
	open: boolean;
	onClose: () => void;
	onSelect: (key: ProspectOption) => void;
}

const OPTIONS: { key: ProspectOption; label: string; icon: string }[] = [
	{ key: "UPLOAD", label: "Upload a file", icon: "📤" },
	{ key: "PASTE", label: "Paste a link", icon: "🔗" },
	{ key: "MANUAL", label: "Manual Entry", icon: "📄" },
];

const LoadsProspectsSelectionModal = ({ open, onClose, onSelect }: LoadsProspectsSelectionModalProps) => {
	// ✅ Hooks MUST always be here at the top
	const [selected, setSelected] = useState<ProspectOption | "">("");

	// ❌ NO HOOKS BELOW THIS RETURN CHECK
	if (!open) return null;

	return (
		<div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
			<div className="bg-white rounded-xl w-[520px] p-6 shadow-lg">
				<h2 className="text-2xl font-semibold">Connect</h2>

				<p className="text-gray-600 mt-1">
					Link your existing customer or lead database for direct syncing or skip to use Bellagent’s built-in
					storage.
				</p>

				{/* Dropdown */}
				<div className="mt-4 border rounded-lg px-4 py-2 bg-gray-50">
					<SelectMenu selected={selected} setSelected={setSelected} options={OPTIONS} />
				</div>

				{/* Buttons */}
				<div className="flex justify-end gap-3 mt-6">
					<button className="px-4 py-2 bg-gray-200 rounded-lg" onClick={onClose}>
						Cancel
					</button>

					<button
						className="px-5 py-2 bg-purple-600 text-white rounded-lg disabled:opacity-50"
						disabled={!selected}
						onClick={() => onSelect(selected as ProspectOption)}
					>
						Next
					</button>
				</div>
			</div>
		</div>
	);
};

interface SelectMenuProps {
	selected: ProspectOption | "";
	setSelected: (key: ProspectOption) => void;
	options: { key: ProspectOption; label: string; icon: string }[];
}

const SelectMenu = ({ selected, setSelected, options }: SelectMenuProps) => {
	const [open, setOpen] = useState(false);

	return (
		<div className="relative">
			<div
				className="bg-white border rounded-lg px-4 py-2 flex justify-between items-center cursor-pointer"
				onClick={() => setOpen(!open)}
			>
				<span>{selected ? options.find((o) => o.key === selected)?.label : "Select a database"}</span>
				<span>▾</span>
			</div>

			{open && (
				<div className="absolute left-0 right-0 bg-white border rounded-lg shadow-md mt-1 z-50">
					{options.map((opt) => (
						<div
							key={opt.key}
							className="px-4 py-3 hover:bg-gray-100 cursor-pointer flex items-center gap-3"
							onClick={() => {
								setSelected(opt.key);
								setOpen(false);
							}}
						>
							<span>{opt.icon}</span>
							{opt.label}
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default LoadsProspectsSelectionModal;
