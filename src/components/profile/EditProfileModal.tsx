import { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from "@mui/material";

export type User = any; // replace with correct User type import if available

type EditProfileModalProps = {
	open: boolean;
	onClose: () => void;
	user: User | null;
	onSave: (payload: { fullName: string; phone: string }) => Promise<void> | void;
};

export default function EditProfileModal({ open, onClose, user, onSave }: EditProfileModalProps) {
	// Local form state to keep this component self-contained
	const [fullName, setFullName] = useState("");
	const [phone, setPhone] = useState("");
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		if (user) {
			setFullName(user.fullName || "");
			setPhone(user.phone || "");
		} else {
			setFullName("");
			setPhone("");
		}
	}, [user, open]);

	const handleSave = async () => {
		try {
			setSaving(true);
			await onSave({ fullName: fullName.trim(), phone: phone.trim() });
			onClose();
		} catch (err) {
			// You may prefer toast or in-modal error display
			console.error("Failed to save profile", err);
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
			<DialogTitle>Edit Profile</DialogTitle>
			<DialogContent>
				<Box component="form" noValidate autoComplete="off" sx={{ display: "grid", gap: 2, pt: 1 }}>
					<TextField
						label="Full Name"
						value={fullName}
						onChange={(e) => setFullName(e.target.value)}
						fullWidth
						variant="outlined"
						inputProps={{ maxLength: 128 }}
					/>
					<TextField
						label="Phone"
						value={phone}
						onChange={(e) => setPhone(e.target.value)}
						fullWidth
						variant="outlined"
						inputProps={{ maxLength: 32 }}
					/>
				</Box>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose} disabled={saving}>
					Cancel
				</Button>
				<Button onClick={handleSave} variant="contained" disabled={saving}>
					{saving ? "Saving..." : "Save Changes"}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
