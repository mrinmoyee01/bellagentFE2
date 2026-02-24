import { Dialog, DialogTitle, DialogContent, DialogActions, Typography } from "@mui/material";

interface SessionOverrideModalProps {
	open: boolean;
	loading?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
}

export const SessionOverrideModal = ({ open, loading = false, onConfirm, onCancel }: SessionOverrideModalProps) => {
	return (
		<Dialog
			open={open}
			onClose={!loading ? onCancel : undefined}
			PaperProps={{ sx: { width: "100%", maxWidth: 400, borderRadius: 2 } }}
		>
			<DialogTitle className="text-gray-900 dark:text-white font-semibold text-center mt-2">
				Active Session Detected
			</DialogTitle>
			<DialogContent>
				<Typography className="text-gray-600 dark:text-gray-200 text-center mt-2">
					Your account is already active on another device.
					<br />
					<br />
					Do you want to continue and log out the previous session?
				</Typography>
			</DialogContent>

			<DialogActions className="flex justify-center gap-4 p-4 pb-6 px-6">
				<button
					onClick={onCancel}
					disabled={loading}
					className="flex-1 py-2 px-4 min-h-11 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-[8px] transition cursor-pointer outline-none"
				>
					Cancel
				</button>
				<button
					onClick={onConfirm}
					disabled={loading}
					className="flex-1 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none flex items-center justify-center gap-2"
				>
					{loading && (
						<div className="inline-flex w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
					)}
					{loading ? "Continuing…" : "Yes, Continue"}
				</button>
			</DialogActions>
		</Dialog>
	);
};
