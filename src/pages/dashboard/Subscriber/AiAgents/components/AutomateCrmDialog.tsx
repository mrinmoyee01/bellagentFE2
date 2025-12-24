import React, { useEffect, useState } from "react";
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
	selectedCRM?: string;
}

export const AutomateCrmDialog: React.FC<AutomateCrmDialogProps> = ({
	open,
	onClose,
	onSubmit,
	options,
	selectedCRM,
}) => {
	const [value, setValue] = useState("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!open) return;

		if (selectedCRM && options.some((o) => o.value === selectedCRM)) {
			setValue(selectedCRM);
		} else {
			setValue("");
		}
	}, [open, selectedCRM, options]);

	const handleChange = (e: SelectChangeEvent<string>) => {
		setValue(e.target.value);
	};

	const handleSubmit = async () => {
		if (!value) {
			return;
		}
		setLoading(true);
		try {
			onSubmit(value);
		} finally {
			setLoading(false);
		}
	};

	return (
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
							renderValue={(val) => {
								if (!val) return "Select a database";

								const selected = options.find((o) => o.value === val);

								if (!selected) {
									return "Select a database";
								}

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
									value={opt.value}
									className="flex items-center gap-2 !text-[15px] !text-gray-900 dark:!text-white !font-semibold !px-4 !py-2.5"
								>
									<img src={opt.img} alt={opt.label} className="w-5 h-auto" />
									{opt.label}
								</MenuItem>
							))}
						</Select>
					</div>
				</div>
				<div className="flex gap-4 items-center justify-end">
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
						className={`site-btn md ${loading ? "loading" : "border-btn gray v2"}`}
						disabled={loading}
					>
						{loading ? (
							<>
								{" "}
								<CircularProgress size={20} color="inherit" /> Wait...{" "}
							</>
						) : (
							"Skip for Now"
						)}
					</button>
					{!loading && (
						<button
							type="button"
							className="site-btn md"
							onClick={handleSubmit}
							disabled={!value || loading}
						>
							{loading && <CircularProgress size={20} color="inherit" />}
							Connect Database
						</button>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
};
