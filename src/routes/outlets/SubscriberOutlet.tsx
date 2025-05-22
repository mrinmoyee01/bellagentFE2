import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import type {RootState} from "@/store/store";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";

export const SubscriberOutlet = () => {
    const role = useSelector((state: RootState) => state.auth.user?.role);
    if (role !== "user") return <Navigate to="/dashboard" replace />;

    return (
        <DashboardLayout>
            <Outlet />
        </DashboardLayout>
    );
};
