import { createBrowserRouter, Navigate, type RouteObject, useRouteError } from "react-router-dom";

import { envConfig } from "@/configs/env.ts";
import { authRoutes } from "@/routes/authRoutes";
import NotFoundPage from "@/pages/NotFoundPage.tsx";
import { protectedRoutes } from "@/routes/protectedRoutes.tsx";
import RootRedirect from "@/components/RootRedirect";
import PublicSuccess from "@/pages/PublicSuccess";
import { GlobalError } from "@/components/GlobalError";
import { GlobalRootLayout } from "@/components/GlobalRootLayout";

const RouteErrorBoundary = () => {
	const error = useRouteError();
	return <GlobalError error={error} />;
};

const basename = envConfig.HOMEPAGE;

const routes: RouteObject[] = [
	{
		element: <GlobalRootLayout />,
		errorElement: <RouteErrorBoundary />,
		children: [
			// Default Redirect Based on Auth State
			{
				index: true,
				element: <RootRedirect />,
			},

			// Authentication Routes (For Unauthenticated Users)
			{
				path: "/auth",
				children: authRoutes,
			},

			// Protected Routes (For Authenticated Users) - Now unified, no role-based routing
			{
				path: "/",
				children: protectedRoutes,
			},

			{
				path: "/public/success",
				element: <PublicSuccess />,
			},

			// Not Found Page
			{
				path: "/404",
				element: <NotFoundPage />,
			},
			{
				path: "*",
				element: <Navigate to="/404" replace />,
			},
		],
	},
] as RouteObject[];

export const routerConfig = createBrowserRouter(routes, { basename });
