import { usePermissions } from "@/hooks/usePermissions";

const SubscriberRolesPage = () => {
    const { getResourcePermissions } = usePermissions();
    
    // Get subscriber roles permissions
    const subscriberRolesPermissions = getResourcePermissions('subscriber-roles');

    // Check if user has view permissions
    if (!subscriberRolesPermissions.canView) {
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
                        You don&apos;t have permission to view subscriber roles.
                    </p>
                </div>
            </div>
        );
    }
    // Sample roles data
    const roles = [
        { 
            id: 1, 
            name: "Workspace Admin", 
            description: "Full access to all workspace features and settings", 
            userCount: 2, 
            isDefault: false,
            permissions: ["manage-users", "manage-settings", "view-analytics"]
        },
        { 
            id: 2, 
            name: "Editor", 
            description: "Can create, edit, and manage AI agents and templates", 
            userCount: 5, 
            isDefault: false,
            permissions: ["manage-ai-agents", "manage-templates", "view-analytics"]
        },
        { 
            id: 3, 
            name: "Viewer", 
            description: "Read-only access to agents, templates, and basic analytics", 
            userCount: 8, 
            isDefault: true,
            permissions: ["view-ai-agents", "view-templates", "view-analytics"]
        },
        { 
            id: 4, 
            name: "Guest", 
            description: "Limited access for external collaborators", 
            userCount: 3, 
            isDefault: false,
            permissions: ["view-ai-agents"]
        }
    ];

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                        Role Management
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {subscriberRolesPermissions.canManage 
                            ? "Manage user roles and access levels within your workspace."
                            : "View user roles and access levels within your workspace."
                        }
                    </p>
                </div>
                {subscriberRolesPermissions.canManage && (
                    <button className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 transition-colors">
                        Add Role
                    </button>
                )}
            </div>

            {/* Roles Table */}
            <div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] bg-white dark:bg-[var(--gray-800)] shadow-sm overflow-hidden">
                <table className="min-w-full text-sm">
                    <thead className="bg-[var(--gray-50)] dark:bg-[var(--gray-700)] text-left text-muted-foreground">
                    <tr>
                        <th className="px-6 py-3">Role</th>
                        <th className="px-6 py-3">Description</th>
                        <th className="px-6 py-3">Users</th>
                        <th className="px-6 py-3">Permissions</th>
                        {subscriberRolesPermissions.canManage && (
                            <th className="px-6 py-3 text-right">Actions</th>
                        )}
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--gray-200)] dark:divide-[var(--gray-700)]">
                    {roles.map((role) => (
                        <tr key={role.id}>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-foreground font-medium">{role.name}</span>
                                    {role.isDefault && (
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                                            Default
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{role.description}</td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                                    {role.userCount} users
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex flex-wrap gap-1">
                                    {role.permissions.slice(0, 2).map((permission, index) => (
                                        <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400">
                                            {permission}
                                        </span>
                                    ))}
                                    {role.permissions.length > 2 && (
                                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                                            +{role.permissions.length - 2} more
                                        </span>
                                    )}
                                </div>
                            </td>
                            {subscriberRolesPermissions.canManage && (
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button className="text-sm text-brand-600 hover:underline">View</button>
                                        <button className="text-sm text-brand-600 hover:underline">Edit</button>
                                        {!role.isDefault && (
                                            <button className="text-sm text-error-600 hover:underline">Delete</button>
                                        )}
                                    </div>
                                </td>
                            )}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Role Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Roles</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{roles.length}</p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center">
                        <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                            <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{roles.reduce((sum, role) => sum + role.userCount, 0)}</p>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                            <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Default Role</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{roles.find(r => r.isDefault)?.name}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* View-only message */}
            {!subscriberRolesPermissions.canManage && (
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h4 className="font-medium text-blue-900 dark:text-blue-100">View-Only Mode</h4>
                    </div>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                        You have read-only access to workspace roles. Contact your administrator to request role management permissions.
                    </p>
                </div>
            )}
        </div>
    );
};

export default SubscriberRolesPage;
