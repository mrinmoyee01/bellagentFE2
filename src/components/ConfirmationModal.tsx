import { type ReactNode } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { X } from "lucide-react";

interface ConfirmationDialogProps {
	open: boolean;
	title: string;
	description: ReactNode;
	confirmText?: string;
	cancelText?: string;
	loading?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
}

export const ConfirmationModal = ({
	open,
	title,
	description,
	confirmText = "Delete",
	cancelText = "Cancel",
	loading = false,
	onConfirm,
	onCancel,
}: ConfirmationDialogProps) => {
	const isSimpleString = typeof description === "string" || typeof description === "number";

	return (
		<Dialog
			open={open}
			onClose={onCancel}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "570px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="flex items-center justify-between !py-5">
				<div className="flex items-center gap-3">{title}</div>
				<button
					onClick={onCancel}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>
			<DialogContent dividers className="!py-7">
				{/* If description is simple text, use Typography (renders <p> by default).
            If description is JSX (may contain <div> etc.), render it inside Box (a div). */}
				{isSimpleString ? (
					<span className="mt-2 text-md text-gray-600 dark:text-gray-200">{description}</span>
				) : (
					<span className="mt-2 text-md text-gray-600 dark:text-gray-200">{description}</span>
				)}
			</DialogContent>
			<DialogActions className="!py-5">
				<div className="flex items-center justify-center gap-3 w-ful">
					<button onClick={onCancel} disabled={loading} className="site-btn border-btn gray v2 md">
						{cancelText}
					</button>
					<button onClick={onConfirm} disabled={loading} className="site-btn danger md">
						{loading ? "Deleting…" : confirmText}
					</button>
				</div>
			</DialogActions>
		</Dialog>
	);
};
