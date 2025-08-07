
import { Outlet } from "react-router-dom";

import { PageTransition } from "@/components/PageTransition.tsx";

/**
 * DashboardMainOutlet:
 * - Main dashboard outlet that doesn't impose any specific layout
 * - Individual outlets (AdminOutlet, SubscriberOutlet) handle their own layouts
 * - Only provides page transitions
 */
export const DashboardMainOutlet = () => {
    return (
        <PageTransition>
            <Outlet />
        </PageTransition>
    );
};