// import { useState } from "react";
// import { Shield, CheckCircle, AlertCircle, Edit, KeyRound } from "lucide-react";
// import { useSelector } from "react-redux";

// import SubscriptionPage from "./SubscriptionPage";

// import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
// import EditProfileModal from "@/components/profile/EditProfileModal";
// import ChangePasswordModal from "@/components/profile/ChangePasswordModal";
// import type { RootState } from "@/store/store";
// import OverviewTab from "@/components/profile/OverviewTab";
// import { USER_ROLES } from "@/helpers/constants";

// const MyProfilePage = () => {
// 	const user = useSelector((state: RootState) => state.auth.user);

// 	const { hasPermission } = usePermissions();
// 	const [activeTab, setActiveTab] = useState("overview");
// 	const [showEditProfileModal, setShowEditProfileModal] = useState(false);
// 	const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

// 	const [profilePicture] = useState<string | null>(null);

// 	// Additional safety check - redirect if user doesn't have view permission
// 	if (!hasPermission(PERMISSION_SLUGS.PROFILE.VIEW) && !hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE)) {
// 		return (
// 			<div className="flex items-center justify-center min-h-[400px]">
// 				<div className="text-center">
// 					<div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
// 						<AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
// 					</div>
// 					<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
// 					<p className="text-sm text-gray-600 dark:text-gray-400">
// 						You don&apos;t have permission to view this profile page.
// 					</p>
// 				</div>
// 			</div>
// 		);
// 	}

// 	const handleEditProfile = () => setShowEditProfileModal(true);

// 	const handleChangePassword = () => setShowChangePasswordModal(true);

// 	const getInitials = (name: string | null, email: string) => {
// 		if (name && name.trim()) {
// 			return name
// 				.trim()
// 				.split(" ")
// 				.map((n) => n[0])
// 				.join("")
// 				.toUpperCase()
// 				.slice(0, 2);
// 		}
// 		if (email && email.trim()) {
// 			return email.charAt(0).toUpperCase();
// 		}
// 		return "N/A";
// 	};

// 	const getProfileImage = () => {
// 		if (profilePicture) return profilePicture;
// 		if (user?.avatarUrl) return user.avatarUrl;
// 		return null;
// 	};

// 	return (
// 		<>
// 			{/* Header */}
// 			<div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5 mb-4">
// 				<h2 className="text-gray-900 dark:text-white text-lg font-semibold">My Profile</h2>
// 				{/* <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
//             Manage your account information and view your permissions
//           </p> */}
// 				<div className="ml-auto flex flex-wrap gap-2">
// 					{hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE) && (
// 						<>
// 							<button
// 								onClick={handleEditProfile}
// 								className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none sm:min-w-22 whitespace-nowrap"
// 							>
// 								<Edit className="w-4 h-4" />
// 								Edit Profile
// 							</button>
// 							<button
// 								onClick={handleChangePassword}
// 								className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 bg-gray-600 hover:bg-gray-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none sm:min-w-22 whitespace-nowrap"
// 							>
// 								<KeyRound className="w-4 h-4" />
// 								Change Password
// 							</button>
// 						</>
// 					)}
// 				</div>
// 			</div>

// 			{/* Profile Header */}
// 			<div className="wh-box mb-6 bg-gradient-to-r from-brand-50 via-white to-brand-50 dark:from-brand-900/10 dark:via-gray-900 dark:to-brand-900/10 border-brand-200 dark:border-brand-800/50">
// 				<div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
// 					<div className="relative group">
// 						<div className="w-24 h-24 bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-600)] rounded-full flex items-center justify-center text-white text-2xl font-semibold shadow-lg ring-4 ring-gray-300 dark:ring-gray-800 overflow-hidden">
// 							{getProfileImage() ? (
// 								<img
// 									src={getProfileImage()!}
// 									alt="Profile"
// 									className="w-full h-full rounded-full object-cover"
// 								/>
// 							) : (
// 								getInitials(user?.fullName || "", user?.email || "")
// 							)}
// 						</div>

// 						<div className="absolute -bottom-0 -right-0 w-6 h-6 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full flex items-center justify-center">
// 							<CheckCircle className="w-3 h-3 text-white" />
// 						</div>
// 					</div>
// 					<div className="flex-1">
// 						<h2 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
// 							{user?.fullName?.toLowerCase() || "No name provided"}
// 						</h2>
// 						<p className="text-gray-600 dark:text-gray-300 mt-1 text-lg break-all">{user?.email}</p>
// 						<div className="flex items-center gap-3 mt-4 capitalize">
// 							<span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-200 border border-brand-200 dark:border-brand-800/50">
// 								<Shield className="w-4 h-4 mr-2" />
// 								{user?.roleWithPermission?.slug}
// 							</span>
// 						</div>
// 					</div>
// 				</div>
// 			</div>

// 			{/* Tab Navigation */}
// 			<div className="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700 bg-[var(--background)] mb-4">
// 				<nav className="-mb-px flex space-x-4 sm:space-x-6 md:space-x-8 overflow-auto">
// 					<button
// 						onClick={() => setActiveTab("overview")}
// 						className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm outline-none ${
// 							activeTab === "overview"
// 								? "border-brand-500 text-brand-600 dark:text-brand-400"
// 								: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 cursor-pointer"
// 						}`}
// 					>
// 						Overview
// 					</button>
// 					{user?.roleWithPermission?.slug === USER_ROLES.SUBSCRIBER && (
// 						<button
// 							onClick={() => setActiveTab("subscription")}
// 							className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
// 								activeTab === "subscription"
// 									? "border-brand-500 text-brand-600 dark:text-brand-400"
// 									: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 cursor-pointer"
// 							}`}
// 						>
// 							Subscription
// 						</button>
// 					)}
// 				</nav>
// 			</div>

// 			{/* Tab Content */}
// 			<div className="pt-4">
// 				{activeTab === "overview" && <OverviewTab />}
// 				{activeTab === "subscription" && <SubscriptionPage />}
// 			</div>

// 			{/* Edit Profile Modal - extracted to separate component */}
// 			<EditProfileModal open={showEditProfileModal} onClose={() => setShowEditProfileModal(false)} />

// 			{/* Change Password Modal - extracted to separate component */}
// 			<ChangePasswordModal open={showChangePasswordModal} onClose={() => setShowChangePasswordModal(false)} />
// 		</>
// 	);
// };

// export default MyProfilePage;

import { useState } from "react";
import { Edit, KeyRound } from "lucide-react";
import { useSelector } from "react-redux";

import SubscriptionPage from "./SubscriptionPage";

import EditProfileModal from "@/components/profile/EditProfileModal";
import ChangePasswordModal from "@/components/profile/ChangePasswordModal";
import type { RootState } from "@/store/store";
import AccountTab from "@/components/mySettings/AccountTab";
import PlanTab from "@/components/mySettings/PlanTab";
import BillingTab from "@/components/mySettings/BillingTab";

const MyProfilePage = () => {
	const user = useSelector((state: RootState) => state.auth.user);

	const [activeTab, setActiveTab] = useState("account");
	const [showEditProfileModal, setShowEditProfileModal] = useState(false);
	const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

	// const handleEditProfile = () => setShowEditProfileModal(true);
	// const handleChangePassword = () => setShowChangePasswordModal(true);

	return (
		<>
			{/* Header */}
			<div className="flex justify-between items-center mb-5">
				<h2 className="text-xl font-semibold text-gray-900 dark:text-white">Settings</h2>
				{/* <div className="flex gap-3">
					<button
						onClick={handleEditProfile}
						className="inline-flex items-center gap-1.5 py-2 px-3 bg-brand-600 hover:bg-brand-500 text-white rounded-md"
					>
						<Edit className="w-4 h-4" /> Edit
					</button>

					<button
						onClick={handleChangePassword}
						className="inline-flex items-center gap-1.5 py-2 px-3 bg-gray-600 hover:bg-gray-500 text-white rounded-md"
					>
						<KeyRound className="w-4 h-4" /> Change Password
					</button>
				</div> */}
			</div>

			{/* Tabs */}
			<div className="border border-[#E9EAEB] bg-gray-50 dark:border-gray-600 dark:bg-gray-700 rounded-[10px] mb-8">
				<nav className="flex gap-1">
					{["account", "plan", "billing", "subscription"].map((type) => (
						<button
							key={type}
							onClick={() => setActiveTab(type)}
							className={`text-sm leading-[16px] font-semibold border rounded-[10px] min-h-9 -my-0.25 px-3.5 transition-all duration-500 hover:text-gray-700 ${
								activeTab === type
									? "text-gray-700 dark:text-gray-50 border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-800 cursor-default"
									: "text-gray-500 dark:text-gray-200 border-transparent cursor-pointer"
							}`}
						>
							{type === "account" && "Account"}
							{type === "plan" && "Plan"}
							{type === "billing" && "Billing"}
							{type === "subscription" && "Subscription"}
						</button>
					))}
				</nav>
			</div>

			{/* Tab Content */}
			{activeTab === "account" && user && <AccountTab key={user.fullName} user={user} />}
			{activeTab === "plan" && <PlanTab key="plan-tab" />}
			{activeTab === "billing" && <BillingTab />}
			{activeTab === "subscription" && <SubscriptionPage />}

			{/* Modals */}
			<EditProfileModal open={showEditProfileModal} onClose={() => setShowEditProfileModal(false)} />
			<ChangePasswordModal open={showChangePasswordModal} onClose={() => setShowChangePasswordModal(false)} />
		</>
	);
};

export default MyProfilePage;
