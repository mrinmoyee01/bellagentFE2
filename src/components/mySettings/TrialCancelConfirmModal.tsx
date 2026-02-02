import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { X } from "lucide-react";

interface TrialCancelConfirmModalProps {
	open: boolean;
	onClose: () => void;
	onUpgrade: () => void;
	onConfirm: () => void;
	isCancelling: boolean;
}

export default function TrialCancelConfirmModal({
	open,
	onClose,
	onUpgrade,
	onConfirm,
	isCancelling,
}: TrialCancelConfirmModalProps) {
	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="sm"
			fullWidth
			PaperProps={{
				sx: {
					borderRadius: "12px",
				},
			}}
		>
			<DialogTitle className="flex items-center justify-between !pb-2">
				<div className="flex items-center gap-3 text-lg font-semibold">Cancel Trial</div>

				<button
					onClick={onClose}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>

			<DialogContent className="space-y-5 text-gray-700 dark:text-gray-100">
				<p className="text-sm leading-5 text-gray-600 dark:text-gray-200">
					Your trial is about to end. Are you sure you want to cancel your trial?
				</p>

				<div className="flex flex-wrap justify-end gap-3 mt-10">
					<button onClick={onUpgrade} className="site-btn border-btn gray v2">
						Upgrade Instead
					</button>

					<button
						disabled={isCancelling}
						className={`site-btn danger ${isCancelling ? "disabled" : ""}`}
						onClick={onConfirm}
					>
						{isCancelling ? "Cancelling…" : "Confirm Cancel"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
