import { Navigate, type RouteObject } from "react-router-dom";
import type {JSX} from "react";

import AuthMiddleware from "@/middleware/AuthMiddleware";
import { AuthOutlet } from "@/routes/outlets/AuthOutlet";
import { lazyLoader } from "@/hocs/lazyLoader.tsx";
import { pagePaths } from "@/configs/pagePaths.ts";
import { withPageMeta } from "@/hocs/withPageMeta.tsx";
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
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.LOGIN) as unknown as (props: unknown) => JSX.Element
                )
            },
            {
                path: "register", element: lazyLoader(
                    () => import("@/pages/auth/RegisterPage"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.REGISTER) as unknown as (props: unknown) => JSX.Element
                ),
            },
            {
                path: "forgot-password", element: lazyLoader(
                    () => import("@/pages/auth/ForgotPasswordPage"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.FORGOT_PASSWORD) as unknown as (props: unknown) => JSX.Element
                ),
            },
            {
                path: "reset-password", element: lazyLoader(
                    () => import("@/pages/auth/ResetPasswordPage"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.FORGOT_PASSWORD) as unknown as (props: unknown) => JSX.Element
                ),
            },
            {
                path: "verify-email", element: lazyLoader(
                    () => import("@/pages/auth/AuthVerifyEmailPage.tsx"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.FORGOT_PASSWORD) as unknown as (props: unknown) => JSX.Element
                ),
            },
            {
                path: "designs", element: lazyLoader(
                    () => import("@/pages/auth/DashboardPage"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.FORGOT_PASSWORD) as unknown as (props: unknown) => JSX.Element
                ),
            },
            {
                path: "design-1", element: lazyLoader(
                    () => import("@/pages/auth/design1Page.tsx"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.FORGOT_PASSWORD) as unknown as (props: unknown) => JSX.Element
                ),
            },       
            {
                path: "design-2", element: lazyLoader(
                    () => import("@/pages/auth/design2Page.tsx"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.FORGOT_PASSWORD) as unknown as (props: unknown) => JSX.Element
                ),
            },         
            {
                path: "design-3", element: lazyLoader(
                    () => import("@/pages/auth/design3Page.tsx"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.FORGOT_PASSWORD) as unknown as (props: unknown) => JSX.Element
                ),
            },              
            {
                path: "Subscription", element: lazyLoader(
                    () => import("@/pages/auth/subscription.tsx"),
                    (Comp) => withPageMeta(Comp, AUTH_PAGE_META.FORGOT_PASSWORD) as unknown as (props: unknown) => JSX.Element
                ),
            },   
            
            // { path: "*", element: <Navigate to={pagePaths.auth.login} replace /> },
        ],
    },
] as RouteObject[];
