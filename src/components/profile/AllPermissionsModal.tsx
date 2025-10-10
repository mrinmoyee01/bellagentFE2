import { type ReactElement } from "react";
import { Dialog } from "@mui/material";
import {
	X,
	Shield,
	Eye,
	Settings as SettingsIcon,
	Users,
	UserCog,
	Layout,
	Activity,
	CreditCard,
	BarChart3,
	Zap,
	Lock,
} from "lucide-react";

// Props and minimal user type used by this component.
interface Permission {
	id: string;
	name: string;
	slug: string;
	description?: string;
}

interface RoleWithPermission {
	id: string;
	name: string;
	permissions: Permission[];
}

interface UserProfileForModal {
	roleWithPermission?: RoleWithPermission | null;
}

interface Props {
	open: boolean;
	onClose: () => void;
	user: UserProfileForModal;
}

export default function AllPermissionsModal({ open, onClose, user }: Props) {
	// Helper: format slug -> human friendly
	const formatCategoryName = (category: string) => {
		return category
			.split("-")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	// Helper: icon map for categories
	const getCategoryIcon = (category: string): ReactElement => {
		const iconMap: Record<string, ReactElement> = {
			users: <Users className="w-5 h-5" />,
			roles: <UserCog className="w-5 h-5" />,
			"admin-dashboard": <Layout className="w-5 h-5" />,
			"subscriber-dashboard": <Layout className="w-5 h-5" />,
			"audit-logs": <Activity className="w-5 h-5" />,
			"user-subscriptions": <CreditCard className="w-5 h-5" />,
			plans: <BarChart3 className="w-5 h-5" />,
			settings: <SettingsIcon className="w-5 h-5" />,
			credits: <Zap className="w-5 h-5" />,
		};
		return iconMap[category] || <Lock className="w-5 h-5" />;
	};

	return (
		<Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
			<div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
				<div className="flex items-center justify-between px-6 py-4">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-lg flex items-center justify-center">
							<Shield className="w-5 h-5 text-brand-600 dark:text-brand-400" />
						</div>
						<div>
							<h2 className="text-xl font-semibold text-gray-900 dark:text-white">All Permissions</h2>
							<p className="text-sm text-gray-600 dark:text-gray-400">
								{user.roleWithPermission?.permissions.length} total permissions for{" "}
								{user.roleWithPermission?.name}
							</p>
						</div>
					</div>
					<button
						onClick={onClose}
						className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors"
					>
						<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
					</button>
				</div>
			</div>
			<div className="p-6 bg-white dark:bg-gray-900">
				<div className="grid grid-cols-1 gap-4 max-h-96 overflow-y-auto">
					{user.roleWithPermission?.permissions.map((permission) => {
						const category = permission.slug.split("-").slice(1).join("-");
						const action = permission.slug.startsWith("view-") ? "View" : "Manage";

						return (
							<div
								key={permission.id}
								className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
							>
								<div className="w-10 h-10 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center border border-gray-200 dark:border-gray-600">
									<div className="text-gray-600 dark:text-gray-300">{getCategoryIcon(category)}</div>
								</div>
								<div className="flex-1 min-w-0">
									<div className="flex items-center justify-between mb-1">
										<h4 className="font-semibold text-gray-900 dark:text-white">
											{permission.name}
										</h4>
										<span
											className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
												action === "Manage"
													? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700"
													: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700"
											}`}
										>
											{action === "Manage" ? (
												<SettingsIcon className="w-3 h-3 mr-1" />
											) : (
												<Eye className="w-3 h-3 mr-1" />
											)}
											{action}
										</span>
									</div>
									<p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
										{permission.description}
									</p>
									<div className="flex items-center gap-2 mt-2">
										<span className="text-xs text-gray-500 dark:text-gray-400">Category:</span>
										<span className="text-xs font-medium text-gray-700 dark:text-gray-200">
											{formatCategoryName(category)}
										</span>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</Dialog>
	);
}
