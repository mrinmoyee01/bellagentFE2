import { RouterProvider } from "react-router-dom";

import { routerConfig } from "@/routes/routesConfig.tsx";
import { envConfig } from "@/configs/env";

export const AppRoutes = () => {
	console.log(envConfig, "envConfig");
	return <RouterProvider router={routerConfig} />;
};
