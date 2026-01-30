import { createBrowserRouter, Navigate, type RouteObject, useRouteError } from "react-router-dom";

import { envConfig } from "@/configs/env.ts";
import { authRoutes } from "@/routes/authRoutes";
import NotFoundPage from "@/pages/NotFoundPage.tsx";
import { protectedRoutes } from "@/routes/protectedRoutes.tsx";
import RootRedirect from "@/components/RootRedirect";
import PublicSuccess from "@/pages/PublicSuccess";
import { GlobalError } from "@/components/GlobalError";

const RouteErrorBoundary = () => {
	const error = useRouteError();
	return <GlobalError error={error} />;
};

const basename = envConfig.HOMEPAGE;

const routes: RouteObject[] = [
	// Default Redirect Based on Auth State
	{
		index: true,
		element: <RootRedirect />,
		errorElement: <RouteErrorBoundary />,
	},

	// Authentication Routes (For Unauthenticated Users)
	{
		path: "/auth",
		children: authRoutes,
		errorElement: <RouteErrorBoundary />,
	},

	// Protected Routes (For Authenticated Users) - Now unified, no role-based routing
	{
		path: "/",
		children: protectedRoutes,
		errorElement: <RouteErrorBoundary />,
	},

	{
		path: "/public/success",
		element: <PublicSuccess />,
		errorElement: <RouteErrorBoundary />,
	},

	// Not Found Page
	{
		path: "/404",
		element: <NotFoundPage />,
		errorElement: <RouteErrorBoundary />,
	},
	{
		path: "*",
		element: <Navigate to="/404" replace />,
		errorElement: <RouteErrorBoundary />,
	},
] as RouteObject[];

export const routerConfig = createBrowserRouter(routes, { basename });
