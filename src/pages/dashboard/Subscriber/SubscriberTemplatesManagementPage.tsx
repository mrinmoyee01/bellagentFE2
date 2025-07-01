const SubscriberTemplatesManagementPage = () => {
    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                    Template Management
                </h1>
                <p className="text-sm text-muted-foreground">
                    Manage your AI agent templates — customize, duplicate, or delete them.
                </p>
            </div>

            {/* Template Grid/List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((_, index) => (
                    <div
                        key={index}
                        className="rounded-xl border border-[var(--gray-200)] dark:border-[var(--gray-700)] bg-white dark:bg-[var(--gray-800)] p-5 shadow-sm flex flex-col justify-between"
                    >
                        <div>
                            <h3 className="text-lg font-medium text-foreground mb-1">
                                AI Sales Assistant
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Automatically respond to incoming leads with personalized follow-ups.
                            </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2">
                            <button className="text-sm text-brand-600 hover:underline">View</button>
                            <button className="text-sm text-brand-600 hover:underline">Duplicate</button>
                            <button className="text-sm text-error-600 hover:underline">Delete</button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add New Template CTA */}
            <div className="flex justify-end pt-2">
                <button className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-md transition">
                    Create New Template
                </button>
            </div>
        </div>
    );
};

export default SubscriberTemplatesManagementPage;
