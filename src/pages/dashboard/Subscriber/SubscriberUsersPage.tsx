import { PermissionGate } from "@/components/auth/PermissionGate";
import { PERMISSION_SLUGS } from "@/hooks/usePermissions";

const SubscriberUsersPage = () => {
    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                        User Management
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Manage members of your workspace and assign appropriate roles.
                    </p>
                </div>
                <PermissionGate permission={PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE}>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                        Add User
                    </button>
                </PermissionGate>
            </div>

            {/* Users Table */}
            <div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] bg-white dark:bg-[var(--gray-800)] shadow-sm overflow-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-[var(--gray-50)] dark:bg-[var(--gray-700)] text-left text-muted-foreground">
                    <tr>
                        <th className="px-6 py-3">Name</th>
                        <th className="px-6 py-3">Email</th>
                        <th className="px-6 py-3">Role</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--gray-200)] dark:divide-[var(--gray-700)]">
                    <tr>
                        <td className="px-6 py-4 font-medium text-foreground">John Doe</td>
                        <td className="px-6 py-4">john@example.com</td>
                        <td className="px-6 py-4">Admin</td>
                        <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-success-100 text-success-700">
                                    Active
                                </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                            <PermissionGate permission={PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE}>
                                <button className="text-sm text-brand-600 hover:underline mr-3">Edit</button>
                                <button className="text-sm text-error-600 hover:underline">Remove</button>
                            </PermissionGate>
                        </td>
                    </tr>
                    <tr>
                        <td className="px-6 py-4 font-medium text-foreground">Jane Smith</td>
                        <td className="px-6 py-4">jane@example.com</td>
                        <td className="px-6 py-4">Viewer</td>
                        <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-warning-100 text-warning-800">
                                    Pending
                                </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                            <PermissionGate permission={PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE}>
                                <button className="text-sm text-brand-600 hover:underline mr-3">Resend Invite</button>
                                <button className="text-sm text-error-600 hover:underline">Remove</button>
                            </PermissionGate>
                        </td>
                    </tr>
                    {/* Loop more users dynamically */}
                    </tbody>
                </table>
            </div>

            {/* Add User CTA */}
            <div className="flex justify-end">
                <button className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-md transition">
                    Invite New User
                </button>
            </div>
        </div>
    );
};

export default SubscriberUsersPage;
