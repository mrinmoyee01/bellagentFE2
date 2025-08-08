
import { Outlet } from "react-router-dom";

import { PageTransition } from "@/components/PageTransition.tsx";

/**
 * DashboardMainOutlet:
 * - Main dashboard outlet that doesn't impose any specific layout
 * - UnifiedDashboardOutlet handles the unified layout
 * - Only provides page transitions for top-level routes
 */
export const DashboardMainOutlet = () => {
    return (
        <PageTransition>
            <Outlet />
        </PageTransition>
    );
};