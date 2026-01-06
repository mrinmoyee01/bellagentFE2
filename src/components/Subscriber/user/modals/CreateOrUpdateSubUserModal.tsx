import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	TextField,
	FormControl,
	InputLabel,
	Select,
	MenuItem,
} from "@mui/material";
import React, { useEffect, useMemo, useState } from "react";

import { validatePhoneNumber } from "@/utils/phoneValidation"; // ✅ imported helper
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

	const [fullName, setFullName] = useState("");
	const [email, setEmail] = useState("");
	const [phone, setPhone] = useState("");
	const [phoneError, setPhoneError] = useState("");
	const [password, setPassword] = useState("");
	const [roleId, setRoleId] = useState("");

	useEffect(() => {
		if (!open) return;
		if (initial) {
			setFullName(initial.user?.fullName || "");
			setEmail(initial.user?.email || "");
			setPhone(initial.user?.phone || "");
			setPassword("");
			setRoleId(initial.role?.id ?? "");
			setPhoneError("");
		} else {
			setFullName("");
			setEmail("");
			setPhone("");
			setPassword("");
			setRoleId("");
			setPhoneError("");
		}
	}, [open, initial?.profileId]);

	// ✅ Use common helper
	const handlePhoneValidation = (value: string) => {
		const result = validatePhoneNumber(value);
		if (!result.isValid) {
			setPhoneError(result.error || "Invalid phone number");
			return false;
		}
		setPhoneError("");
		return true;
	};

	const canSubmit = useMemo(() => {
		const phoneValid = handlePhoneValidation(phone);
		if (isEdit) {
			return !!fullName && !!email && !!roleId && phoneValid;
		}
		return !!fullName && !!email && !!password && !!roleId && phoneValid;
	}, [isEdit, fullName, email, password, roleId, phone]);

	const handleSubmit = async () => {
		if (!canSubmit) return;

		if (isEdit && initial) {
			const payload: UpdateSubUserRequest & { id: string } = {
				id: initial.profileId,
				fullName: fullName || undefined,
				email: email || undefined,
				phone: phone || undefined,
				roleId: roleId,
			};
			await onSave(payload);
			onClose();
			return;
		}

		const payload: CreateSubUserRequest = {
			fullName,
			email,
			password,
			phone: phone || undefined,
			roleId: roleId,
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
					{!isEdit && (
						<div>
							<label htmlFor="" className="field-label">
								Password
							</label>
							<TextField
								placeholder="Password"
								type="password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								fullWidth
								className="field"
							/>
						</div>
					)}
					<div>
						<label htmlFor="" className="field-label">
							Phone (optional)
						</label>
						<TextField
							placeholder="+91 8327285867 / +1 (202) 555-0173"
							value={phone}
							onChange={(e) => setPhone(e.target.value)}
							onBlur={(e) => handlePhoneValidation(e.target.value)} // Validate on blur
							error={!!phoneError}
							helperText={
								phoneError || "Accepted formats: +91 8327285867, +91-9876543210, +1 (202) 555-0173"
							}
							fullWidth
							className="field"
						/>
					</div>

					<FormControl fullWidth required>
						<label htmlFor="" id="role-label" className="field-label required">
							Role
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
