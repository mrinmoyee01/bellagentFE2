import React from "react";
import { Navigate, Outlet, type RouteObject } from "react-router-dom";
import type { JSX } from "react";

import AuthMiddleware from "@/middleware/AuthMiddleware.tsx";
import PermissionMiddleware from "@/middleware/PermissionMiddleware.tsx";
import { ProfileCompletionCheck } from "@/middleware/ProfileCompletionCheck.tsx";
import { SubscriptionCheck } from "@/middleware/SubscriptionCheck.tsx";
import { lazyLoader } from "@/hocs/lazyLoader.tsx";
import { DashboardMainOutlet } from "@/routes/outlets/DashboardOutlets/DashboardMainOutlet.tsx";
import { UnifiedDashboardOutlet } from "@/routes/outlets/UnifiedDashboardOutlet.tsx";
import { pagePaths } from "@/configs/pagePaths.ts";
import { withPageMeta } from "@/hocs/withPageMeta";
import { PROTECTED_PAGE_META } from "@/configs/meta.ts";
// import CompleteProfileWizard from "@/pages/dashboard/Subscriber/CompleteProfilePage";
import { SubscriberOnlyGuard } from "@/components/SubscriberOnlyGuard";
import AddAiAgentDeploymentPage0 from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentDeploymentPage0";
import AddAiAgentDeploymentPage1 from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentDeploymentPage1";
import AddAiAgentDeploymentPage3 from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentDeploymentPage3";
// import AddAiAgentWorkFlow1Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow1Page";
import AddAiAgentWorkFlow2Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow2Page";
import AddAiAgentWorkFlow3Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow3Page";
import AiAgentRunsCards3 from "@/pages/dashboard/Subscriber/AiAgents/AiAgentRunsCards3";
import AiAgentConversationListPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentConversationListPage";
// import AiAgentLogsTable3 from "@/pages/dashboard/Subscriber/AiAgents/AiAgentLogsTable3";
import AddAiAgentWorkFlow5Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow5Page";
import AddAiAgentWorkFlow4Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow4Page";
import AiAgentRunNodesCards3 from "@/pages/dashboard/Subscriber/AiAgents/AiAgentRunNodesCards3";
import { PERMISSION_SLUGS } from "@/hooks/usePermissions";
import AiAgentConversationDetailsPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentConversationDetailsPage";
import AiAgentTemplate1ConversationListPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentTemplate1ConversationListPage";
import AiAgentTemplate1ConversationDetailsPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentTemplate1ConversationDetailsPage";
import { AgentCreationLimitGuard } from "@/middleware/AgentCreationLimitGuard";
import UnifiedDashboardLayout from "@/components/layouts/DashboardLayout/UnifiedDashboardLayout";
import { FirstMenuRedirect } from "@/components/FirstMenuRedirect";
import AddAiAgentWorkFlow0Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow0Page";

export const protectedRoutes: RouteObject[] = [
	{
		element: (
			<AuthMiddleware requireAuth={true} redirectPath={pagePaths.auth.login}>
				<SubscriptionCheck>
					<ProfileCompletionCheck>
						<DashboardMainOutlet />
					</ProfileCompletionCheck>
				</SubscriptionCheck>
			</AuthMiddleware>
		),
		children: [
			{
				index: true,
				element: (
					<PermissionMiddleware>
						<FirstMenuRedirect />
					</PermissionMiddleware>
				),
			},
			{
				path: "onboarding-plans",
				element: (
					<SubscriberOnlyGuard>
						{lazyLoader(
							// () => import("@/pages/dashboard/Subscriber/OnBoardingPlans"),
							() => import("@/pages/dashboard/Subscriber/CustomCheckout"),
							(Comp: React.ComponentType<any>) =>
								withPageMeta(Comp, PROTECTED_PAGE_META.SUBSCRIPTION_PLANS) as unknown as (
									props: unknown
								) => JSX.Element
						)}
					</SubscriberOnlyGuard>
				),
			},
			{
				path: "complete-profile",
				element: (
					<SubscriberOnlyGuard>
						{lazyLoader(
							() => import("@/pages/dashboard/Subscriber/CompleteProfilePage"),
							(Comp: React.ComponentType<any>) =>
								withPageMeta(Comp, PROTECTED_PAGE_META.COMPLETE_PROFILE) as unknown as (
									props: unknown
								) => JSX.Element
						)}
					</SubscriberOnlyGuard>
				),
			},
			{
				element: (
					<UnifiedDashboardLayout>
						<Outlet />
					</UnifiedDashboardLayout>
				),
				path: "billing",
				children: [
					{
						path: "success",
						element: lazyLoader(
							() => import("@/pages/billing/CheckoutSuccessPage"),
							(Comp: React.ComponentType<any>) =>
								withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
									props: unknown
								) => JSX.Element
						),
					},
					{
						path: "cancel",
						element: lazyLoader(
							() => import("@/pages/billing/CheckoutCancelPage"),
							(Comp: React.ComponentType<any>) =>
								withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
									props: unknown
								) => JSX.Element
						),
					},
				],
			},

			// Unified dashboard routes
			{
				path: "dashboard",
				element: <UnifiedDashboardOutlet />,
				children: [
					// Dashboard home - shows admin or subscriber dashboard based on permissions
					{
						index: true,
						element: lazyLoader(
							() => import("@/pages/dashboard/UnifiedDashboardPage"),
							(Comp: React.ComponentType<any>) =>
								withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
									props: unknown
								) => JSX.Element
						),
					},
					{
						path: "contact-sales",
						element: (
							<PermissionMiddleware permissions={[PERMISSION_SLUGS.CONTACT_SALES.MANAGE]}>
								{lazyLoader(
									() => import("@/pages/dashboard/ContactSalesPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.CONTACT_SALES) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					{
						path: "admin",
						element: (
							<PermissionMiddleware
								permissions={[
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
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Admin/AdminManagementPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.ADMIN_MANAGEMENT) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					{
						path: "admin/role-form",
						element: (
							<PermissionMiddleware
								permissions={[PERMISSION_SLUGS.ROLES.MANAGE, PERMISSION_SLUGS.SUBSCRIBER_ROLES.MANAGE]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Admin/RoleFormPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.ADMIN_MANAGEMENT) as any
								)}
							</PermissionMiddleware>
						),
					},

					{
						path: "admin/role-form/:id",
						element: (
							<PermissionMiddleware
								permissions={[PERMISSION_SLUGS.ROLES.MANAGE, PERMISSION_SLUGS.SUBSCRIBER_ROLES.MANAGE]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Admin/RoleFormPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.ADMIN_MANAGEMENT) as any
								)}
							</PermissionMiddleware>
						),
					},

					{
						path: "audit-logs",
						element: (
							<PermissionMiddleware
								permissions={[PERMISSION_SLUGS.AUDIT_LOGS.VIEW, PERMISSION_SLUGS.AUDIT_LOGS.MANAGE]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/AuditLogPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.AUDIT_LOGS) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					{
						path: "user-subscriptions",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW,
									PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Admin/AdminUserSubscriptionPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					{
						path: "user-subscription-details",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW,
									PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Admin/AdminUserSubscriptionDetailsPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					{
						path: "plans",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW,
									PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Admin/AdminPlanPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.PLAN_MANAGEMENT) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					{
						path: "subscription-plans",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.SUBSCRIPTION_PLANS.VIEW,
									PERMISSION_SLUGS.SUBSCRIPTION_PLANS.MANAGE,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Subscriber/SubscriberSubscriptionPlansPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.SUBSCRIPTION_PLANS) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					// Subscriber Routes (formerly /dashboard/subscriber/*)
					{
						path: "templates-management",
						element: (
							<PermissionMiddleware
								permissions={[PERMISSION_SLUGS.TEMPLATES.VIEW, PERMISSION_SLUGS.TEMPLATES.MANAGE]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Subscriber/SubscriberTemplatesManagementPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.TEMPLATES) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					// AI Agents Routes
					{
						path: "ai-agents",
						children: [
							{
								index: true,
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.AI_AGENTS.VIEW,
											PERMISSION_SLUGS.AI_AGENTS.MANAGE,
										]}
									>
										{lazyLoader(
											() => import("@/pages/dashboard/Subscriber/AiAgents/AiAgentListPage"),
											(Comp: React.ComponentType<any>) =>
												withPageMeta(Comp, PROTECTED_PAGE_META.MY_AI_AGENTS) as unknown as (
													props: unknown
												) => JSX.Element
										)}
									</PermissionMiddleware>
								),
							},
							{
								path: "add",
								element: (
									<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
										<AgentCreationLimitGuard>
											<Outlet />
										</AgentCreationLimitGuard>
									</PermissionMiddleware>
								),
								children: [
									{
										index: true,
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												{lazyLoader(
													() =>
														import(
															"@/pages/dashboard/Subscriber/AiAgents/AddAiAgentTemplatePage"
														),
													(Comp: React.ComponentType<any>) =>
														withPageMeta(
															Comp,
															PROTECTED_PAGE_META.DASHBOARD
														) as unknown as (props: unknown) => JSX.Element
												)}
											</PermissionMiddleware>
										),
									},
									{
										path: "initialization",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												{lazyLoader(
													() =>
														import(
															"@/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage"
														),
													(Comp: React.ComponentType<any>) =>
														withPageMeta(
															Comp,
															PROTECTED_PAGE_META.DASHBOARD
														) as unknown as (props: unknown) => JSX.Element
												)}
											</PermissionMiddleware>
										),
									},
									/* {
										path: "workflow-1/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow1Page />
											</PermissionMiddleware>
										),
									}, */
									{
										path: "workflow-2/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow2Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "workflow-0/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow0Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "workflow-3/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow3Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "workflow-5/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow5Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "workflow-4/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow4Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "deploy-1/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentDeploymentPage1 />
											</PermissionMiddleware>
										),
									},
									{
										path: "deploy-3/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentDeploymentPage3 />
											</PermissionMiddleware>
										),
									},
									{
										path: "deploy-0/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentDeploymentPage0 />
											</PermissionMiddleware>
										),
									},
								],
							},
							{
								path: "edit",
								element: (
									<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
										<AgentCreationLimitGuard>
											<Outlet />
										</AgentCreationLimitGuard>
									</PermissionMiddleware>
								),
								children: [
									{
										path: "initialization/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												{lazyLoader(
													() =>
														import(
															"@/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage"
														),
													(Comp: React.ComponentType<any>) =>
														withPageMeta(
															Comp,
															PROTECTED_PAGE_META.DASHBOARD
														) as unknown as (props: unknown) => JSX.Element
												)}
											</PermissionMiddleware>
										),
									},
									/* {
										path: "workflow-1/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow1Page />
											</PermissionMiddleware>
										),
									}, */
									{
										path: "workflow-2/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow2Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "workflow-3/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow3Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "workflow-5/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow5Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "workflow-4/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentWorkFlow4Page />
											</PermissionMiddleware>
										),
									},
									{
										path: "deploy-1/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentDeploymentPage1 />
											</PermissionMiddleware>
										),
									},
									{
										path: "deploy-0/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentDeploymentPage0 />
											</PermissionMiddleware>
										),
									},
									{
										path: "deploy-3/:id",
										element: (
											<PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
												<AddAiAgentDeploymentPage3 />
											</PermissionMiddleware>
										),
									},
								],
							},
							{
								path: "runs-3/:agentId",
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.AI_AGENTS.VIEW,
											PERMISSION_SLUGS.AI_AGENTS.MANAGE,
										]}
									>
										<AiAgentRunsCards3 />
									</PermissionMiddleware>
								),
							},
							{
								path: "runs-3/:rundId/nodes/:agentId",
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.AI_AGENTS.VIEW,
											PERMISSION_SLUGS.AI_AGENTS.MANAGE,
										]}
									>
										<AiAgentRunNodesCards3 />
									</PermissionMiddleware>
								),
							},

							// temporary disabled
							// {
							// 	path: "runs-3/:rundId/node-logs/:nodeId/:agentId",
							// 	element: (
							// 		<PermissionMiddleware
							// 			permissions={[
							// 				PERMISSION_SLUGS.AI_AGENTS.VIEW,
							// 				PERMISSION_SLUGS.AI_AGENTS.MANAGE,
							// 			]}
							// 		>
							// 			<AiAgentLogsTable3 />
							// 		</PermissionMiddleware>
							// 	),
							// },
							{
								path: "conversation/:agentId",
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.AI_AGENTS.VIEW,
											PERMISSION_SLUGS.AI_AGENTS.MANAGE,
										]}
									>
										<AiAgentConversationListPage />
									</PermissionMiddleware>
								),
							},
							{
								path: "conversation/:agentId/message/:messageId",
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.AI_AGENTS.VIEW,
											PERMISSION_SLUGS.AI_AGENTS.MANAGE,
										]}
									>
										<AiAgentConversationDetailsPage />
									</PermissionMiddleware>
								),
							},
							{
								path: "template1conversation/:agentId",
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.AI_AGENTS.VIEW,
											PERMISSION_SLUGS.AI_AGENTS.MANAGE,
										]}
									>
										<AiAgentTemplate1ConversationListPage />
									</PermissionMiddleware>
								),
							},
							{
								path: "template1conversation/:agentId/message/:messageId",
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.AI_AGENTS.VIEW,
											PERMISSION_SLUGS.AI_AGENTS.MANAGE,
										]}
									>
										<AiAgentTemplate1ConversationDetailsPage />
									</PermissionMiddleware>
								),
							},
						],
					},
					// Blog
					{
						path: "blog",
						children: [
							{
								index: true,
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.ADMIN_BLOG.VIEW,
											PERMISSION_SLUGS.ADMIN_BLOG.MANAGE,
										]}
									>
										{lazyLoader(
											() => import("@/pages/dashboard/BlogPage"),
											(Comp: React.ComponentType<any>) =>
												withPageMeta(Comp, PROTECTED_PAGE_META.BLOG) as unknown as (
													props: unknown
												) => JSX.Element
										)}
									</PermissionMiddleware>
								),
							},
							{
								path: "create",
								element: (
									<PermissionMiddleware permissions={[PERMISSION_SLUGS.ADMIN_BLOG.MANAGE]}>
										{lazyLoader(
											() => import("@/pages/dashboard/BlogCreatePage"),
											(Comp: React.ComponentType<any>) =>
												withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
													props: unknown
												) => JSX.Element
										)}
									</PermissionMiddleware>
								),
							},
							{
								path: "preview/:id",
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.ADMIN_BLOG.VIEW,
											PERMISSION_SLUGS.ADMIN_BLOG.MANAGE,
										]}
									>
										{lazyLoader(
											() => import("@/pages/dashboard/BlogPreviewPage"),
											(Comp: React.ComponentType<any>) =>
												withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
													props: unknown
												) => JSX.Element
										)}
									</PermissionMiddleware>
								),
							},
						],
					},
					// FAQ
					{
						path: "faq",
						children: [
							{
								index: true,
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.ADMIN_FAQ.VIEW,
											PERMISSION_SLUGS.ADMIN_FAQ.MANAGE,
										]}
									>
										{lazyLoader(
											() => import("@/pages/dashboard/FAQPage"),
											(Comp: React.ComponentType<any>) =>
												withPageMeta(Comp, PROTECTED_PAGE_META.FAQ) as unknown as (
													props: unknown
												) => JSX.Element
										)}
									</PermissionMiddleware>
								),
							},
							{
								path: "create",
								element: (
									<PermissionMiddleware permissions={[PERMISSION_SLUGS.ADMIN_FAQ.MANAGE]}>
										{lazyLoader(
											() => import("@/pages/dashboard/FAQCreatePage"),
											(Comp: React.ComponentType<any>) =>
												withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
													props: unknown
												) => JSX.Element
										)}
									</PermissionMiddleware>
								),
							},
						],
					},
					// Coupon
					{
						path: "coupon",
						children: [
							{
								index: true,
								element: (
									<PermissionMiddleware
										permissions={[
											PERMISSION_SLUGS.ADMIN_COUPON.VIEW,
											PERMISSION_SLUGS.ADMIN_COUPON.MANAGE,
										]}
									>
										{lazyLoader(
											() => import("@/pages/dashboard/CouponPage"),
											(Comp: React.ComponentType<any>) =>
												withPageMeta(Comp, PROTECTED_PAGE_META.COUPON) as unknown as (
													props: unknown
												) => JSX.Element
										)}
									</PermissionMiddleware>
								),
							},
						],
					},
					// Agent Performance
					{
						path: "agent-performance",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.AGENT_PERFORMANCE_SUBSCRIBER.VIEW,
									PERMISSION_SLUGS.AI_AGENTS.VIEW,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Subscriber/AgentPerformancePage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.AGENT_PERFORMANCE) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					// Help Center
					{
						path: "help-center",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW,
									PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Subscriber/HelpCenterPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.HELP_CENTER) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					{
						path: "help-center/chat/:id",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW,
									PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Subscriber/HelpCenterChatPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},

					{
						path: "need-help",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.HELP_CENTER_ADMIN.VIEW,
									PERMISSION_SLUGS.HELP_CENTER_ADMIN.MANAGE,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Admin/AdminHelpCenterPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					{
						path: "need-help/chat/:id",
						element: (
							<PermissionMiddleware
								permissions={[
									PERMISSION_SLUGS.HELP_CENTER_ADMIN.VIEW,
									PERMISSION_SLUGS.HELP_CENTER_ADMIN.MANAGE,
								]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/Admin/AdminHelpCenterChatPage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
					// Settings - can be for both admin and subscriber
					{
						path: "settings",
						element: lazyLoader(
							() => import("@/pages/dashboard/UnifiedSettingsPage"),
							(Comp: React.ComponentType<any>) =>
								withPageMeta(Comp, PROTECTED_PAGE_META.SETTINGS) as unknown as (
									props: unknown
								) => JSX.Element
						),
					},
					// Profile - requires view-profile permission
					{
						path: "profile",
						element: (
							<PermissionMiddleware
								permissions={[PERMISSION_SLUGS.PROFILE.VIEW, PERMISSION_SLUGS.PROFILE.MANAGE]}
							>
								{lazyLoader(
									() => import("@/pages/dashboard/MyProfilePage"),
									(Comp: React.ComponentType<any>) =>
										withPageMeta(Comp, PROTECTED_PAGE_META.MY_PROFILE) as unknown as (
											props: unknown
										) => JSX.Element
								)}
							</PermissionMiddleware>
						),
					},
				],
			},

			// Catch-all redirect
			{ path: "*", element: <Navigate to="/dashboard" replace /> },
		],
	},
] as RouteObject[];
