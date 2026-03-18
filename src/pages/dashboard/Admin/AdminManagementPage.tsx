import { useEffect, useMemo, useState } from "react";
import { Tabs, Tab } from "@mui/material";
import { useNavigate, useSearchParams } from "react-router-dom";
// import { ShieldCheck, User as UserIcon } from "lucide-react";
import { useSelector } from "react-redux";

import { usePermissions } from "@/hooks/usePermissions";
import AdminRolePage from "@/pages/dashboard/Admin/AdminRolePage";
import AdminUserPage from "@/pages/dashboard/Admin/AdminUserPage";
import SubscriberRolesPage from "@/pages/dashboard/Subscriber/SubscriberRolesPage";
import SubscriberUsersPage from "@/pages/dashboard/Subscriber/SubscriberUsersPage";
import type { RootState } from "@/store/store";

// A single Admin page with two tabs: Roles (default) and Users
const AdminManagementPage = () => {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const { hasViewPermission } = usePermissions();
	const user = useSelector((state: RootState) => state.auth.user);

	// Admin permissions
	const canViewRolesAdmin = hasViewPermission("roles");
	const canViewUsersAdmin = hasViewPermission("users");
	// Subscriber permissions
	const canViewRolesSub = hasViewPermission("subscriber-roles");
	const canViewUsersSub = hasViewPermission("subscriber-users");

	// Effective capabilities (either admin or subscriber)
	const canViewRoles = canViewRolesAdmin || canViewRolesSub;
	const canViewUsers = canViewUsersAdmin || canViewUsersSub;
	// Decide which set of pages to render
	const isSubscriberMode = !canViewRolesAdmin && !canViewUsersAdmin && (canViewRolesSub || canViewUsersSub);
	const isAdmin = canViewRolesAdmin || canViewUsersAdmin;
	const currentSubscription = useSelector((state: RootState) => state.auth.subscription);
	const isBusinessPlan = currentSubscription?.planKey === "business";

	// derive initial tab: respect ?tab=..., else default to "roles" if allowed, otherwise "users"
	const initialTab = useMemo(() => {
		const fromQuery = searchParams.get("tab");
		if (fromQuery === "roles" && canViewRoles) return "roles";
		if (fromQuery === "users" && canViewUsers) return "users";
		if (canViewRoles) return "roles";
		if (canViewUsers) return "users";
		return "roles"; // fall back (will show no-access state below)
	}, [searchParams, canViewRoles, canViewUsers]);

	const [tab, setTab] = useState<"roles" | "users">(initialTab as "roles" | "users");

	// keep URL in sync (so back/refresh/bookmark works)
	useEffect(() => {
		const current = searchParams.get("tab");
		if (current !== tab) {
			const params = new URLSearchParams(searchParams);
			params.set("tab", tab);
			setSearchParams(params, { replace: true });
		}
	}, [tab, searchParams, setSearchParams]);

	useEffect(() => {
		if (!isAdmin && !isBusinessPlan && user?.roleWithPermission?.slug === "subscriber") {
			navigate("/dashboard", { replace: true });
		}
	}, [isAdmin, isBusinessPlan, user, navigate]);

	// handle no access at all
	if (!canViewRoles && !canViewUsers) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-center max-w-md mx-auto p-6">
					<h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Restricted</h2>
					<p className="text-gray-600 dark:text-gray-400">
						You don&apos;t have the necessary permissions to access this section.
					</p>
				</div>
			</div>
		);
	}

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
				<h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold">Admin</h2>
			</div>

			<div className="my-7">
				<Tabs value={tab} onChange={(_e, v) => setTab(v)} aria-label="Admin tabs" className="c-tab">
					{canViewRoles && (
						<Tab value="roles" label={<span className="inline-flex items-center gap-2">Roles</span>} />
					)}
					{canViewUsers && (
						<Tab
							value="users"
							label={<span className="inline-flex items-center gap-2">Team Members</span>}
						/>
					)}
				</Tabs>
			</div>

			<>
				{tab === "roles" && canViewRoles && (isSubscriberMode ? <SubscriberRolesPage /> : <AdminRolePage />)}
				{tab === "users" && canViewUsers && (isSubscriberMode ? <SubscriberUsersPage /> : <AdminUserPage />)}
			</>
		</>
	);
};

export default AdminManagementPage;
