import React from "react";
import {
	// Home,
	UserCheck,
	Users,
	Settings,
	ShieldCheck,
	FileClock,
	// Bot,
	FileText,
	FileQuestion,
	BookAIcon,
	LayoutGrid,
	// HelpCircle,
	UserCircle,
	TrendingUp,
	User,
	LifeBuoy,
	Ticket,
} from "lucide-react";

import { envConfig } from "./env";

import { PERMISSION_SLUGS } from "@/hooks/usePermissions";

interface MenuConfig {
	text: string;
	icon: React.ReactElement;
	to: string;
	permission?: string;
	permissions?: string[];
}

const unifiedMenuList: MenuConfig[] = [
	{
		text: "My Activity",
		icon: <TrendingUp size={20} />,
		to: "/dashboard",
		permissions: [PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN, PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER],
	},

	{
		text: "User Subscription",
		icon: <UserCheck size={20} />,
		to: "/dashboard/user-subscriptions",
		permissions: [PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW, PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE],
	},
	{
		text: "Plans",
		icon: <Users size={20} />,
		to: "/dashboard/plans",
		permissions: [PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW, PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE],
	},
	{
		text: "Audit Logs",
		icon: <FileClock size={20} />,
		to: "/dashboard/audit-logs",
		permissions: [PERMISSION_SLUGS.AUDIT_LOGS.VIEW, PERMISSION_SLUGS.AUDIT_LOGS.MANAGE],
	},
	// Subscriber Menu Items
	{
		text: "My AI Agents",
		icon: <User size={20} />,
		to: "/dashboard/ai-agents",
		permissions: [PERMISSION_SLUGS.AI_AGENTS.VIEW, PERMISSION_SLUGS.AI_AGENTS.MANAGE],
	},
	{
		text: "Explore Frameworks",
		icon: <LayoutGrid size={20} />,
		to: "/dashboard/ai-agents/add",
		permissions: [PERMISSION_SLUGS.AI_AGENTS.VIEW, PERMISSION_SLUGS.AI_AGENTS.MANAGE],
	},
	// {
	// 	text: "Agent Performance",
	// 	icon: <TrendingUp size={20} />,
	// 	to: "/dashboard/agent-performance",
	// 	permissions: [PERMISSION_SLUGS.AGENT_PERFORMANCE_SUBSCRIBER.VIEW, PERMISSION_SLUGS.AI_AGENTS.VIEW],
	// },
	// {
	// 	text: "Subscription Plans",
	// 	icon: <CreditCard size={20} />,
	// 	to: "/dashboard/subscription-plans",
	// 	permissions: [PERMISSION_SLUGS.SUBSCRIPTION_PLANS.VIEW, PERMISSION_SLUGS.SUBSCRIPTION_PLANS.MANAGE],
	// },
	{
		text: "Admin",
		icon: <ShieldCheck size={20} />,
		to: "/dashboard/admin",
		// Show Admin menu if user can manage either Admin users/roles OR Subscriber users/roles
		permissions: [
			// Admin-side
			PERMISSION_SLUGS.USERS.VIEW,
			PERMISSION_SLUGS.USERS.MANAGE,
			PERMISSION_SLUGS.ROLES.VIEW,
			PERMISSION_SLUGS.ROLES.MANAGE,
			// Subscriber-side
			PERMISSION_SLUGS.SUBSCRIBER_USERS.VIEW,
			PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE,
			PERMISSION_SLUGS.SUBSCRIBER_ROLES.VIEW,
			PERMISSION_SLUGS.SUBSCRIBER_ROLES.MANAGE,
		],
	},
	{
		text: "Templates",
		icon: <FileText size={20} />,
		to: "/dashboard/templates-management",
		permissions: [PERMISSION_SLUGS.TEMPLATES.VIEW, PERMISSION_SLUGS.TEMPLATES.MANAGE],
	},
	// Settings (both admin and subscriber can have settings)
	{
		text: "Need Help", // was "Help Center"
		icon: <LifeBuoy size={20} />,
		to: "/dashboard/help-center",
		permissions: [PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW, PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE],
	},
	{
		text: "Contact Sales",
		icon: <UserCircle size={20} />,
		to: `${envConfig.PUBLIC_URL}/calendly`,
		permissions: [PERMISSION_SLUGS.CONTACT_SALES.MANAGE],
	},
	{
		text: "Help Center", // was "Need Help"
		icon: <ShieldCheck size={20} />,
		to: "/dashboard/need-help",
		permissions: [PERMISSION_SLUGS.HELP_CENTER_ADMIN.VIEW, PERMISSION_SLUGS.HELP_CENTER_ADMIN.MANAGE],
	},
	{
		text: "FAQ",
		icon: <FileQuestion size={20} />,
		to: "/dashboard/faq",
		permissions: [PERMISSION_SLUGS.ADMIN_FAQ.VIEW, PERMISSION_SLUGS.ADMIN_FAQ.MANAGE],
	},
	{
		text: "Blog",
		icon: <BookAIcon size={20} />,
		to: "/dashboard/blog",
		permissions: [PERMISSION_SLUGS.ADMIN_BLOG.VIEW, PERMISSION_SLUGS.ADMIN_BLOG.MANAGE],
	},
	{
		text: "Coupon",
		icon: <Ticket size={20} />,
		to: "/dashboard/coupon",
		// permissions: [PERMISSION_SLUGS.ADMIN_COUPON.VIEW, PERMISSION_SLUGS.ADMIN_COUPON.MANAGE],
		permissions: [PERMISSION_SLUGS.ADMIN_BLOG.VIEW, PERMISSION_SLUGS.ADMIN_BLOG.MANAGE],
	},
	{
		text: "Settings",
		icon: <Settings size={20} />,
		to: "/dashboard/settings",
		/* permissions: [
			PERMISSION_SLUGS.SETTINGS.VIEW,
			PERMISSION_SLUGS.SETTINGS.MANAGE,
			PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW,
			PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE,
		], */
	},
];

export default unifiedMenuList;
