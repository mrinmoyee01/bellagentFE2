// src/components/layouts/DashboardLayout/index.tsx
import type { ReactNode } from "react";

import SideNavbar from "@/components/layouts/DashboardLayout/SideNavbar";
// ✅ add this line
import AppHeader from "@/components/layouts/AppHeader";

export const DashboardLayout = ({ children }: { children: ReactNode }) => {
	return (
		<div className="flex">
			<SideNavbar />

			{/* keep the right pane scrollable, header sticky */}
			<div className="w-full max-h-screen overflow-auto">
				{/* ✅ render header at the very top */}
				<AppHeader />

				{/* page content */}
				<div className="px-8 py-6">{children}</div>
			</div>
		</div>
	);
};
