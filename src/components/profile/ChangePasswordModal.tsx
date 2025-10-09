import { useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from "@mui/material";

type ChangePasswordModalProps = {
	open: boolean;
	onClose: () => void;
	onChangePassword: (payload: { currentPassword: string; newPassword: string }) => Promise<void> | void;
};

export default function ChangePasswordModal({ open, onClose, onChangePassword }: ChangePasswordModalProps) {
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async () => {
		setError(null);
		if (newPassword !== confirmPassword) {
			setError("New password and confirmation do not match.");
			return;
		}
		if (!newPassword || newPassword.length < 8) {
			setError("New password must be at least 8 characters long.");
			return;
		}

		try {
			setLoading(true);
			await onChangePassword({ currentPassword, newPassword });
			onClose();
			// Optionally clear fields
			setCurrentPassword("");
			setNewPassword("");
			setConfirmPassword("");
		} catch (err: any) {
			setError(err?.message || "Failed to change password");
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
			<DialogTitle>Change Password</DialogTitle>
			<DialogContent>
				<Box sx={{ display: "grid", gap: 2, pt: 1 }}>
					<TextField
						label="Current Password"
						type="password"
						value={currentPassword}
						onChange={(e) => setCurrentPassword(e.target.value)}
						fullWidth
						variant="outlined"
					/>
					<TextField
						label="New Password"
						type="password"
						value={newPassword}
						onChange={(e) => setNewPassword(e.target.value)}
						fullWidth
						variant="outlined"
						helperText="Minimum 8 characters"
					/>
					<TextField
						label="Confirm New Password"
						type="password"
						value={confirmPassword}
						onChange={(e) => setConfirmPassword(e.target.value)}
						fullWidth
						variant="outlined"
					/>
					{error && <div style={{ color: "red", fontSize: 13 }}>{error}</div>}
				</Box>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose} disabled={loading}>
					Cancel
				</Button>
				<Button onClick={handleSubmit} variant="contained" disabled={loading}>
					{loading ? "Saving..." : "Change Password"}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
