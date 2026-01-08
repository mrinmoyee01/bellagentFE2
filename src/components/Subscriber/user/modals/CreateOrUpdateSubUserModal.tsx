import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	TextField,
	FormControl,
	Select,
	MenuItem,
} from "@mui/material";
import React, { useEffect, useMemo, useState } from "react";

import type { CreateSubUserRequest, UpdateSubUserRequest, SubUserRow } from "@/types/userDataTypes";

type RoleSlim = { id: string; name: string; slug?: string };

interface Props {
	open: boolean;
	onClose: () => void;
	initial?: SubUserRow | null;
	roles: RoleSlim[];
	loading?: boolean;
	onSave: (
		payload: (CreateSubUserRequest & { id?: string }) | (UpdateSubUserRequest & { id?: string })
	) => void | Promise<void>;
}

const CreateOrUpdateSubUserModal: React.FC<Props> = ({ open, onClose, initial, roles, loading, onSave }) => {
	const isEdit = Boolean(initial?.profileId);

	// Removed phone, phoneError, password states
	const [fullName, setFullName] = useState("");
	const [email, setEmail] = useState("");
	const [roleId, setRoleId] = useState("");

	useEffect(() => {
		if (!open) return;
		if (initial) {
			setFullName(initial.user?.fullName || "");
			setEmail(initial.user?.email || "");
			setEmail(initial.user?.email || "");
			setRoleId(initial.role?.id ?? "");
		} else {
			setFullName("");
			setEmail("");
			setRoleId("");
		}
	}, [open, initial?.profileId]);

	// Removed handlePhoneValidation

	const canSubmit = useMemo(() => {
		// Role is now optional, so we just need name and email
		return !!fullName && !!email;
	}, [fullName, email]);

	const handleSubmit = async () => {
		if (!canSubmit) return;

		if (isEdit && initial) {
			const payload: UpdateSubUserRequest & { id: string } = {
				id: initial.profileId,
				fullName: fullName || undefined,
				email: email || undefined,
				roleId: roleId || undefined,
			};
			await onSave(payload);
			onClose();
			return;
		}

		const payload: CreateSubUserRequest = {
			fullName,
			email,
			roleId: roleId || undefined,
		};
		await onSave(payload);
		onClose();
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "670px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>{isEdit ? "Update Member" : "Invite Member"}</DialogTitle>
			<DialogContent dividers>
				<div className="grid grid-cols-1 gap-4 py-1">
					<div>
						<label htmlFor="" className="field-label">
							Full name
						</label>
						<TextField
							placeholder="Full name"
							value={fullName}
							onChange={(e) => setFullName(e.target.value)}
							fullWidth
							className="field"
						/>
					</div>
					<div>
						<label htmlFor="" className="field-label">
							Email
						</label>
						<TextField
							placeholder="Email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							fullWidth
							className="field"
							disabled={isEdit}
						/>
					</div>
					{/* Removed Password and Phone fields */}

					<FormControl fullWidth>
						<label htmlFor="" id="role-label" className="field-label">
							Role (Optional)
						</label>
						<Select
							labelId="role-label"
							// label="Role"
							value={roleId}
							onChange={(e) => setRoleId(String(e.target.value))}
							className="field"
						>
							{roles.map((r) => (
								<MenuItem key={r.id} value={r.id}>
									{r.name}
								</MenuItem>
							))}
						</Select>
					</FormControl>
				</div>
			</DialogContent>
			<DialogActions className="!px-6 !py-3">
				<div className="flex flex-wrap gap-3 justify-between items-center w-full">
					<button className="cancel-btn" onClick={onClose} disabled={!!loading}>
						Cancel
					</button>
					<button className="site-btn" onClick={handleSubmit} disabled={!canSubmit || !!loading}>
						{loading ? "Saving…" : "Save"}
					</button>
				</div>
			</DialogActions>
		</Dialog>
	);
};

export default CreateOrUpdateSubUserModal;
