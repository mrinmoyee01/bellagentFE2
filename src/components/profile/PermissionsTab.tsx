import React from "react";
import {
	Users,
	UserCog,
	Layout,
	Activity,
	CreditCard,
	BarChart3,
	Settings as SettingsIcon,
	Bot,
	PaletteIcon as Template,
	Zap,
	Lock,
	Eye,
} from "lucide-react";
import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";

type Permission = any;

interface PermissionsTabProps {
	permissionsByCategory?: Record<string, Array<Permission>>;
}

const PermissionsTab: React.FC<PermissionsTabProps> = ({ permissionsByCategory = {} }) => {
	const user = useSelector((state: RootState) => state.auth.user);
	const formatCategoryName = (category: string) => {
		return category
			.split("-")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const getCategoryIcon = (category: string) => {
		const iconMap: Record<string, React.ReactNode> = {
			users: <Users className="w-5 h-5" />,
			roles: <UserCog className="w-5 h-5" />,
			"admin-dashboard": <Layout className="w-5 h-5" />,
			"subscriber-dashboard": <Layout className="w-5 h-5" />,
			"audit-logs": <Activity className="w-5 h-5" />,
			"user-subscriptions": <CreditCard className="w-5 h-5" />,
			plans: <BarChart3 className="w-5 h-5" />,
			settings: <SettingsIcon className="w-5 h-5" />,
			"ai-agents": <Bot className="w-5 h-5" />,
			templates: <Template className="w-5 h-5" />,
			"subscriber-users": <Users className="w-5 h-5" />,
			"subscriber-roles": <UserCog className="w-5 h-5" />,
			"subscriber-settings": <SettingsIcon className="w-5 h-5" />,
			credits: <Zap className="w-5 h-5" />,
		};
		return iconMap[category] || <Lock className="w-5 h-5" />;
	};

	return (
		<div>
			<div className="flex items-center justify-between mb-6">
				<h3 className="text-lg font-medium text-gray-900 dark:text-white">Your Permissions</h3>
				<span className="text-sm text-gray-600 dark:text-gray-400">
					{user?.roleWithPermission?.permissions.length} total permissions
				</span>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
				{Object.entries(permissionsByCategory || {}).map(([category, permissions]) => (
					<div key={category} className="wh-box group hover:shadow-md transition-shadow duration-200">
						{/* Card Header */}
						<div className="flex items-center gap-3 mb-4">
							<div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-lg flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:bg-brand-200 dark:group-hover:bg-brand-900/50 transition-colors">
								{getCategoryIcon(category)}
							</div>
							<div>
								<h4 className="font-semibold text-gray-900 dark:text-white">
									{formatCategoryName(category)}
								</h4>
								<p className="text-xs text-gray-500 dark:text-gray-400">
									{permissions.length} permission{permissions.length > 1 ? "s" : ""}
								</p>
							</div>
						</div>

						{/* Permissions List */}
						<div className="space-y-3">
							{permissions.map((permission: any) => (
								<div
									key={permission.id}
									className="flex  items-start justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors"
								>
									<div className="flex items-start gap-3 flex-1">
										<div
											className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
												permission.action === "Manage"
													? "bg-green-500 shadow-sm shadow-green-500/50"
													: "bg-blue-500 shadow-sm shadow-blue-500/50"
											}`}
										/>
										<div className="min-w-0 flex-1">
											<p className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
												{permission.name}
											</p>
											<p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
												{permission.description}
											</p>
										</div>
									</div>
									<div className="flex-shrink-0 ml-3">
										<span
											className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
												permission.action === "Manage"
													? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/50"
													: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/50"
											}`}
										>
											{permission.action === "Manage" ? (
												<SettingsIcon className="w-3 h-3 mr-1" />
											) : (
												<Eye className="w-3 h-3 mr-1" />
											)}
											{permission.action}
										</span>
									</div>
								</div>
							))}
						</div>

						{/* Card Footer - Permission Summary */}
						<div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
							<div className="flex items-center justify-between text-xs">
								<span className="text-gray-500 dark:text-gray-400">Access Level</span>
								<div className="flex items-center gap-2">
									{permissions.some((p: any) => p.action === "Manage") && (
										<span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
											Full Access
										</span>
									)}
									{permissions.some((p: any) => p.action === "View") &&
										!permissions.some((p: any) => p.action === "Manage") && (
											<span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
												Read Only
											</span>
										)}
								</div>
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default PermissionsTab;
