import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { usePermissions } from "@/hooks/usePermissions";

const SubscriberSettingsPage = () => {
    const { getResourcePermissions } = usePermissions();
    
    // Get subscriber settings permissions
    const subscriberSettingsPermissions = getResourcePermissions('subscriber-settings');

    // Check if user has view permissions
    if (!subscriberSettingsPermissions.canView) {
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
                        You don&apos;t have permission to view subscriber settings.
                    </p>
                </div>
            </div>
        );
    }
    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex items-start justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                        Workspace Settings
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Configure general settings, branding, and preferences for your Bellagent workspace.
                    </p>
                </div>
                {subscriberSettingsPermissions.canManage && (
                    <div className="flex gap-2">
                        <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded text-sm transition">
                            Reset
                        </button>
                        <button className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded text-sm transition">
                            Save Changes
                        </button>
                    </div>
                )}
            </div>

            {/* Settings Form */}
            <div className="space-y-6 rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] bg-white dark:bg-[var(--gray-800)] p-6 shadow-sm max-w-3xl">

                {/* Workspace Name */}
                <div className="space-y-2">
                    <label htmlFor="workspace" className="block text-sm font-medium text-foreground">
                        Workspace Name
                    </label>
                    <input
                        id="workspace"
                        type="text"
                        placeholder="e.g. Bellagent HQ"
                        defaultValue="My Workspace"
                        className="w-full h-10 px-3 py-2 border border-[var(--gray-300)] dark:border-[var(--gray-600)] bg-background text-foreground rounded-md text-sm"
                        disabled={!subscriberSettingsPermissions.canManage}
                    />
                    {!subscriberSettingsPermissions.canManage && (
                        <p className="text-xs text-muted-foreground">Read-only: Contact admin to modify workspace settings</p>
                    )}
                </div>

                {/* Contact Email */}
                <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium text-foreground">
                        Contact Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        defaultValue="user@example.com"
                        className="w-full h-10 px-3 py-2 border border-[var(--gray-300)] dark:border-[var(--gray-600)] bg-background text-foreground rounded-md text-sm"
                        disabled={!subscriberSettingsPermissions.canManage}
                    />
                </div>

                {/* Theme Preference */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">
                        Theme Preference
                    </label>
                    <div className="flex items-center justify-between rounded-md border border-[var(--gray-300)] dark:border-[var(--gray-600)] bg-background px-4 py-3">
                        <span className="text-sm text-muted-foreground">
                            Toggle light/dark mode for your dashboard experience.
                        </span>
                        <ThemeSwitcher2 />
                    </div>
                </div>

                {/* View-only message */}
                {!subscriberSettingsPermissions.canManage && (
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <h4 className="font-medium text-blue-900 dark:text-blue-100">View-Only Mode</h4>
                        </div>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                            You have read-only access to workspace settings. Contact your administrator to request changes.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SubscriberSettingsPage;
