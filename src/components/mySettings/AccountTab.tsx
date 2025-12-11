import type { iUser } from "@/types/authTypes";
import { MenuItem, TextField } from "@mui/material";

// import { CustomInput } from "@/components";

interface AccountTabProps {
	user: iUser;
}

const AccountTab: React.FC<AccountTabProps> = ({ user }) => {
	// Safely split full name
	const firstName = user?.fullName?.split(" ")?.[0] || "";
	const lastName = user?.fullName?.split(" ")?.slice(1).join(" ") || "";
	return (
		<>
			<div className="flex flex-wrap gap-4">
				<div className="flex flex-col">
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Account Info</h3>
					<p className="text-sm text-gray-600 dark:text-gray-400 mt-0.75">
						View and update your personal details, login information, and security settings.
					</p>
				</div>
				<div className="ml-auto inline-flex items-center gap-2">
					<button className="site-btn border-btn gray v2">Edit</button>

					{/* <button className="site-btn border-btn gray v2">Cancel</button>
					<button className="site-btn">Save</button> */}
				</div>
			</div>

			<div className="mt-6">
				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:max-w-2/5">
						<label htmlFor="" className="field-label sm:!mb-0">
							Name
						</label>
					</div>
					<div className="flex gap-5 w-full sm:w-[512px] sm:max-w-3/5">
						{/* <CustomInput 
							label="Password"
							type="password"
							required
							autoComplete="new-password"
						/> */}
						<label className="relative w-full flex-1">
							<TextField
								placeholder="First Name"
								value={firstName}
								disabled
								fullWidth
								size="small"
								className="field"
							/>
						</label>
						<label className="relative w-full flex-1">
							<TextField
								placeholder="Last Name"
								value={lastName}
								disabled
								fullWidth
								size="small"
								className="field"
							/>
						</label>
					</div>
				</div>

				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:max-w-2/5">
						<label htmlFor="" className="field-label sm:!mb-0">
							Email address
						</label>
					</div>
					<div className="flex gap-5 w-full sm:w-[512px] sm:max-w-3/5">
						<label className="relative w-full flex-1">
							<TextField
								placeholder="Last Name"
								value={user?.email}
								disabled
								fullWidth
								size="small"
								className="field ico"
							/>
							<img
								src="/images/icons/email-icon.svg"
								alt=""
								className="absolute top-3 left-3 w-5 h-auto"
							/>
						</label>
					</div>
				</div>

				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:max-w-2/5">
						<label htmlFor="" className="field-label sm:!mb-0">
							Change Password
						</label>
					</div>
					<div className="flex gap-5 w-full sm:w-[512px] sm:max-w-3/5">
						<button className="site-btn border-btn gray v2">Change password</button>
					</div>
				</div>

				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:max-w-2/5">
						<label htmlFor="" className="field-label sm:!mb-0">
							Appearance
						</label>
						<span className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
							Set your preferred workspace theme
						</span>
					</div>
					<div className="flex gap-5 w-full sm:w-[512px] sm:max-w-3/5">
						<div className="relative w-full flex-1">
							<TextField select size="small" fullWidth defaultValue="light" className="field" disabled>
								<MenuItem value="light">Light mode</MenuItem>
								<MenuItem value="dark">Dark mode</MenuItem>
							</TextField>
						</div>
					</div>
				</div>

				<div className="flex flex-wrap border-t border-t-[#E9EAEB] dark:border-t-gray-600 py-6">
					<div className="flex flex-col justify-center w-full sm:w-[280px] sm:max-w-2/5">
						<label htmlFor="" className="field-label sm:!mb-0">
							Role
						</label>
					</div>
					<div className="flex gap-5 w-full sm:w-[512px] sm:max-w-3/5">
						<div className="relative w-full flex-1">
							<TextField
								placeholder="First Name"
								value={"Admin"}
								disabled
								fullWidth
								size="small"
								className="field"
							/>
						</div>
					</div>
				</div>
			</div>

			{/* Name */}
			{/* <div>
				<label className="text-sm font-medium">Name</label>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
					<input defaultValue={firstName} disabled className="wh-input" />
					<input defaultValue={lastName} disabled className="wh-input" />
				</div>
			</div> */}

			{/* Email */}
			{/* <div>
				<label className="text-sm font-medium">Email address</label>
				<input defaultValue={user?.email} disabled className="wh-input mt-2" />
			</div> */}

			{/* Appearance */}
			{/* <div>
				<label className="text-sm font-medium">Appearance</label>
				<select className="wh-input mt-2">
					<option>Light mode</option>
					<option>Dark Mode</option>
				</select>
			</div> */}

			{/* Role */}
			{/* <div>
				<label className="text-sm font-medium">Role</label>
				<input disabled value={user?.roleWithPermission?.slug} className="wh-input mt-2 capitalize" />
			</div> */}
		</>
	);
};

export default AccountTab;
