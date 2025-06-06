import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

const AdminDashboardPage = () => {
    const user = useSelector((state: RootState) => state.auth.user);

    return (
        <div className="p-6 space-y-4">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-600">
                Welcome back, <span className="font-semibold">{user?.email}</span>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg shadow-sm">
                    <h2 className="text-lg font-semibold">User Management</h2>
                    <p className="text-sm text-gray-500">View and manage users, roles, and access.</p>
                </div>
                <div className="p-4 border rounded-lg shadow-sm">
                    <h2 className="text-lg font-semibold">Platform Stats</h2>
                    <p className="text-sm text-gray-500">Track usage, performance, and system logs.</p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboardPage;
