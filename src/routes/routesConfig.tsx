import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";

import { envConfig } from "@/configs/env.ts";
import { authRoutes } from "@/routes/authRoutes";
import NotFoundPage from "@/pages/NotFoundPage.tsx";
import { protectedRoutes } from "@/routes/protectedRoutes.tsx";
import RootRedirect from "@/components/RootRedirect";
import PublicSuccess from "@/pages/PublicSuccess";

const basename = envConfig.HOMEPAGE;

const routes: RouteObject[] = [
	// Default Redirect Based on Auth State
	{ index: true, element: <RootRedirect /> },

	// Authentication Routes (For Unauthenticated Users)
	{
		path: "/auth",
		children: authRoutes,
	},

	// Protected Routes (For Authenticated Users) - Now unified, no role-based routing
	...protectedRoutes,

	{ path: "/public/success", element: <PublicSuccess /> },

	// Not Found Page
	{ path: "/404", element: <NotFoundPage /> },
	{ path: "*", element: <Navigate to="/404" replace /> },
] as RouteObject[];

export const routerConfig = createBrowserRouter(routes, { basename });
