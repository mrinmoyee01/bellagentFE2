import { Home, UserCheck, Users, Settings, User, ShieldCheck, FileClock, LifeBuoy } from "lucide-react";

const adminMenuList = [
    { text: "Dashboard", icon: <Home size={20} />, to: "/dashboard/admin" },
    { text: "Users", icon: <User size={20} />, to: "/dashboard/admin/users" },
    { text: "Roles", icon: <ShieldCheck size={20} />, to: "/dashboard/admin/roles" },
    // { text: "Permissions", icon: <Key size={20} />, to: "/permissions" },
    { text: "User Subscription", icon: <UserCheck size={20} />, to: "/dashboard/admin/user-subscriptions" },
    { text: "Plans", icon: <Users size={20} />, to: "/dashboard/admin/plans" },
    { text: "Audit Logs", icon: <FileClock size={20} />, to: "/dashboard/admin/audit-logs" },
    { text: "Settings", icon: <Settings size={20} />, to: "/dashboard/admin/settings" },
    { text: "Need Help?", icon: <LifeBuoy size={20} />, to: "/dashboard/admin/need-help" },
];

export default adminMenuList;
