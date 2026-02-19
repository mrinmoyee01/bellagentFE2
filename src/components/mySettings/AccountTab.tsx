import { MenuItem, TextField } from "@mui/material";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

import ChangePasswordModal from "../profile/ChangePasswordModal";

import { useUpdateProfileMutation } from "@/store/api/authApi";
import type { iUser } from "@/types/authTypes";
import { useTheme } from "@/hooks/useTheme";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";

interface AccountTabProps {
	user: iUser;
}

const AccountTab: React.FC<AccountTabProps> = ({ user }) => {
	const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
	const [editMode, setEditMode] = useState(false);

	const { theme: appTheme, setTheme: setAppTheme } = useTheme();
	const { hasPermission } = usePermissions();

	// const canViewAccount = hasPermission(PERMISSION_SLUGS.PROFILE.VIEW);
	const canManageAccount = hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE);

	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");

	const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
	const appearanceValue = appTheme === "dark" ? "dark" : "light";

	// Initialize name fields
	useEffect(() => {
		const f = user?.fullName?.split(" ")?.[0] || "";
		const l = user?.fullName?.split(" ")?.slice(1).join(" ") || "";
		setFirstName(f);
		setLastName(l);
		setEmail(user?.email || "");
	}, [user]);

	const handleChangePassword = () => setShowChangePasswordModal(true);

	// ---------- Save Handler ----------
	const handleSave = async () => {
		const fullNameSanitized = `${firstName} ${lastName}`.trim().replace(/\s+/g, " ");

		const currentFullName = (user?.fullName ?? "").trim().replace(/\s+/g, " ");

		const payload: Record<string, string> = {};

		if (fullNameSanitized !== currentFullName) {
			payload.fullName = fullNameSanitized;
		}

		// Email change
		// if (email && email !== user?.email) {
		// 	payload.email = email;
		// }

		if (Object.keys(payload).length === 0) {
			toast.info("No changes to update.");
			setEditMode(false);
			return;
		}

		try {
			await updateProfile(payload).unwrap();
			setEditMode(false);
		} catch (err) {
			console.error(err);
		}
	};

	// ---------- Cancel Handler ----------
	const handleCancel = () => {
		const f = user?.fullName?.split(" ")?.[0] || "";
		const l = user?.fullName?.split(" ")?.slice(1).join(" ") || "";
		setFirstName(f);
		setLastName(l);
		setEmail(user?.email || "");
		setEditMode(false);
	};

	return (
		<>
			{/* <div className="flex flex-wrap items-center justify-center text-center bg-[var(--success-500)] text-white min-h-13 pl-4 pr-10 py-2.5 fixed top-0 left-0 w-full z-[999999]">
				<span className="font-semibold">You’ve upgraded to the Business plan!</span> Your team now has the scale
				and performance needed for high-volume automation.
				<button className="icon-btn absolute top-2.5 right-1.5 hover:!bg-black/10 !p-0 !w-7 !min-w-7 !h-7">
					<img
						src="/images/icons/cross-icon-2.svg"
						alt=""
						className="w-5 h-auto filter brightness-0 invert"
					/>
				</button>
			</div> */}
			<div className="flex flex-wrap gap-4">
				<div className="flex flex-col">
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Account Info</h3>
					<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
						View and update your personal details, login information, and security settings.
					</p>
				</div>

				<div className="ml-auto inline-flex items-center gap-2">
					{canManageAccount && !editMode && (
						<button className="site-btn border-btn gray v2" onClick={() => setEditMode(true)}>
							Edit
						</button>
					)}

					{canManageAccount && editMode && (
						<>
							<button className="site-btn border-btn gray v2" onClick={handleCancel}>
								Cancel
							</button>
							<button className="site-btn" onClick={handleSave} disabled={isSaving}>
								{isSaving ? "Saving..." : "Save"}
							</button>
						</>
					)}
				</div>
			</div>

			<div className="mt-6">
				{/* -------- Name -------- */}
				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
						<label className="field-label sm:!mb-0">Name</label>
					</div>
					<div className="flex gap-5 w-full sm:w-[512px]">
						<label className="relative w-full flex-1">
							<TextField
								placeholder="First Name"
								value={firstName}
								disabled={!canManageAccount || !editMode}
								onChange={(e) => setFirstName(e.target.value)}
								fullWidth
								size="small"
								className="field"
							/>
						</label>

						<label className="relative w-full flex-1">
							<TextField
								placeholder="Last Name"
								value={lastName}
								disabled={!canManageAccount || !editMode}
								onChange={(e) => setLastName(e.target.value)}
								fullWidth
								size="small"
								className="field"
							/>
						</label>
					</div>
				</div>

				{/* -------- Email -------- */}
				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
						<label className="field-label sm:!mb-0">Email address</label>
					</div>
					<div className="flex gap-5 w-full sm:w-[512px]">
						<label className="relative w-full flex-1">
							<TextField
								value={email}
								disabled
								onChange={(e) => setEmail(e.target.value)}
								fullWidth
								size="small"
								className="field ico"
							/>
							<img src="/images/icons/email-icon.svg" alt="" className="absolute top-3 left-3 w-5" />
						</label>
					</div>
				</div>

				{/* -------- Change Password -------- */}
				{user?.authProviderType === "password" && (
					<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
						<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
							<label className="field-label sm:!mb-0">Change Password</label>
						</div>
						<div className="flex gap-5 w-full sm:w-[512px]">
							<button
								className="site-btn border-btn gray v2"
								disabled={!canManageAccount}
								onClick={handleChangePassword}
							>
								Change password
							</button>
						</div>
					</div>
				)}

				{/* -------- Appearance -------- */}
				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
						<label className="field-label sm:!mb-0">Appearance</label>
						{/* <span className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
							Set your preferred Bellagent Studio theme
						</span> */}
					</div>

					<div className="flex gap-5 w-full sm:w-[512px]">
						<TextField
							select
							size="small"
							fullWidth
							value={appearanceValue}
							disabled={!canManageAccount}
							onChange={(e) => {
								const selected = e.target.value as "light" | "dark";
								setAppTheme(selected === "dark" ? "dark" : "light");
							}}
							className="field"
						>
							<MenuItem value="light">Light mode</MenuItem>
							<MenuItem value="dark">Dark mode</MenuItem>
						</TextField>
					</div>
				</div>

				{/* -------- Role -------- */}
				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:pr-4">
						<label className="field-label sm:!mb-0">Role</label>
					</div>
					<div className="flex gap-5 w-full sm:w-[512px]">
						<TextField value="Admin" disabled fullWidth size="small" className="field" />
					</div>
				</div>
			</div>

			<ChangePasswordModal open={showChangePasswordModal} onClose={() => setShowChangePasswordModal(false)} />
		</>
	);
};

export default AccountTab;
