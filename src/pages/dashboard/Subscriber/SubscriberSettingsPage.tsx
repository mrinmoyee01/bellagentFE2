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
        <div className="space-y-4">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold">
                    Workspace Settings
                    <small className="block w-full  font-normal text-[13px] leading-[17px] mt-1">Configure general settings, branding, and preferences for your Bellagent workspace.</small>
                </h2>
                {subscriberSettingsPermissions.canManage && (
                    <div className="ml-auto flex gap-2">
                        <button className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 border border-gray-400 hover:border-[var(--brand-500)] hover:bg-[var(--brand-500)] text-gray-600 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none sm:min-w-22 whitespace-nowrap">
                            Reset
                        </button>
                        <button className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none sm:min-w-22 whitespace-nowrap">
                            Save
                        </button>
                    </div>
                )}
            </div>

            {/* Settings Form */}
            <div className="wh-box w-full sm:w-1/2">

                {/* Workspace Name */}
                <div className="mb-4">
                    <label htmlFor="workspace" className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                        Workspace Name
                    </label>
                    <input
                        id="workspace"
                        type="text"
                        placeholder="e.g. Bellagent HQ"
                        defaultValue="My Workspace"
                        className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!subscriberSettingsPermissions.canManage}
                    />
                    {!subscriberSettingsPermissions.canManage && (
                        <p className="text-xs text-muted-foreground">Read-only: Contact admin to modify workspace settings</p>
                    )}
                </div>

                {/* Contact Email */}
                <div className="mb-4">
                    <label htmlFor="email" className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                        Contact Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        defaultValue="user@example.com"
                        className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!subscriberSettingsPermissions.canManage}
                    />
                </div>

                {/* Theme Preference */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-foreground">
                        Theme Preference
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-3 w-full min-h-11 px-4 py-1.5 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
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
