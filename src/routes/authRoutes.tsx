import { Navigate, type RouteObject } from "react-router-dom";
import AuthMiddleware from "@/middleware/AuthMiddleware";
import { AuthOutlet } from "@/routes/outlets/AuthOutlet";
import { lazyLoader } from "@/hocs/lazyLoader.tsx";
import { pagePaths } from "@/configs/pagePaths.ts";
import { withPageMeta } from "@/hocs/withPageMeta.tsx";
import type {JSX} from "react";
import { AUTH_PAGE_META } from "@/configs/meta.ts";

export const authRoutes: RouteObject[] = [
    {
        element: (
            <AuthMiddleware requireAuth={false} redirectPath={pagePaths.dashboard.root}>
                <AuthOutlet />
            </AuthMiddleware>
        ),
        children: [
            { index: true, element: <Navigate to="login" replace /> },
            {
                path: "login", element: lazyLoader(
                    () => import("@/pages/auth/LoginPage"),
                    (Comp: React.ComponentType<any>) =>
                        withPageMeta(Comp, AUTH_PAGE_META.LOGIN) as unknown as (props: unknown) => JSX.Element
                ),
            },
            { path: "*", element: <Navigate to={pagePaths.auth.login} replace /> },
        ],
    },
] as RouteObject[];
