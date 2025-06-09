import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { logout } from "@/store/slices/authSlice";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { pagePaths } from "@/configs/pagePaths";

const SubscriberDashboardPage = () => {
    const user = useSelector((state: RootState) => state.auth.user);

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleLogout = () => {
        dispatch(logout());
        // Send user to the login page ( adjust the path as needed )
        navigate(pagePaths.auth.login);
    };

    return (
        <div className="p-6 space-y-4">
            <h1 className="text-2xl font-bold">Manager Dashboard</h1>
            <p className="text-gray-600">
                Hello <span className="font-semibold">{user?.email}</span>, here's what you can do.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg shadow-sm">
                    <h2 className="text-lg font-semibold">My Agents</h2>
                    <p className="text-sm text-gray-500">View or manage your AI agents.</p>
                </div>
                <div className="p-4 border rounded-lg shadow-sm">
                    <h2 className="text-lg font-semibold">Integrations</h2>
                    <p className="text-sm text-gray-500">Manage your connected tools and workflows.</p>
                </div>
            </div>
            <li className="border-t border-gray-200 p-3" onClick={handleLogout}>
                <Link to="" className="text-md py-2 px-3 flex gap-2 items-center text-black-700 bont-bold hover:text-blue-700 transition">
                    <i className="fa-solid fa-right-from-bracket w-5"></i>
                    Logout
                </Link>
            </li>
        </div>
    );
};

export default SubscriberDashboardPage;
