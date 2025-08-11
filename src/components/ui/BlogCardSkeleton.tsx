const BlogCardSkeleton = () => {
    return (
        <div className="h-[350px] bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
            {/* Image Skeleton */}
            <div className="h-[200px] bg-gray-200 dark:bg-gray-700 animate-pulse" />
            
            {/* Content Skeleton */}
            <div className="h-[150px] p-6">
                <div className="flex items-start justify-between mb-4">
                    {/* Category skeleton */}
                    <div className="w-20 h-6 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
                    {/* Action buttons skeleton */}
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-5 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                        <div className="w-7 h-7 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
                    </div>
                </div>
                
                {/* Title skeleton */}
                <div className="space-y-2 mb-4">
                    <div className="w-full h-7 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                    <div className="w-3/4 h-7 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                </div>
                
                {/* Description skeleton */}
                <div className="space-y-2 mb-4">
                    <div className="w-full h-5 bg-gray-100 dark:bg-gray-600 rounded animate-pulse" />
                    <div className="w-3/5 h-5 bg-gray-100 dark:bg-gray-600 rounded animate-pulse" />
                </div>
                
                {/* Footer skeleton */}
                <div className="flex items-center justify-between">
                    <div className="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                    <div className="w-20 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                </div>
            </div>
        </div>
    );
};

export default BlogCardSkeleton;