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
import SubscriberDashboardPage from "@/pages/dashboard/Subscriber/SubscriberDashboardPage";
import CompleteProfileWizard from "@/pages/dashboard/Subscriber/CompleteProfilePage";
import { ProfileCompletionCheck } from "@/middleware/ProfileCompletionCheck";
import AiAgentListPage from "@/pages/dashboard/Subscriber/AiAgents/AiAgentListPage";
import AddAiAgentInitializationPage from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentInitializationPage";
import AddAiAgentPersonaPage from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentPersonaPage";
import AddAiAgentTemplatePage from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentTemplatePage";
import AddAiAgentWorkFlowPage from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentWorkFlowPage";
import AddAiAgentDeploymentPage from "@/pages/dashboard/Subscriber/AiAgents/AddAiAgentDeploymentPage";
import RolePage from "@/pages/role/rolePage";
import UserPage from "@/pages/user/userPage";
import Dag from "@/pages/auth/Dag";
import AuditLogsPage from "@/pages/auditLogs/auditLogsPage";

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
                    { index: true, element: <SubscriberDashboardPage /> },
                    { path: "complete-profile", element: <ProfileCompletionCheck> <CompleteProfileWizard /> </ProfileCompletionCheck> },
                    { path: "dag", element: <Dag />  },
                    {
                        path: "ai-agents",
                        children: [
                            { index: true, element: <AiAgentListPage /> },
                            {
                                path: "add",
                                children: [
                                    { index: true, element: <AddAiAgentInitializationPage /> },
                                    { path: "persona/:id", element: <AddAiAgentPersonaPage /> },
                                    { path: "template/:id", element: <AddAiAgentTemplatePage /> },
                                    { path: "workflow/:id", element: <AddAiAgentWorkFlowPage /> },
                                    { path: "deploy/:id", element: <AddAiAgentDeploymentPage /> },
                                ],
                            },
                        ],
                    },
                ],
            },
            { path: "*", element: <Navigate to={pagePaths.dashboard.root} replace /> },
        ],
    },
] as RouteObject[];
