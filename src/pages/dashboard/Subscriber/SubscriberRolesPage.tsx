const SubscriberRolesPage = () => {
    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                    Role Management
                </h1>
                <p className="text-sm text-muted-foreground">
                    Manage user roles and access levels within your Bellagent workspace.
                </p>
            </div>

            {/* Roles Table Placeholder */}
            <div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] bg-white dark:bg-[var(--gray-800)] shadow-sm overflow-hidden">
                <table className="min-w-full text-sm">
                    <thead className="bg-[var(--gray-50)] dark:bg-[var(--gray-700)] text-left text-muted-foreground">
                    <tr>
                        <th className="px-6 py-3">Role</th>
                        <th className="px-6 py-3">Description</th>
                        <th className="px-6 py-3">Users</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--gray-200)] dark:divide-[var(--gray-700)]">
                    <tr>
                        <td className="px-6 py-4 text-foreground font-medium">Admin</td>
                        <td className="px-6 py-4">Full access to all features</td>
                        <td className="px-6 py-4">2 users</td>
                        <td className="px-6 py-4 text-right">
                            <button className="text-sm text-brand-600 hover:underline">Edit</button>
                        </td>
                    </tr>
                    <tr>
                        <td className="px-6 py-4 text-foreground font-medium">Viewer</td>
                        <td className="px-6 py-4">Can view agents and stats only</td>
                        <td className="px-6 py-4">4 users</td>
                        <td className="px-6 py-4 text-right">
                            <button className="text-sm text-brand-600 hover:underline">Edit</button>
                        </td>
                    </tr>
                    {/* Add more rows dynamically */}
                    </tbody>
                </table>
            </div>

            {/* Add Role CTA (optional) */}
            <div className="flex justify-end">
                <button className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-md transition">
                    Add New Role
                </button>
            </div>
        </div>
    );
};

export default SubscriberRolesPage;
