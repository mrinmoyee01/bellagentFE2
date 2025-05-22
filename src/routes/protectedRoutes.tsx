import { Navigate, type RouteObject } from "react-router-dom";
import AuthMiddleware from "@/middleware/AuthMiddleware.tsx";
import { lazyLoader } from "@/hocs/lazyLoader.tsx";
import { DashboardMainOutlet } from "@/routes/outlets/DashboardOutlets/DashboardMainOutlet.tsx";
import { pagePaths } from "@/configs/pagePaths.ts";
import { withPageMeta } from "@/hocs/withPageMeta";
import { PROTECTED_PAGE_META } from "@/configs/meta.ts";
import type {JSX} from "react";

export const protectedRoutes: RouteObject[] = [
    {
        element: <AuthMiddleware requireAuth={true} redirectPath={pagePaths.auth.login}>
            <DashboardMainOutlet />
        </AuthMiddleware>,
        children: [
            {
                index: true, element: lazyLoader(
                    () => import("@/pages/dashboard/DashboardPage.tsx"),
                    (Comp: React.ComponentType<any>) =>
                        withPageMeta(Comp, PROTECTED_PAGE_META.DASHBOARD) as unknown as (props: unknown) => JSX.Element
                )
            },
            { path: "*", element: <Navigate to={pagePaths.dashboard.root} replace /> },
        ],
    },
] as RouteObject[];
