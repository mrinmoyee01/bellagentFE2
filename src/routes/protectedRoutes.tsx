import { Navigate, type RouteObject } from "react-router-dom";
import type { ComponentType, JSX } from "react";

import AuthMiddleware from "@/middleware/AuthMiddleware.tsx";
import { lazyLoader } from "@/hocs/lazyLoader.tsx";
import { DashboardMainOutlet } from "@/routes/outlets/DashboardOutlets/DashboardMainOutlet.tsx";
import { pagePaths } from "@/configs/pagePaths.ts";
import { withPageMeta } from "@/hocs/withPageMeta";
import { PROTECTED_PAGE_META } from "@/configs/meta.ts";
import { AdminOutlet } from "@/routes/outlets/AdminOutlet.tsx";
import { SubscriberOutlet } from "@/routes/outlets/SubscriberOutlet.tsx";
import CompleteProfileWizard from "@/pages/dashboard/Subscriber/CompleteProfilePage";
import { ProfileCompletionCheck } from "@/middleware/ProfileCompletionCheck";
import AddAiAgentDeploymentPage from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentDeploymentPage";
import AddAiAgentDeploymentPage3 from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentDeploymentPage3";
import AddAiAgentWorkFlow1Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow1Page";
import AddAiAgentWorkFlow3Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow3Page";
import AiAgentRunsCards3 from "@/pages/dashboard/Subscriber/AiAgents/AiAgentRunsCards3";
import AiAgentConversationListPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentConversationListPage";
import AiAgentLogsTable3 from "@/pages/dashboard/Subscriber/AiAgents/AiAgentLogsTable3";
import AddAiAgentWorkFlow5Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow5Page";
import AiAgentRunNodesCards3 from "@/pages/dashboard/Subscriber/AiAgents/AiAgentRunNodesCards3";
import AiAgentConversationDetailsPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentConversationDetailsPage";
import AiAgentTemplate1ConversationListPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentTemplate1ConversationListPage";
import AiAgentTemplate1ConversationDetailsPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentTemplate1ConversationDetailsPage";

export const protectedRoutes: RouteObject[] = [
    {
        element: (
            <AuthMiddleware requireAuth={true} redirectPath={pagePaths.auth.login}>
                <DashboardMainOutlet />
            </AuthMiddleware>
        ),
        children: [
            {
                index: true,
                element: <Navigate to="/dashboard/subscriber" replace />,
            },
            // Top-level complete-profile route (no layout conflicts)
            {
                path: "complete-profile",
                element: (
                    <ProfileCompletionCheck>
                        <CompleteProfileWizard />
                    </ProfileCompletionCheck>
                ),
            },
            // Manager route
            {
                path: "manager",
                element: lazyLoader(
                    () => import("@/pages/dashboard/ManagerDashboardPage"),
                    (Comp: ComponentType<any>) =>
                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                ),
            },
            // Admin routes with proper outlet
            {
                path: "admin",
                element: <AdminOutlet />,
                children: [
                    {
                        index: true,
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminDashboardPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "roles",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminRolePage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "users",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminUserPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "audit-logs",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminAuditLogsPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "settings",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminSettingPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "need-help",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminHelpCenterPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                    path: "need-help/chat/:id",
                    element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminHelpCenterChatPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "user-subscriptions",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminUserSubscriptionPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "user-subscription-details",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminUserSubscriptionDetailsPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "plans",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Admin/AdminPlanPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                ],
            },
            // Subscriber routes with proper outlet
            {
                path: "subscriber",
                element: <SubscriberOutlet />,
                children: [
                    {
                        index: true,
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/SubscriberDashboardPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    // {
                    //     path: "templates-management",
                    //     element: lazyLoader(
                    //         () => import("@/pages/dashboard/Subscriber/SubscriberTemplatesManagementPage"),
                    //         (Comp: ComponentType<any>) =>
                    //             withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                    //     ),
                    // },
                    // {
                    //     path: "roles",
                    //     element: lazyLoader(
                    //         () => import("@/pages/dashboard/Subscriber/SubscriberRolesPage"),
                    //         (Comp: ComponentType<any>) =>
                    //             withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                    //     ),
                    // },
                    // {
                    //     path: "users",
                    //     element: lazyLoader(
                    //         () => import("@/pages/dashboard/Subscriber/SubscriberUsersPage"),
                    //         (Comp: ComponentType<any>) =>
                    //             withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                    //     ),
                    // },
                    {
                        path: "settings",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/SubscriberSettingsPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "complete-profile",
                        element: (
                            <ProfileCompletionCheck>
                                {" "}
                                <CompleteProfileWizard />{" "}
                            </ProfileCompletionCheck>
                        ),
                    },
                    {
                        path: "ai-agents",
                        children: [
                            {
                                index: true,
                                element: lazyLoader(
                                    () => import("@/pages/dashboard/Subscriber/AiAgents/AiAgentListPage"),
                                    (Comp: ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                ),
                            },
                            {
                                path: "add",
                                children: [
                                    {
                                        index: true,
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentTemplatePage"),
                                            (Comp: ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        ),
                                    },
                                    {
                                        path: "initialization",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage"),
                                            (Comp: ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        ),
                                    },
                                    {
                                        path: "persona/:id",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentPersonaPage"),
                                            (Comp: ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        ),
                                    },
                                    { path: "workflow-1/:id", element: <AddAiAgentWorkFlow1Page /> },
                                    { path: "workflow-3/:id", element: <AddAiAgentWorkFlow3Page /> },
                                    { path: "workflow-5/:id", element: <AddAiAgentWorkFlow5Page /> },

                                    { path: "deploy/:id", element: <AddAiAgentDeploymentPage /> },
                                    { path: "deploy-3/:id", element: <AddAiAgentDeploymentPage3 /> },
                                ],
                            },
                            {
                                path: "edit",
                                children: [
                                    {
                                        path: "initialization/:id",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage"),
                                            (Comp: ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        ),
                                    },
                                    {
                                        path: "persona/:id",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentPersonaPage"),
                                            (Comp: ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        ),
                                    },
                                    { path: "workflow-1/:id", element: <AddAiAgentWorkFlow1Page /> },
                                    { path: "workflow-3/:id", element: <AddAiAgentWorkFlow3Page /> },
                                    { path: "workflow-5/:id", element: <AddAiAgentWorkFlow5Page /> },

                                    { path: "deploy/:id", element: <AddAiAgentDeploymentPage /> },
                                    { path: "deploy-3/:id", element: <AddAiAgentDeploymentPage3 /> },
                                ],
                            },
                            { path: "runs-3/:agentId", element: <AiAgentRunsCards3 /> },
                            { path: "runs-3/:rundId/nodes/:agentId", element: <AiAgentRunNodesCards3 /> },
                            { path: "runs-3/:rundId/node-logs/:nodeId/:agentId", element: <AiAgentLogsTable3 /> },

                            { path: "conversation/:agentId", element: <AiAgentConversationListPage /> },
                            { path: "conversation/:agentId/message/:messageId", element: <AiAgentConversationDetailsPage /> },

                            { path: "template1conversation/:agentId", element: <AiAgentTemplate1ConversationListPage /> },
                            { path: "template1conversation/:agentId/message/:messageId", element: <AiAgentTemplate1ConversationDetailsPage /> },

                        ],
                    },
                    {
                        path: "help-center",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/HelpCenterPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "help-center/chat/:id",
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/HelpCenterChatPage"),
                            (Comp: ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                ],
            },
            // Catch-all redirect
            { path: "*", element: <Navigate to={pagePaths.dashboard.root} replace /> },
        ],
    },
] as RouteObject[];
