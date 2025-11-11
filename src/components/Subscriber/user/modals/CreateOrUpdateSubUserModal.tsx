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

	// 🔹 Strict phone validation
	const validatePhone = (v: string) => {
		const raw = v.trim();

		// Optional field: empty = valid
		if (!raw) {
			setPhoneError("");
			return true;
		}

		// 1️⃣ Check for any letters
		if (/[A-Za-z]/.test(raw)) {
			setPhoneError("Enter a valid phone number");
			return false;
		}

		// 2️⃣ Allow only digits, +, spaces, dashes, parentheses
		if (!/^[+\d\s\-()]+$/.test(raw)) {
			setPhoneError("Enter a valid phone number");
			return false;
		}

		// 3️⃣ Remove spaces, dashes, parentheses for length check
		const cleaned = raw.replace(/[\s\-()]/g, "");

		// 4️⃣ Final pattern: optional +, 7–15 digits
		if (/^\+?\d{7,15}$/.test(cleaned)) {
			setPhoneError("");
			return true;
		}

		setPhoneError("Enter a valid phone number");
		return false;
	};

	const canSubmit = useMemo(() => {
		const phoneValid = validatePhone(phone);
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
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
			<DialogTitle>{isEdit ? "Update Sub User" : "Create Sub User"}</DialogTitle>
			<DialogContent dividers>
				<div className="grid grid-cols-1 gap-4 py-1">
					<TextField
						label="Full name"
						value={fullName}
						onChange={(e) => setFullName(e.target.value)}
						fullWidth
					/>
					<TextField
						label="Email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						fullWidth
						disabled={isEdit}
					/>
					{!isEdit && (
						<TextField
							label="Password"
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							fullWidth
						/>
					)}
					<TextField
						label="Phone (optional)"
						value={phone}
						onChange={(e) => setPhone(e.target.value)}
						onBlur={(e) => validatePhone(e.target.value)} // 🔹 Validate on blur
						error={!!phoneError}
						helperText={phoneError}
						fullWidth
					/>

					<FormControl fullWidth required>
						<InputLabel id="role-label" required>
							Role
						</InputLabel>
						<Select
							labelId="role-label"
							label="Role"
							value={roleId}
							onChange={(e) => setRoleId(String(e.target.value))}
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
				<div className="flex flex-wrap gap-4 justify-center items-center w-full">
					<button
						className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer"
						onClick={onClose}
						disabled={!!loading}
					>
						Cancel
					</button>
					<button
						className="w-auto py-2 px-4 ml-auto min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition duration-300 cursor-pointer outline-none"
						onClick={handleSubmit}
						disabled={!canSubmit || !!loading}
					>
						{loading ? "Saving…" : "Save"}
					</button>
				</div>
			</DialogActions>
		</Dialog>
	);
};

export default CreateOrUpdateSubUserModal;
