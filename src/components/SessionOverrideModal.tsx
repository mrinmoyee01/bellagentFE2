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
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "440px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogContent>
				<div className="flex flex-col items-center text-center py-6">
					<span className="inline-flex justify-center items-center bg-[#fff2e6] dark:bg-[#dc6803]/25 w-25 h-25 rounded-full mb-5">
						<img src="/images/icons/warning-icon.svg" alt="" className="w-13 h-auto" />
					</span>
					<h2 className="text-[22px] leading-[28px] font-semibold">Active Session Detected</h2>
					<span className="mt-2">Your account is already active on another device.</span>

					<div
						className="w-full mt-8 pt-8 relative 
					before:block before:w-50 before:h-0.25 before:absolute before:left-1/2 before:top-0 before:transform before:-translate-x-1/2 before:bg-gray-400 dark:before:bg-gray-500

					after:block after:w-3 after:h-3 after:rounded-full after:absolute after:left-1/2 after:-top-1.5 after:transform after:-translate-x-1/2 after:bg-white dark:after:bg-gray-800 after:border after:border-gray-400 dark:after:border-gray-500"
					></div>
					<span className="text-sm max-w-80">Do you want to continue and log out the previous session?</span>
					<div className="flex items-center gap-3 w-full mt-6">
						<button
							onClick={onCancel}
							disabled={loading}
							className="site-btn border-btn gray w-full flex-1"
						>
							No
						</button>
						<button onClick={onConfirm} disabled={loading} className="site-btn w-full flex-1">
							{loading && (
								<span className="inline-flex w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
							)}
							{loading ? "Continuing…" : "Yes"}
						</button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
