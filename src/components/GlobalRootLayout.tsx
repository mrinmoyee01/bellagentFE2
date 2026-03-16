import { Outlet } from "react-router-dom";
import { LogoutListener } from "@/components/LogoutListener";

export const GlobalRootLayout = () => {
	return (
		<>
			<LogoutListener />
			<Outlet />
		</>
	);
};
