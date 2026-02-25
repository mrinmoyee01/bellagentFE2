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
		<Dialog
			open={open}
			onClose={onCancel}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "440px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogContent>
				{/* If description is simple text, use Typography (renders <p> by default).
            If description is JSX (may contain <div> etc.), render it inside Box (a div). */}
				<div className="flex flex-col items-center text-center py-6">
					<span className="inline-flex justify-center items-center bg-[#fff2e6] dark:bg-[#dc6803]/25 w-25 h-25 rounded-full mb-5">
						<img src="/images/icons/warning-icon.svg" alt="" className="w-13 h-auto" />
					</span>
					<h2 className="text-[22px] leading-[28px] font-semibold">{title}</h2>
					{isSimpleString ? (
						<span className="mt-2">{description}</span>
					) : (
						<span className="mt-2">{description}</span>
					)}

					<div className="flex items-center gap-3 w-full mt-6">
						<button
							onClick={onCancel}
							disabled={loading}
							className="site-btn border-btn gray w-full flex-1"
						>
							{cancelText}
						</button>
						<button onClick={onConfirm} disabled={loading} className="site-btn w-full flex-1">
							{loading ? "Deleting…" : confirmText}
						</button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
