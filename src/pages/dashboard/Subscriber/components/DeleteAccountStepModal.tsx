import {
	CircularProgress,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	IconButton,
	TextField,
	Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const DeleteAccountStepModal = (props: any) => {
	const {
		open,
		handleClose,
		step,
		reason,
		reasonError,
		setReason,
		password,
		setPassword,
		handleNext,
		handleDeleteDryRun,
		isDeleteLoad,
	} = props;
	return (
		<Dialog
			open={open}
			onClose={handleClose}
			fullWidth
			maxWidth="sm"
			PaperProps={{ sx: { width: "100%", maxWidth: 440, borderRadius: 2 } }}
		>
			<DialogTitle className="with-close">
				{step === "reason" ? "Why are you deleting your account?" : "Confirm with password"}
				<IconButton aria-label="close" onClick={handleClose} className="absolute top-0 right-0">
					<CloseIcon className="dark:text-white" />
				</IconButton>
			</DialogTitle>

			<DialogContent dividers>
				{step === "reason" ? (
					<TextField
						fullWidth
						label="Reason"
						value={reason}
						onChange={(e) => setReason(e.target.value)}
						margin="normal"
						error={reasonError}
						helperText={reasonError ? "Please provide a reason." : ""}
					/>
				) : (
					<TextField
						fullWidth
						label="Password"
						type="password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						margin="normal"
					/>
				)}
				<div className="flex items-center justify-between gap-3 pt-4 mt-6 border-t border-gray-200 dark:border-gray-700">
					<button
						onClick={handleClose}
						className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold text-center cursor-pointer"
					>
						Cancel
					</button>

					{step === "reason" ? (
						<button
							onClick={handleNext}
							className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 min-h-11 sm:min-w-25 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition text-center cursor-pointer outline-none"
						>
							Next
						</button>
					) : (
						<button
							onClick={handleDeleteDryRun}
							className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 min-h-11 sm:min-w-25 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition text-center cursor-pointer outline-none"
							disabled={isDeleteLoad}
						>
							Delete
							{isDeleteLoad && (
								<CircularProgress
									size={18}
									sx={{ marginLeft: 1, color: "white" }} // spacing + white color
								/>
							)}
						</button>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default DeleteAccountStepModal;
