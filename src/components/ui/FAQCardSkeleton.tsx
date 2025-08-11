const FAQCardSkeleton = () => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm mb-4">
            <div className="p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                        <div className="flex-1 space-y-2">
                            {/* Question skeleton */}
                            <div className="w-4/5 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                            
                            {/* Category chip skeleton */}
                            <div className="w-20 h-5 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
                        </div>
                    </div>
                    
                    {/* Action button skeleton */}
                    <div className="w-7 h-7 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
                </div>
            </div>
        </div>
    );
};

export default FAQCardSkeleton;