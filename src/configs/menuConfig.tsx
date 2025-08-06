import { Home, UserCheck, Users, Settings, User, ShieldCheck, FileClock, Bot, FileText } from "lucide-react";

interface MenuConfig {
    text: string;
    icon: React.ReactElement;
    to: string;
    permission?: string;
    permissions?: string[];
}

const adminMenuList: MenuConfig[] = [
    { text: "Dashboard", icon: <Home size={20} />, to: "/dashboard/admin", permission: "" },
    { text: "Users", icon: <User size={20} />, to: "/dashboard/admin/users", permissions: ["view-users", "manage-users"] },
    { text: "Roles", icon: <ShieldCheck size={20} />, to: "/dashboard/admin/roles", permissions: ["view-roles", "manage-roles"] },
    { text: "User Subscription", icon: <UserCheck size={20} />, to: "/dashboard/admin/user-subscriptions", permissions: ["view-user-subscriptions", "manage-user-subscriptions"] },
    { text: "Plans", icon: <Users size={20} />, to: "/dashboard/admin/plans", permissions: ["view-plans", "manage-plans"] },
    { text: "Audit Logs", icon: <FileClock size={20} />, to: "/dashboard/admin/audit-logs", permissions: ["view-audit-logs", "manage-audit-logs"] },
    { text: "Settings", icon: <Settings size={20} />, to: "/dashboard/admin/settings", permissions: ["view-settings", "manage-settings"] },
];

const subscriberMenuList: MenuConfig[] = [
    { text: "Dashboard", icon: <Home size={20} />, to: "/dashboard/subscriber" },
    { text: "My AI Agents", icon: <Bot size={20} />, to: "/dashboard/subscriber/ai-agents", permissions: ["view-ai-agents", "manage-ai-agents"] },
    { text: "Templates", icon: <FileText size={20} />, to: "/dashboard/subscriber/templates-management", permissions: ["view-templates", "manage-templates"] },
    // { text: "Users", icon: <User size={20} />, to: "/dashboard/subscriber/users", permissions: ["view-subscriber-users", "manage-subscriber-users"] },
    // { text: "Roles", icon: <ShieldCheck size={20} />, to: "/dashboard/subscriber/roles", permissions: ["view-subscriber-roles", "manage-subscriber-roles"] },
    { text: "Settings", icon: <Settings size={20} />, to: "/dashboard/subscriber/settings", permissions: ["view-subscriber-settings", "manage-subscriber-settings"] },
];

export default adminMenuList;
export { subscriberMenuList };
