import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import Button from "@mui/material/Button";

import NotificationBell from "@/components/notifications/NotificationBell";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import type { RootState } from "@/store/store";
import { performLogout } from "@/store/authHelpers";

export default function AppHeader() {
	const dispatch = useDispatch();
	const user = useSelector((s: RootState) => s.auth.user);

	const onLogout = async () => {
		await performLogout(dispatch);
	};

	return (
		<header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between bg-[var(--background)] px-4 border-b-1 border-b-gray-200 dark:border-b-gray-700">
			<div className="flex items-center gap-2">
				<ThemeSwitcher2 />
			</div>
			<div className="flex items-center gap-2">
				<NotificationBell />
				{user && (
					<button
						onClick={onLogout}
						className="text-error-600 text-sm leading-[16px] font-semibold cursor-pointer ml-1 px-3 py-1.5 rounded-[4px] transition-all duration-400 hover:bg-[var(--error-500)]/12"
					>
						Logout
					</button>
				)}
			</div>
		</header>
	);
}
