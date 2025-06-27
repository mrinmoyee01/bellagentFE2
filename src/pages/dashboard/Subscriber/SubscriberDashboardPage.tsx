const SubscriberDashboardPage = () => {
    return <div className="space-y-8">
        {/* Page Header */}
        <div className="space-y-1">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                Welcome to Bellagent
            </h1>
            <p className="text-sm text-muted-foreground">
                Your no-code AI workspace to build and deploy intelligent agents effortlessly.
            </p>
        </div>

        {/* Dashboard Content Placeholder */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] p-6 bg-white dark:bg-[var(--gray-800)] shadow-sm">
                <h3 className="text-lg font-medium text-foreground">Start Building</h3>
                <p className="text-sm text-muted-foreground mt-2">
                    Create your first AI agent using a prebuilt template.
                </p>
            </div>
            <div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] p-6 bg-white dark:bg-[var(--gray-800)] shadow-sm">
                <h3 className="text-lg font-medium text-foreground">Connected Channels</h3>
                <p className="text-sm text-muted-foreground mt-2">
                    Integrate WhatsApp, Gmail, Instagram, and more.
                </p>
            </div>
            <div className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] p-6 bg-white dark:bg-[var(--gray-800)] shadow-sm">
                <h3 className="text-lg font-medium text-foreground">Recent Activity</h3>
                <p className="text-sm text-muted-foreground mt-2">
                    Monitor your recent AI actions and events.
                </p>
            </div>
        </div>
    </div>;
};

export default SubscriberDashboardPage;
