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
					<Button size="small" onClick={onLogout}>
						Logout
					</Button>
				)}
			</div>
		</header>
	);
}
