import { Home, UserCheck, Users, Settings, User, ShieldCheck, FileClock } from "lucide-react";

interface MenuConfig {
    text: string;
    icon: JSX.Element;
    to: string;
    permission?: string;
    permissions?: string[];
}

const adminMenuList: MenuConfig[] = [
    { text: "Dashboard", icon: <Home size={20} />, to: "/dashboard/admin", permission: "view_dashboard" },
    { text: "Users", icon: <User size={20} />, to: "/dashboard/admin/users", permissions: ["view_users", "manage_users"] },
    { text: "Roles", icon: <ShieldCheck size={20} />, to: "/dashboard/admin/roles", permissions: ["view_role", "manage_role"] },
    // { text: "Permissions", icon: <Key size={20} />, to: "/permissions" },
    { text: "User Subscription", icon: <UserCheck size={20} />, to: "/dashboard/admin/user-subscriptions" },
    { text: "Plans", icon: <Users size={20} />, to: "/dashboard/admin/plans" },
    { text: "Audit Logs", icon: <FileClock size={20} />, to: "/dashboard/admin/audit-logs" },
    { text: "Settings", icon: <Settings size={20} />, to: "/dashboard/admin/settings" },
];

export default adminMenuList;
