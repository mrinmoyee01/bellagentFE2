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
		<Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
			<DialogTitle>
				{step === "reason" ? "Why are you deleting your account?" : "Confirm with password"}
				<IconButton aria-label="close" onClick={handleClose} sx={{ position: "absolute", right: 8, top: 8 }}>
					<CloseIcon />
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
			</DialogContent>

			<DialogActions>
				<Button onClick={handleClose}>Cancel</Button>
				{step === "reason" ? (
					<Button onClick={handleNext} variant="contained" color="primary">
						Next
					</Button>
				) : (
					<Button onClick={handleDeleteDryRun} color="error" variant="contained" disabled={isDeleteLoad}>
						Delete
						{isDeleteLoad && (
							<CircularProgress
								size={18}
								sx={{ marginLeft: 1, color: "white" }} // spacing + white color
							/>
						)}
					</Button>
				)}
			</DialogActions>
		</Dialog>
	);
};

export default DeleteAccountStepModal;
