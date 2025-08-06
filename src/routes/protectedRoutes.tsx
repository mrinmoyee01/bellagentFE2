import { Navigate, type RouteObject } from "react-router-dom";
import AuthMiddleware from "@/middleware/AuthMiddleware.tsx";
import PermissionMiddleware from "@/middleware/PermissionMiddleware.tsx";
import { lazyLoader } from "@/hocs/lazyLoader.tsx";
import { DashboardMainOutlet } from "@/routes/outlets/DashboardOutlets/DashboardMainOutlet.tsx";
import { pagePaths } from "@/configs/pagePaths.ts";
import { withPageMeta } from "@/hocs/withPageMeta";
import { PROTECTED_PAGE_META } from "@/configs/meta.ts";
import type { JSX } from "react";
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
import { PERMISSION_SLUGS } from "@/hooks/usePermissions";
import AiAgentConversationDetailsPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentConversationDetailsPage";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { USER_ROLES } from "@/helpers/constants";

const RoleBasedRedirect = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    
    if (!user?.role) {
        return <Navigate to="/dashboard/subscriber" replace />;
    }
    
    switch (user.role) {
        case USER_ROLES.ADMIN:
            return <Navigate to="/dashboard/admin" replace />;
        case USER_ROLES.MANAGER:
            return <Navigate to="/dashboard/manager" replace />;
        case USER_ROLES.SUBSCRIBER:
        default:
            return <Navigate to="/dashboard/subscriber" replace />;
    }
};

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
                element: <RoleBasedRedirect />,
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
                    (Comp: React.ComponentType<any>) =>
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
                        element: (
                            <PermissionMiddleware permission={PERMISSION_SLUGS.DASHBOARD.VIEW}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Admin/AdminDashboardPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "roles",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.ROLES.VIEW, PERMISSION_SLUGS.ROLES.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Admin/AdminRolePage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "users",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.USERS.VIEW, PERMISSION_SLUGS.USERS.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Admin/AdminUserPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "audit-logs",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.AUDIT_LOGS.VIEW, PERMISSION_SLUGS.AUDIT_LOGS.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Admin/AdminAuditLogsPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "settings",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.SETTINGS.VIEW, PERMISSION_SLUGS.SETTINGS.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Admin/AdminSettingPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "user-subscriptions",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW, PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Admin/AdminUserSubscriptionPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "user-subscription-details",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW, PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Admin/AdminUserSubscriptionDetailsPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "plans",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.PLANS.VIEW, PERMISSION_SLUGS.PLANS.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Admin/AdminPlanPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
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
                            (Comp: React.ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        ),
                    },
                    {
                        path: "templates-management",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.TEMPLATES.VIEW, PERMISSION_SLUGS.TEMPLATES.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Subscriber/SubscriberTemplatesManagementPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "roles",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.SUBSCRIBER_ROLES.VIEW, PERMISSION_SLUGS.SUBSCRIBER_ROLES.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Subscriber/SubscriberRolesPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "users",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.SUBSCRIBER_USERS.VIEW, PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Subscriber/SubscriberUsersPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
                        ),
                    },
                    {
                        path: "settings",
                        element: (
                            <PermissionMiddleware permissions={[PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW, PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE]}>
                                {lazyLoader(
                                    () => import("@/pages/dashboard/Subscriber/SubscriberSettingsPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )}
                            </PermissionMiddleware>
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
                                element: (
                                    <PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.VIEW, PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
                                        {lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AiAgentListPage"),
                                            (Comp: React.ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        )}
                                    </PermissionMiddleware>
                                ),
                            },
                            {
                                path: "add",
                                children: [
                                    {
                                        index: true,
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentTemplatePage"),
                                            (Comp: React.ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        ),
                                    },
                                    {
                                        path: "initialization",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage"),
                                            (Comp: React.ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        ),
                                    },
                                    {
                                        path: "persona/:id",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentPersonaPage"),
                                            (Comp: React.ComponentType<any>) =>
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
                                            (Comp: React.ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        ),
                                    },
                                    {
                                        path: "persona/:id",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentPersonaPage"),
                                            (Comp: React.ComponentType<any>) =>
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
                        ],
                    },
                ],
            },
            // Catch-all redirect
            { path: "*", element: <Navigate to={pagePaths.dashboard.root} replace /> },
        ],
    },
] as RouteObject[];
