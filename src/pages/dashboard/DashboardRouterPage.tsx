import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { USER_ROLES} from "@/helpers/constants";
import { pagePaths } from "@/configs/pagePaths";
import type { RootState } from "@/store/store";

const DashboardRouterPage = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const navigate = useNavigate();

    useEffect(() => {
        // Adjust these to your roles and pagePaths
        if (user) {
            if (user.role === USER_ROLES.ADMIN) {
                navigate(pagePaths.dashboard.admin, { replace: true });
            } else if (user.role === USER_ROLES.MANAGER) {
                navigate(pagePaths.dashboard.manager, { replace: true });
            } else if (user.role === USER_ROLES.SUBSCRIBER) {
                navigate(pagePaths.dashboard.subscriber, { replace: true });
            } else {
                // Optionally: send to a 404 or "unknown role" page
                navigate("/404", { replace: true });
            }
        }
    }, [user, navigate]);

    return <div>Redirecting to your dashboard...</div>;
};

export default DashboardRouterPage;
