import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

const SubscriberDashboardPage = () => {
    const user = useSelector((state: RootState) => state.auth.user);

    return (
        <div className="p-6 space-y-4">
            <h1 className="text-2xl font-bold">Subscriber Dashboard</h1>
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
        </div>
    );
};

export default SubscriberDashboardPage;
