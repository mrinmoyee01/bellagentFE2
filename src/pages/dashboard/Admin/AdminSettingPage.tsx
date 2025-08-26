import { Typography, Divider } from "@mui/material";

import { usePermissions } from "@/hooks/usePermissions";

const AdminSettingPage = () => {
    const { getResourcePermissions } = usePermissions();
    
    // Get settings permissions
    const settingsPermissions = getResourcePermissions('settings');

    // Check if user has view permissions
    if (!settingsPermissions.canView) {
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
                        You don&apos;t have permission to view admin settings.
                    </p>
                </div>
            </div>
        );
    }
    return (
        <>
            <div className="flex flex-wrap gap-3 items-center pb-4">
                <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">Admin Settings</h2>
                <div className="ml-auto">
                    {settingsPermissions.canManage && (
                        <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">
                            Save All Changes
                        </button>
                    )}
                </div>
            </div>
            <div className="wh-box mt-4">
                <div className="flex flex-wrap gap-x-4 items-center justify-between mb-3">
                    <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold">General Settings</h3>
                    {settingsPermissions.canManage && (
                        <button className="text-brand-600 hover:text-brand-700 text-sm font-medium transition">
                            Reset to Defaults
                        </button>
                    )}
                </div>
                <Typography className="text-gray-600 dark:text-gray-300"  paragraph>
                    Configure general application settings, preferences, and default values.
                </Typography>
                <Divider sx={{ my: 2 }} />
                
                {/* Sample settings fields */}
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Application Name
                            </label>
                            <input
                                type="text"
                                defaultValue="Bellagent Platform"
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-800"
                                disabled={!settingsPermissions.canManage}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Support Email
                            </label>
                            <input
                                type="email"
                                defaultValue="support@bellagent.com"
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-800"
                                disabled={!settingsPermissions.canManage}
                            />
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Default Language
                        </label>
                        <select
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-800"
                            disabled={!settingsPermissions.canManage}
                        >
                            <option value="en">English</option>
                            <option value="es">Spanish</option>
                            <option value="fr">French</option>
                            <option value="de">German</option>
                        </select>
                    </div>
                </div>
            </div>
            <div className="wh-box mt-4">
                <div className="flex flex-wrap gap-x-4 items-center justify-between mb-3">
                    <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold">Security Settings</h3>
                    {settingsPermissions.canManage && (
                        <button className="text-red-600 hover:text-red-700 text-sm font-medium transition">
                            Advanced Security
                        </button>
                    )}
                </div>
                <Typography className="text-gray-600 dark:text-gray-300" paragraph>
                    Manage security policies, authentication methods, and access controls.
                </Typography>
                <Divider sx={{ my: 2 }} />
                
                {/* Sample security settings */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded">
                        <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">Two-Factor Authentication</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Require 2FA for all admin users</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                defaultChecked
                                disabled={!settingsPermissions.canManage}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded">
                        <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">Session Timeout</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Auto-logout after inactivity</p>
                        </div>
                        <select
                            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800"
                            disabled={!settingsPermissions.canManage}
                        >
                            <option value="30">30 minutes</option>
                            <option value="60" selected>1 hour</option>
                            <option value="120">2 hours</option>
                            <option value="480">8 hours</option>
                        </select>
                    </div>
                </div>
            </div>
            <div className="wh-box mt-4">
                <div className="flex flex-wrap gap-x-4 items-center justify-between mb-3">
                    <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold">Notification Settings</h3>
                    {settingsPermissions.canManage && (
                        <button className="text-brand-600 hover:text-brand-700 text-sm font-medium transition">
                            Test Notifications
                        </button>
                    )}
                </div>
                <Typography className="text-gray-600 dark:text-gray-300"  paragraph>
                    Configure email notifications, alerts, and communication preferences.
                </Typography>
                <Divider sx={{ my: 2 }} />
                
                {/* Sample notification settings */}
                <div className="space-y-4">
                    {[
                        { label: "System Alerts", description: "Critical system notifications and errors", defaultChecked: true },
                        { label: "User Activity", description: "New user registrations and activity reports", defaultChecked: false },
                        { label: "Security Events", description: "Login attempts and security warnings", defaultChecked: true },
                        { label: "Maintenance Updates", description: "Scheduled maintenance and updates", defaultChecked: true }
                    ].map((setting, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded">
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">{setting.label}</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{setting.description}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    className="sr-only peer" 
                                    defaultChecked={setting.defaultChecked}
                                    disabled={!settingsPermissions.canManage}
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    ))}
                </div>
                
                {settingsPermissions.canManage && (
                    <div className="flex flex-wrap gap-4 justify-end items-center w-full py-4">
                        <button className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer">Cancel</button>
                        <button
                            type="submit"
                            className="w-auto py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] font-medium transition duration-300 cursor-pointer outline-none">Save Changes</button>
                    </div>
                )}
            </div>
        </>
    );
};

export default AdminSettingPage;
