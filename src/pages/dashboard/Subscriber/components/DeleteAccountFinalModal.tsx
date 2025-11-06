import {
	CircularProgress,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	DialogContentText,
	Button,
} from "@mui/material";

const DeleteAccountFinalModal = (props: any) => {
	const { openConfirmDialog, setOpenConfirmDialog, deleteInfo, handleFinalDelete, isDelete } = props;
	return (
		<Dialog
			open={openConfirmDialog}
			onClose={(reason) => {
				if (reason !== "backdropClick" && reason !== "escapeKeyDown") {
					setOpenConfirmDialog(false);
				}
			}}
			disableEscapeKeyDown
		>
			<DialogTitle fontWeight="bold" color="error">
				Are you absolutely sure?
			</DialogTitle>

			<DialogContent dividers>
				<DialogContentText component="div">
					<span className="text-gray-900 dark:text-white font-semibold">If you delete your account:</span>
					<ul className="list-disc text-gray-800 dark:text-gray-300 pl-7 mt-4 text-[14px] leading-[18px]">
						<li className="mt-2">Your profile will be deleted</li>
						<li className="mt-2">
							<strong className="text-[16px]">{deleteInfo?.agentsCount ?? 0}</strong> agents will be
							removed
						</li>
						<li className="mt-2">Associated users will also be removed</li>
					</ul>
				</DialogContentText>
			</DialogContent>

			<DialogActions className="flex !justify-between !p-4 !pb-5">
				<button
					onClick={() => setOpenConfirmDialog(false)}
					className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold text-center cursor-pointer"
				>
					Cancel
				</button>
				<button
					onClick={handleFinalDelete}
					disabled={isDelete}
					className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 min-h-11 sm:min-w-25 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition text-center cursor-pointer outline-none"
				>
					Confirm Delete
					{isDelete && <CircularProgress size={18} sx={{ ml: 1, color: "white" }} />}
				</button>
			</DialogActions>
		</Dialog>
	);
};

export default DeleteAccountFinalModal;
