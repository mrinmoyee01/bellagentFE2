import React, { useState } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	Select,
	MenuItem,
	type SelectChangeEvent,
	CircularProgress,
} from "@mui/material";

export interface AutomateCrmDialogProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (crmId: string) => void;
	/** supply your CRM options with labels & images */
	options: { value: string; label: string; id: string; img?: string; icon?: "doc" | "db" }[];
}

export const AutomateCrmDialog: React.FC<AutomateCrmDialogProps> = ({ open, onClose, onSubmit, options }) => {
	const [value, setValue] = useState("");
	const [loading, setLoading] = useState(false);

	const handleChange = (e: SelectChangeEvent<string>) => {
		setValue(e.target.value);
	};

	const handleSubmit = async () => {
		if (!value) {
			return;
		}
		setLoading(true);
		try {
			await onSubmit(value);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog
			open={open}
			onClose={loading ? undefined : onClose}
			disableEscapeKeyDown={loading}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>Connect Your Database</DialogTitle>
			<DialogContent>
				<span className="block mb-3">
					Link your existing customer or lead database for direct syncing or skip to use Bellagent’s built-in
					storage.
				</span>
				<div className="mb-4">
					{/* <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">CRM</label> */}
					<div className="select-option-img">
						<Select
							fullWidth
							value={value}
							onChange={handleChange}
							displayEmpty
							disabled={loading}
							renderValue={(val) => {
								if (!val) return "Select a database";
								const selected = options.find((o) => o.id === val)!;
								return (
									<div className="flex items-center gap-2 text-sm text-gray-700 dark:text-white font-medium h-full">
										<img src={selected.img} alt={selected.label} className="w-5 h-auto" />
										{selected.label}
									</div>
								);
							}}
						>
							{options.map((opt) => (
								<MenuItem
									key={opt.id}
									value={opt.id}
									className="flex items-center gap-2 !text-[15px] !text-gray-900 dark:!text-white !font-semibold !px-4 !py-2.5"
								>
									<img src={opt.img} alt={opt.label} className="w-5 h-auto" />
									{opt.label}
								</MenuItem>
							))}
						</Select>
					</div>
				</div>
				{loading ? (
					<div className="flex justify-center items-center py-4">
						<CircularProgress size={32} />
					</div>
				) : (
					<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end">
						<button
							type="button"
							className="site-btn md"
							onClick={handleSubmit}
							disabled={!value || loading}
						>
							Connect Database
						</button>
						<button
							type="button"
							onClick={async () => {
								setLoading(true);
								try {
									await onSubmit("no-crm");
								} finally {
									setLoading(false);
								}
							}}
							className="site-btn md border-btn gray v2"
							disabled={loading}
						>
							Skip for Now
						</button>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
};
