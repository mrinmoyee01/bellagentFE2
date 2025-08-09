import { PermissionGate } from "@/components/auth/PermissionGate";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";

const SubscriberUsersPage = () => {
    const { getResourcePermissions } = usePermissions();
    
    // Get subscriber users permissions
    const subscriberUsersPermissions = getResourcePermissions('subscriber-users');

    // Check if user has view permissions
    if (!subscriberUsersPermissions.canView) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        You don't have permission to view subscriber users.
                    </p>
                </div>
            </div>
        );
    }
    // Sample users data
    const users = [
        { id: 1, name: "John Doe", email: "john@example.com", role: "Admin", status: "Active", lastActive: "2 hours ago" },
        { id: 2, name: "Jane Smith", email: "jane@example.com", role: "Editor", status: "Active", lastActive: "1 day ago" },
        { id: 3, name: "Mike Johnson", email: "mike@example.com", role: "Viewer", status: "Pending", lastActive: "Never" },
        { id: 4, name: "Sarah Wilson", email: "sarah@example.com", role: "Editor", status: "Inactive", lastActive: "1 week ago" },
        { id: 5, name: "Tom Brown", email: "tom@example.com", role: "Viewer", status: "Active", lastActive: "3 hours ago" }
    ];

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                        User Management
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {subscriberUsersPermissions.canManage 
                            ? "Manage members of your workspace and assign appropriate roles."
                            : "View workspace members and their roles."
                        }
                    </p>
                </div>
                {subscriberUsersPermissions.canManage && (
                    <button className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 transition-colors">
                        Add User
                    </button>
                )}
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
                        <th className="px-6 py-3">Last Active</th>
                        {subscriberUsersPermissions.canManage && (
                            <th className="px-6 py-3 text-right">Actions</th>
                        )}
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--gray-200)] dark:divide-[var(--gray-700)]">
                    {users.map((user) => (
                        <tr key={user.id}>
                            <td className="px-6 py-4 font-medium text-foreground">{user.name}</td>
                            <td className="px-6 py-4">{user.email}</td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                                    {user.role}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                    user.status === 'Active' ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' :
                                    user.status === 'Pending' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400' :
                                    'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                }`}>
                                    {user.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{user.lastActive}</td>
                            {subscriberUsersPermissions.canManage && (
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        {user.status === 'Pending' ? (
                                            <button className="text-sm text-brand-600 hover:underline">Resend Invite</button>
                                        ) : (
                                            <button className="text-sm text-brand-600 hover:underline">Edit</button>
                                        )}
                                        <button className="text-sm text-error-600 hover:underline">Remove</button>
                                    </div>
                                </td>
                            )}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* User Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{users.length}</p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center">
                        <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                            <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{users.filter(u => u.status === 'Active').length}</p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center">
                        <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                            <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{users.filter(u => u.status === 'Pending').length}</p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center">
                        <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Inactive</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{users.filter(u => u.status === 'Inactive').length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* View-only message */}
            {!subscriberUsersPermissions.canManage && (
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h4 className="font-medium text-blue-900 dark:text-blue-100">View-Only Mode</h4>
                    </div>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                        You have read-only access to workspace users. Contact your administrator to request user management permissions.
                    </p>
                </div>
            )}
        </div>
    );
};

export default SubscriberUsersPage;
