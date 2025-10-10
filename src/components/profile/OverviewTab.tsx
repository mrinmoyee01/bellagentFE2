import React from "react";
import { User, Mail, Phone, Shield } from "lucide-react";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

const OverviewTab: React.FC = () => {
	const user = useSelector((state: RootState) => state.auth.user);

	return (
		<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
			{/* Personal Information */}
			<div className="wh-box hover:shadow-lg transition-shadow duration-200 border-gray-200 dark:border-gray-700">
				<div className="flex items-center gap-3 mb-6">
					<div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
						<User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
					</div>
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
				</div>
				<div className="space-y-5">
					<div className="flex items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors">
						<div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center mr-4">
							<Mail className="w-4 h-4 text-red-600 dark:text-red-400" />
						</div>
						<div className="flex-1">
							<p className="text-sm font-medium text-gray-900 dark:text-white">Email Address</p>
							<p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5 break-all">{user?.email}</p>
						</div>
					</div>
					<div className="flex items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors">
						<div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mr-4">
							<Phone className="w-4 h-4 text-green-600 dark:text-green-400" />
						</div>
						<div className="flex-1">
							<p className="text-sm font-medium text-gray-900 dark:text-white">Phone Number</p>
							<p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5 break-all">
								{user?.phone || "Not provided"}
							</p>
						</div>
					</div>
				</div>
			</div>

			{/* Role Information */}
			<div className="wh-box hover:shadow-lg transition-shadow duration-200 border-gray-200 dark:border-gray-700">
				<div className="flex items-center gap-3 mb-6">
					<div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
						<Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
					</div>
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Role & Access</h3>
				</div>
				<div className="space-y-4">
					<div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800/50">
						<div className="flex items-center gap-3 mb-2">
							<Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
							<p className="text-base font-semibold text-indigo-900 dark:text-indigo-100">
								{user?.roleWithPermission?.slug}
							</p>
						</div>
						<p className="text-sm text-indigo-700 dark:text-indigo-300 leading-relaxed">
							{user?.roleWithPermission?.description}
						</p>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
							<p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">
								Total Permissions
							</p>
							<p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
								{user?.roleWithPermission?.permissions.length}
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default OverviewTab;
