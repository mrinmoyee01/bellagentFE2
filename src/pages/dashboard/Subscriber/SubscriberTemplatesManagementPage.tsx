import { useState } from "react";

import { usePermissions } from "@/hooks/usePermissions";

const SubscriberTemplatesManagementPage = () => {
    const { getResourcePermissions } = usePermissions();
    const [selectedTemplates, setSelectedTemplates] = useState<number[]>([]);
    const [filterCategory, setFilterCategory] = useState<string>("all");
    const [filterStatus, setFilterStatus] = useState<string>("all");
    
    // Get template permissions
    const templatePermissions = getResourcePermissions('templates');

    // Check if user has view permissions
    if (!templatePermissions.canView) {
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
                        You don&apos;t have permission to view templates.
                    </p>
                </div>
            </div>
        );
    }

    // Sample template data
    const templates = [
        {
            id: 1,
            name: "AI Sales Assistant",
            description: "Automatically respond to incoming leads with personalized follow-ups.",
            category: "Sales",
            lastModified: "2 days ago",
            status: "Active"
        },
        {
            id: 2,
            name: "Customer Support Bot",
            description: "Handle customer inquiries and provide instant support 24/7.",
            category: "Support",
            lastModified: "1 week ago",
            status: "Draft"
        },
        {
            id: 3,
            name: "Lead Qualification Agent",
            description: "Screen and qualify incoming leads before routing to sales team.",
            category: "Marketing",
            lastModified: "3 days ago",
            status: "Active"
        }
    ];

    // Filter templates based on category and status
    const filteredTemplates = templates.filter(template => {
        const categoryMatch = filterCategory === "all" || template.category === filterCategory;
        const statusMatch = filterStatus === "all" || template.status === filterStatus;
        return categoryMatch && statusMatch;
    });

    const handleSelectTemplate = (templateId: number) => {
        setSelectedTemplates(prev => 
            prev.includes(templateId) 
                ? prev.filter(id => id !== templateId)
                : [...prev, templateId]
        );
    };

    const handleSelectAll = () => {
        if (selectedTemplates.length === filteredTemplates.length) {
            setSelectedTemplates([]);
        } else {
            setSelectedTemplates(filteredTemplates.map(t => t.id));
        }
    };

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex items-start justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                        Template Management
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {templatePermissions.canManage 
                            ? "Manage your AI agent templates — customize, duplicate, or delete them."
                            : "View your AI agent templates and their configurations."
                        }
                    </p>
                </div>
                {templatePermissions.canManage && (
                    <button className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-md transition">
                        Create New Template
                    </button>
                )}
            </div>

            {/* Filters and Bulk Actions - Only for Manage Permission */}
            {templatePermissions.canManage && (
                <div className="flex items-center justify-between gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={selectedTemplates.length === filteredTemplates.length && filteredTemplates.length > 0}
                                onChange={handleSelectAll}
                                className="w-4 h-4 text-brand-600 rounded border-gray-300"
                            />
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Select All ({selectedTemplates.length} selected)
                            </label>
                        </div>
                        
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800"
                        >
                            <option value="all">All Categories</option>
                            <option value="Sales">Sales</option>
                            <option value="Support">Support</option>
                            <option value="Marketing">Marketing</option>
                        </select>
                        
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800"
                        >
                            <option value="all">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Draft">Draft</option>
                        </select>
                    </div>
                    
                    {selectedTemplates.length > 0 && (
                        <div className="flex items-center gap-2">
                            <button className="px-3 py-1 text-sm text-brand-600 hover:text-brand-700 font-medium transition">
                                Bulk Duplicate
                            </button>
                            <button className="px-3 py-1 text-sm text-red-600 hover:text-red-700 font-medium transition">
                                Bulk Delete
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Template Grid/List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTemplates.map((template) => (
                    <div
                        key={template.id}
                        className={`rounded-xl border p-5 shadow-sm flex flex-col justify-between transition ${
                            selectedTemplates.includes(template.id) 
                                ? 'border-brand-300 dark:border-brand-600 bg-brand-50 dark:bg-brand-900/10'
                                : 'border-[var(--gray-200)] dark:border-[var(--gray-700)] bg-white dark:bg-[var(--gray-800)]'
                        }`}
                    >
                        <div>
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-start gap-3 flex-1">
                                    {templatePermissions.canManage && (
                                        <input
                                            type="checkbox"
                                            checked={selectedTemplates.includes(template.id)}
                                            onChange={() => handleSelectTemplate(template.id)}
                                            className="w-4 h-4 text-brand-600 rounded border-gray-300 mt-0.5"
                                        />
                                    )}
                                    <h3 className="text-lg font-medium text-foreground">
                                        {template.name}
                                    </h3>
                                </div>
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                    template.status === 'Active' 
                                        ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                }`}>
                                    {template.status}
                                </span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3">
                                {template.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                                    {template.category}
                                </span>
                                <span>Modified {template.lastModified}</span>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2">
                            <button className="text-sm text-brand-600 hover:underline">View</button>
                            {templatePermissions.canManage && (
                                <>
                                    <button className="text-sm text-brand-600 hover:underline">Edit</button>
                                    <button className="text-sm text-brand-600 hover:underline">Duplicate</button>
                                    <button className="text-sm text-error-600 hover:underline">Delete</button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Template Management Tools - Only for Manage Permission */}
            {templatePermissions.canManage && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-6 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                            </svg>
                        </div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">Import Templates</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Upload template files</p>
                        <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                            Import →
                        </button>
                    </div>
                    
                    <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                            <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                        </div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">Export All</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Download all templates</p>
                        <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                            Export →
                        </button>
                    </div>
                    
                    <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                            <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">Template Library</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Browse public templates</p>
                        <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                            Browse →
                        </button>
                    </div>
                    
                    <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                            <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">Template Settings</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Configure defaults</p>
                        <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                            Configure →
                        </button>
                    </div>
                </div>
            )}

            {/* View-only message */}
            {!templatePermissions.canManage && (
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h4 className="font-medium text-blue-900 dark:text-blue-100">View-Only Mode</h4>
                    </div>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                        You have read-only access to templates. Contact your administrator to request template management permissions.
                    </p>
                </div>
            )}
        </div>
    );
};

export default SubscriberTemplatesManagementPage;
