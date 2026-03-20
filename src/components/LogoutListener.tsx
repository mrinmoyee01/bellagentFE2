import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { logout } from "@/store/slices/authSlice";
import { apiSlice, aiApiSlice } from "@/store/slices/apiSlice";

export const LogoutListener = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();

	useEffect(() => {
		const handleLogout = () => {
			(window as any)._loggingOut = false;

			// Clear Redux state for the current tab
			dispatch(logout());

			// Reset all RTK Query caches to ensure fresh state if someone logs in again
			dispatch(apiSlice.util.resetApiState());
			dispatch(aiApiSlice.util.resetApiState());

			// Redirect to login
			navigate("/auth/login", { replace: true });
		};

		const handleStorageChange = (event: StorageEvent) => {
			// Listen for the cross-tab logout signal
			if (event.key === "bellagent_logout_event" && event.newValue) {
				handleLogout();
			}
		};

		window.addEventListener("bellagent:force-logout", handleLogout);
		window.addEventListener("storage", handleStorageChange);

		return () => {
			window.removeEventListener("bellagent:force-logout", handleLogout);
			window.removeEventListener("storage", handleStorageChange);
		};
	}, [navigate, dispatch]);

	return null;
};
