import NotificationBell from "@/components/notifications/NotificationBell";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { performLogout } from "@/store/authHelpers";
import { useDispatch } from "react-redux";
import Button from "@mui/material/Button";

export default function AppHeader() {
	const dispatch = useDispatch();
	const user = useSelector((s: RootState) => s.auth.user);

	const onLogout = async () => {
		await performLogout(dispatch);
	};

	console.log("testttttttttttttttting");

	return (
		<header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b bg-white/80 px-4 backdrop-blur dark:bg-neutral-900/70">
			<div className="flex items-center gap-2">
				<img src="/logo.svg" alt="Logo" className="h-6" />
				<span className="text-sm font-semibold opacity-70">BellAgent</span>
			</div>
			<h2>tesssssssssssssssssssssssssssssssssssssssssssssssst</h2>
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
