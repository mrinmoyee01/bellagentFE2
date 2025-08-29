import { useEffect, useMemo, useState } from "react";
import { Tabs, Tab } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { ShieldCheck, User as UserIcon } from "lucide-react";

import { usePermissions } from "@/hooks/usePermissions";
import AdminRolePage from "@/pages/dashboard/Admin/AdminRolePage";
import AdminUserPage from "@/pages/dashboard/Admin/AdminUserPage";

// A single Admin page with two tabs: Roles (default) and Users
const AdminManagementPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { hasViewPermission } = usePermissions();

    // permissions
    const canViewRoles = hasViewPermission("roles");
    const canViewUsers = hasViewPermission("users");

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

    // handle no access at all
    if (!canViewRoles && !canViewUsers) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center max-w-md mx-auto p-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        Access Restricted
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                        You don&apos;t have the necessary permissions to access this section.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4">
            <div className="mb-4">
                <Tabs
                    value={tab}
                    onChange={(_e, v) => setTab(v)}
                    aria-label="Admin tabs"
                >
                    {canViewRoles && (
                        <Tab
                            value="roles"
                            label={
                                <span className="inline-flex items-center gap-2">
                                    <ShieldCheck size={16} /> Roles
                                </span>
                            }
                        />
                    )}
                    {canViewUsers && (
                        <Tab
                            value="users"
                            label={
                                <span className="inline-flex items-center gap-2">
                                    <UserIcon size={16} /> Users
                                </span>
                            }
                        />
                    )}
                </Tabs>
            </div>

            <div>
                {tab === "roles" && canViewRoles && <AdminRolePage />}
                {tab === "users" && canViewUsers && <AdminUserPage />}
            </div>
        </div>
    );
};

export default AdminManagementPage