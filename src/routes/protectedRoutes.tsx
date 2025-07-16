import { Navigate, type RouteObject } from "react-router-dom";
import AuthMiddleware from "@/middleware/AuthMiddleware.tsx";
import { lazyLoader } from "@/hocs/lazyLoader.tsx";
import { DashboardMainOutlet } from "@/routes/outlets/DashboardOutlets/DashboardMainOutlet.tsx";
import { pagePaths } from "@/configs/pagePaths.ts";
import { withPageMeta } from "@/hocs/withPageMeta";
import { PROTECTED_PAGE_META } from "@/configs/meta.ts";
import type { JSX } from "react";
import { AdminOutlet } from "@/routes/outlets/AdminOutlet.tsx";
import { SubscriberOutlet } from "@/routes/outlets/SubscriberOutlet.tsx";
import AdminDashboardPage from "@/pages/dashboard/Admin/AdminDashboardPage";
import CompleteProfileWizard from "@/pages/dashboard/Subscriber/CompleteProfilePage";
import { ProfileCompletionCheck } from "@/middleware/ProfileCompletionCheck";
import AddAiAgentDeploymentPage from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentDeploymentPage";
import AddAiAgentDeploymentPage2 from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentDeploymentPage2";
import RolePage from "@/pages/role/rolePage";
import UserPage from "@/pages/user/userPage";
import Dag from "@/pages/auth/Dag";
import AuditLogsPage from "@/pages/auditLogs/auditLogsPage";
import AddAiAgentWorkFlow1Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow1Page";
import AddAiAgentWorkFlow2Page from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlow2Page";
import AiAgentLogCards3 from "@/pages/dashboard/Subscriber/AiAgents/AiAgentLogCards3";
import AiAgentLogsTable3 from "@/pages/dashboard/Subscriber/AiAgents/AiAgentLogsTable3";

export const protectedRoutes: RouteObject[] = [
    {
        element: <AuthMiddleware requireAuth={true} redirectPath={pagePaths.auth.login}>
            <DashboardMainOutlet />
        </AuthMiddleware>,
        children: [
            {
                index: true,
                element: <Navigate to="/dashboard/subscriber" replace />
            },
            {
                path: "manager",
                element: lazyLoader(
                    () => import("@/pages/dashboard/ManagerDashboardPage"),
                    (Comp: React.ComponentType<any>) =>
                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                )
            },
            {
                path: "admin",
                element: <AdminOutlet />,
                children: [
                    {
                        index: true,
                        element: <AdminDashboardPage />
                    },
                    // add more admin-only pages
                    { 
                        path: "roles", 
                        element: <RolePage />
                    },
                    { 
                        path: "users", 
                        element: <UserPage />
                    },
                    { 
                        path: "audit-logs", 
                        element: <AuditLogsPage />
                    },
                ],
            },
            {
                path: "subscriber",
                element: <SubscriberOutlet />,
                children: [
                    { index: true,
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/SubscriberDashboardPage"),
                            (Comp: React.ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        )
                    },
                    { path: 'templates-management',
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/SubscriberTemplatesManagementPage"),
                            (Comp: React.ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        )
                    },
                    { path: 'roles',
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/SubscriberRolesPage"),
                            (Comp: React.ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        )
                    },
                    { path: 'users',
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/SubscriberUsersPage"),
                            (Comp: React.ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        )
                    },
                    { path: 'settings',
                        element: lazyLoader(
                            () => import("@/pages/dashboard/Subscriber/SubscriberSettingsPage"),
                            (Comp: React.ComponentType<any>) =>
                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                        )
                    },
                    { path: "complete-profile",
                        element: <ProfileCompletionCheck> <CompleteProfileWizard /> </ProfileCompletionCheck> },
                    { path: "dag", element: <Dag />  },
                    {
                        path: "ai-agents",
                        children: [
                            { index: true,
                                element: lazyLoader(
                                    () => import("@/pages/dashboard/Subscriber/AiAgents/AiAgentListPage"),
                                    (Comp: React.ComponentType<any>) =>
                                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                )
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
                                        )
                                    },
                                    {
                                        path: "initialization",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage"),
                                            (Comp: React.ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        )
                                    },
                                    {
                                        path: "persona/:id",
                                        element: lazyLoader(
                                            () => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentPersonaPage"),
                                            (Comp: React.ComponentType<any>) =>
                                                withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                                        )
                                    },

                                    { path: "workflow-1/:id", element: <AddAiAgentWorkFlow1Page /> },
                                    { path: "workflow-2/:id", element: <AddAiAgentWorkFlow2Page /> },

                                    { path: "deploy/:id", element: <AddAiAgentDeploymentPage /> },
                                    { path: "deploy-2/:id", element: <AddAiAgentDeploymentPage2 /> },
                                ],
                            },
                            { path: "logs-card-3/:id", element: <AiAgentLogCards3 /> },
                            { path: "logs-table-3/:id", element: <AiAgentLogsTable3 /> },
                        ],
                    },
                ],
            },
            { path: "*", element: <Navigate to={pagePaths.dashboard.root} replace /> },
        ],
    },
] as RouteObject[];
