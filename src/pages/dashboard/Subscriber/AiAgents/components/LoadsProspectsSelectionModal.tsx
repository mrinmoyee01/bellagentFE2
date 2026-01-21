import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";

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

const schema = z.object({
	selected: z.enum(["UPLOAD", "PASTE", "MANUAL"], {
		errorMap: () => ({ message: "Please select an option to proceed" }),
	}),
});

type FormValues = z.infer<typeof schema>;

const LoadsProspectsSelectionModal = ({ open, onClose, onSelect }: LoadsProspectsSelectionModalProps) => {
	const {
		setValue,
		watch,
		handleSubmit,
		formState: { errors },
		reset,
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: {
			selected: undefined,
		},
	});

	const selected = watch("selected");

	useEffect(() => {
		if (open) {
			reset({ selected: undefined });
		}
	}, [open, reset]);

	const onSubmit = (data: FormValues) => {
		onSelect(data.selected);
	};

	if (!open) return null;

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
			<DialogTitle>Connect</DialogTitle>
			<DialogContent>
				<form onSubmit={handleSubmit(onSubmit)}>
					<span className="block mb-3 text-gray-600 dark:text-gray-300">
						Link your existing customer or lead database for direct syncing or skip to use Bellagent’s
						built-in storage.
					</span>

					<div className="mb-4 min-h-50">
						<div className="select-option-img">
							<SelectMenu
								selected={selected || ""}
								setSelected={(key) => setValue("selected", key, { shouldValidate: true })}
								options={OPTIONS}
								error={errors.selected?.message}
							/>
						</div>
						{errors.selected && (
							<p className="text-red-500 text-sm mt-2 font-medium">{errors.selected.message}</p>
						)}
					</div>

					<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end mt-8">
						<button type="button" className="site-btn border-btn gray v2 md danger" onClick={onClose}>
							Cancel
						</button>

						<button
							type="submit"
							className={`site-btn md ${!selected ? "opacity-50 cursor-not-allowed" : ""}`}
							disabled={!selected}
						>
							Next
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};

interface SelectMenuProps {
	selected: ProspectOption | "";
	setSelected: (key: ProspectOption) => void;
	options: { key: ProspectOption; label: string; icon: React.ReactNode }[];
	error?: string;
}

const SelectMenu = ({ selected, setSelected, options, error }: SelectMenuProps) => {
	const [open, setOpen] = useState(false);

	return (
		<div className="relative">
			<div
				className={`field flex flex-wrap align-center !pr-8.5 relative cursor-pointer ${
					error ? "!border-red-500" : ""
				}`}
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
				<div className="absolute top-full left-0 right-0 border border-gray-300 dark:border-[#BABABA] rounded-[6px] shadow-md z-50 bg-white dark:bg-[#1e1e1e] mt-1 overflow-hidden">
					{options.map((opt) => (
						<div
							key={opt.key}
							className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-3 text-sm font-medium dark:text-gray-200"
							onClick={() => {
								setSelected(opt.key);
								setOpen(false);
							}}
						>
							<div className="w-5 h-5 flex items-center justify-center [&_img]:w-full [&_img]:h-auto dark:[&_img]:filter dark:[&_img]:brightness-0 dark:[&_img]:invert">
								{opt.icon}
							</div>
							{opt.label}
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default LoadsProspectsSelectionModal;
