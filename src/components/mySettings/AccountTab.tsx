import type { iUser } from "@/types/authTypes";

interface AccountTabProps {
	user: iUser;
}

const AccountTab: React.FC<AccountTabProps> = ({ user }) => {
	// Safely split full name
	const firstName = user?.fullName?.split(" ")?.[0] || "";
	const lastName = user?.fullName?.split(" ")?.slice(1).join(" ") || "";
	return (
		<div className="space-y-8">
			{/* Page Title */}
			<div>
				<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Account Info</h3>
				<p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
					View and update your personal details, login information, and security settings.
				</p>
			</div>

			{/* Name */}
			<div>
				<label className="text-sm font-medium">Name</label>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
					<input defaultValue={firstName} disabled className="wh-input" />
					<input defaultValue={lastName} disabled className="wh-input" />
				</div>
			</div>

			{/* Email */}
			<div>
				<label className="text-sm font-medium">Email address</label>
				<input defaultValue={user?.email} disabled className="wh-input mt-2" />
			</div>

			{/* Appearance */}
			<div>
				<label className="text-sm font-medium">Appearance</label>
				<select className="wh-input mt-2">
					<option>Light mode</option>
					<option>Dark Mode</option>
				</select>
			</div>

			{/* Role */}
			<div>
				<label className="text-sm font-medium">Role</label>
				<input disabled value={user?.roleWithPermission?.slug} className="wh-input mt-2 capitalize" />
			</div>
		</div>
	);
};

export default AccountTab;
