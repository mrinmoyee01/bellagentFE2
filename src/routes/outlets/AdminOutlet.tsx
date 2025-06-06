import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import type { RootState } from "@/store/store";
import { USER_ROLES } from "@/helpers/constants";

export const AdminOutlet = () => {
    const role = useSelector((state: RootState) => state.auth.user?.role);
    if (role !== USER_ROLES.ADMIN) return <Navigate to="/dashboard" replace />;

    return (
        <Outlet />
    );
};
