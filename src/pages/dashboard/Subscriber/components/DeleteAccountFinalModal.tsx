import {
	CircularProgress,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	DialogContentText,
	Button,
} from "@mui/material";

//TE R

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
					If you delete your account:
					<ul style={{ marginTop: 8, paddingLeft: 20 }}>
						<li>Your profile will be deleted</li>
						<li>
							<b>{deleteInfo?.agentsCount ?? 0}</b> agents will be removed
						</li>
						<li>Associated users will also be removed</li>
					</ul>
				</DialogContentText>
			</DialogContent>

			<DialogActions sx={{ px: 3, pb: 2 }}>
				<Button onClick={() => setOpenConfirmDialog(false)} variant="outlined" color="inherit">
					Cancel
				</Button>
				<Button onClick={handleFinalDelete} color="error" variant="contained" disabled={isDelete}>
					Confirm Delete
					{isDelete && <CircularProgress size={18} sx={{ ml: 1, color: "white" }} />}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default DeleteAccountFinalModal;
