import { RouterProvider } from "react-router-dom";

import { routerConfig } from "@/routes/routesConfig.tsx";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

export const AppRoutes = () => {
	const authData = useSelector((state: RootState) => state.auth);
	console.log(authData, "authData");

	return <RouterProvider router={routerConfig} />;
};
