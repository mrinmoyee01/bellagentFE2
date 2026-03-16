import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const LogoutListener = () => {
	const navigate = useNavigate();

	useEffect(() => {
		const handleLogout = () => {
			(window as any)._loggingOut = false;
			navigate("/auth/login", { replace: true });
		};

		window.addEventListener("bellagent:force-logout", handleLogout);
		return () => {
			window.removeEventListener("bellagent:force-logout", handleLogout);
		};
	}, [navigate]);

	return null;
};
