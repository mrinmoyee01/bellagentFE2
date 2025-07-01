import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";

const SubscriberSettingsPage = () => {
    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                    Workspace Settings
                </h1>
                <p className="text-sm text-muted-foreground">
                    Configure general settings, branding, and preferences for your Bellagent workspace.
                </p>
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
                        className="w-full h-10 px-3 py-2 border border-[var(--gray-300)] dark:border-[var(--gray-600)] bg-background text-foreground rounded-md text-sm"
                    />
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
                        className="w-full h-10 px-3 py-2 border border-[var(--gray-300)] dark:border-[var(--gray-600)] bg-background text-foreground rounded-md text-sm"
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
            </div>
        </div>
    );
};

export default SubscriberSettingsPage;
