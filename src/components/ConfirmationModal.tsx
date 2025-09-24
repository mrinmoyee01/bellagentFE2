import { type ReactNode } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Typography, Box } from "@mui/material";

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
	confirmText = "Confirm",
	cancelText = "Cancel",
	loading = false,
	onConfirm,
	onCancel,
}: ConfirmationDialogProps) => {
	const isSimpleString = typeof description === "string" || typeof description === "number";

	return (
		<Dialog open={open} onClose={onCancel} PaperProps={{ sx: { width: "100%", maxWidth: 328, borderRadius: 2 } }}>
			<DialogTitle>{title}</DialogTitle>
			<DialogContent dividers>
				{/* If description is simple text, use Typography (renders <p> by default).
            If description is JSX (may contain <div> etc.), render it inside Box (a div). */}
				{isSimpleString ? (
					<Typography className="text-gray-600 dark:text-gray-200 text-center">{description}</Typography>
				) : (
					<Box className="text-gray-600 dark:text-gray-200 text-center">{description}</Box>
				)}
			</DialogContent>

			<DialogActions className="flex !justify-center !p-4 !pb-5">
				<button
					onClick={onCancel}
					disabled={loading}
					className="py-1 px-3 min-h-9 bg-error-700 hover:bg-[var(--error-600)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					{cancelText}
				</button>
				<button
					onClick={onConfirm}
					disabled={loading}
					className="py-1 px-3 min-h-9 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					{loading ? "Deleting…" : confirmText}
				</button>
			</DialogActions>
		</Dialog>
	);
};
