import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Eye, Edit3, Trash2, MoreVertical, Search, Filter } from "lucide-react";

import { 
    useGetBlogsQuery,
    useDeleteBlogMutation,
    useUpdateBlogStatusMutation,
    type Blog
} from "@/store/api/blogApi";
import { usePermissions } from "@/hooks/usePermissions";
import BlogCardSkeleton from "@/components/ui/BlogCardSkeleton";

const BlogPage = () => {
    const navigate = useNavigate();
    const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
    const [deleteBlogOpen, setDeleteBlogOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedAuthor, setSelectedAuthor] = useState("");
    const [selectedStatus, setSelectedStatus] = useState<boolean | undefined>(undefined);
    const [currentPage, setCurrentPage] = useState(1);
    const pageLimit = 50;

    // Permissions
    const { getResourcePermissions } = usePermissions();
    const blogPermissions = getResourcePermissions('admin-blog');

    // API hooks
    const { data: blogsResponse, isLoading, error, refetch } = useGetBlogsQuery({
        search: searchTerm || undefined,
        category: selectedCategory || undefined,
        authorName: selectedAuthor || undefined,
        isActive: selectedStatus,
        page: currentPage,
        limit: pageLimit,
        sortBy: 'createdAt',
        sortOrder: 'DESC'
    });
    const [deleteBlog, { isLoading: isDeleting }] = useDeleteBlogMutation();
    const [updateBlogStatus, { isLoading: isUpdatingStatus }] = useUpdateBlogStatusMutation();

    const blogs = blogsResponse?.data?.data || [];

    // Get unique categories and authors from blogs for filter dropdowns
    const categories = [...new Set(blogs.map(blog => blog.category))].filter(Boolean);
    const authors = [...new Set(blogs.map(blog => blog.authorName))].filter(Boolean);

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>, blog: Blog) => {
        setAnchorEl(event.currentTarget);
        setSelectedBlog(blog);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedBlog(null);
    };

    const handleView = () => {
        if (selectedBlog) {
            navigate(`/dashboard/blog/preview/${selectedBlog.id}`);
        }
        handleMenuClose();
    };

    const handleEdit = () => {
        if (selectedBlog) {
            navigate(`/dashboard/blog/create?edit=${selectedBlog.id}`);
        }
        handleMenuClose();
    };

    const handleDelete = () => {
        setDeleteBlogOpen(true);
        handleMenuClose();
    };

    const handleAddBlog = () => {
        navigate('/dashboard/blog/create');
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentPage(1);
        refetch();
    };

    const handleFilterChange = () => {
        setCurrentPage(1);
        refetch();
    };

    const toggleBlogStatus = async (blog: Blog) => {
        try {
            await updateBlogStatus({ id: blog.id, isActive: !blog.isActive }).unwrap();
            // The status will be updated via the API response and invalidated cache
        } catch (error) {
            console.error('Error updating blog status:', error);
        }
    };


    const confirmDelete = async () => {
        if (selectedBlog) {
            try {
                await deleteBlog(selectedBlog.id).unwrap();
                setDeleteBlogOpen(false);
                setSelectedBlog(null);
            } catch (error) {
                console.error('Error deleting blog:', error);
            }
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getBannerImage = (images: string[]) => images[0] || "";

     const stripHtml = (html: string) => {
        return html.replace(/<[^>]*>/g, '');
    };

    return (
        <>
            <div className="flex flex-wrap gap-3 items-center pb-4">
                <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">Blog Management</h2>
                <div className="ml-auto">
                    {blogPermissions.canCreate && (
                        <button
                            onClick={handleAddBlog}
                            className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Blog
                        </button>
                    )}
                </div>
            </div>

            {/* Search and Filters */}
            <div className="mb-6 space-y-4">
                <form onSubmit={handleSearch} className="flex gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search blogs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"/>
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
                    >
                        Search
                    </button>
                </form>

                <div className="flex -m-2 flex-wrap">
                    <div className="flex flex-col w-full sm:w-1/3 lg:w-1/4 xl:w-2/6 p-2">
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <select
                                value={selectedCategory}
                                onChange={(e) => {
                                    setSelectedCategory(e.target.value);
                                    handleFilterChange();
                                }}
                                className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 w-full"
                            >
                                <option value="">All Categories</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="flex flex-col w-full sm:w-2/3 lg:w-2/4 xl:w-3/6 p-2">
                        <select
                            value={selectedAuthor}
                            onChange={(e) => {
                                setSelectedAuthor(e.target.value);
                                handleFilterChange();
                            }}
                            className="px-3 py-2 pr-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 w-full"
                        >
                            <option value="">All Authors</option>
                            {authors.map(author => (
                                <option key={author} value={author}>{author}</option>
                            ))}
                        </select>                    
                    </div>
                    <div className="flex flex-col w-full sm:w-full lg:w-1/4 xl:w-1/6 p-2">
                        <select
                            value={selectedStatus === undefined ? "" : selectedStatus ? "active" : "inactive"}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSelectedStatus(value === "" ? undefined : value === "active");
                                handleFilterChange();
                            }}
                            className="px-3 py-2 pr-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 w-full"
                        >
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div className="mt-4">
                {/* Error Display */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
                        Error loading blogs. Please try again.
                    </div>
                )}

                {/* Blog Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from(new Array(6)).map((_, index) => (
                            <div key={index}>
                                <BlogCardSkeleton />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col sm:flex-row flex-wrap -m-4">
                        {blogs.map((blog) => (
                            <div className="flex flex-col w-full sm:w-1/2 md:w-full lg:w-1/2 xl:w-1/3 p-4 pb-8" key={blog.id}>
                                <div className="flex flex-col">
                                    <div className="bg-gradient-to-b from-[#7152E0] to-[#83B6D2] aspect-[3/2] w-full relative">
                                        {getBannerImage(blog.images) && (
                                            <img 
                                                src={getBannerImage(blog.images) || "/images/placeholder-blog.jpg"} 
                                                alt={blog.title} 
                                                className="absolute top-0 left-0 z-0 object-cover object-center w-full h-full" 
                                                onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.src = "/images/placeholder-blog.jpg";
                                                }}
                                            />
                                        )}
                                        {/* Controls in top right */}
                                        <div className="flex items-center gap-2 absolute top-2 right-2 z-10">
                                            <label className="inline-flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={blog.isActive}
                                                    onChange={() => toggleBlogStatus(blog)}
                                                    disabled={isUpdatingStatus}
                                                    className="sr-only"
                                                />
                                                <div className={`relative w-11 h-6 transition duration-200 ease-linear rounded-full ${
                                                    blog.isActive ? 'bg-green-500' : 'bg-gray-400'
                                                } ${isUpdatingStatus ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                                                    <div className={`absolute left-0 top-0 bg-white border-2 border-gray-300 rounded-full h-6 w-6 transition transform duration-100 ease-linear ${
                                                        blog.isActive ? 'translate-x-full border-green-500' : 'translate-x-0'
                                                    }`}></div>
                                                </div>
                                            </label>
                                            {(blogPermissions.canEdit || blogPermissions.canDelete) && (
                                                <button
                                                    onClick={(e) => handleMenuClick(e, blog)}
                                                    className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
                                                >
                                                    <MoreVertical className="w-4 h-4 text-white" />
                                                </button>
                                            )}
                                        </div>
                                        {/* Bottom overlay with info */}
                                        <div className="border-t-1 border-white/30 backdrop-blur-xl min-h-20 px-4 sm:px-6 py-4 flex flex-wrap items-start absolute bottom-0 left-0 w-full text-white text-[14px] leading-[18px] bg-black/30">
                                            <div className="inline-flex flex-col gap-1.5 w-full flex-1">
                                                <span className="font-semibold truncate">{blog.authorName}</span>                                                
                                            </div>
                                            <div className="w-[120px] font-semibold truncate text-right ml-auto">{blog.category}</div>
                                            <div className="flex w-full items-center gap-2">
                                                <span>{formatDate(blog.createdAt)}</span>
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                                    blog.isActive 
                                                        ? 'bg-green-100 text-green-800' 
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {blog.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </div>              
                                    </div>
                                    <h3 className="text-gray-900 dark:text-white text-[18px] leading-[28px] font-semibold mt-4">{blog.title}</h3>
                                    <p className="text-gray-600 dark:text-gray-300 text-[16px] leading-[24px] mt-1 line-clamp-2" >{stripHtml(blog.description)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Action Menu */}
                {Boolean(anchorEl) && (
                    <div className="fixed inset-0 z-50" onClick={handleMenuClose}>
                        <div 
                            className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg min-w-25 -mx-18"
                            style={{
                                top: (anchorEl?.getBoundingClientRect().bottom || 0) + 4,
                                left: (anchorEl?.getBoundingClientRect().left || 0)
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="">
                                <button
                                    onClick={handleView}
                                    className="flex items-center w-full px-3 py-2 text-[13px] leading-[16px] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors first:rounded-tl-lg first:rounded-tr-lg last:rounded-bl-lg last:rounded-br-lg cursor-pointer"
                                >
                                    <Eye className="w-4 h-4 mr-2 text-gray-500 dark:text-white" />
                                    <span className="font-medium">View</span>
                                </button>
                                {blogPermissions.canEdit && (
                                    <button
                                        onClick={handleEdit}
                                        className="flex items-center w-full px-3 py-2 text-[13px] leading-[16px] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors first:rounded-tl-lg first:rounded-tr-lg last:rounded-bl-lg last:rounded-br-lg cursor-pointer"
                                    >
                                        <Edit3 className="w-4 h-4 mr-2 text-gray-500 dark:text-white" />
                                        <span className="font-medium">Edit</span>
                                    </button>
                                )}
                                {blogPermissions.canDelete && (
                                    <button
                                        onClick={handleDelete}
                                        className="flex items-center w-full px-3 py-2 text-[13px] leading-[16px] text-red-600 dark:text-red-500 hover:!bg-red-500/10 transition-colors [&:first-child]:rounded-tl-lg first:rounded-tl-lg first:rounded-tr-lg last:rounded-bl-lg last:rounded-br-lg cursor-pointer"
                                    >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        <span className="font-medium">Delete</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}


                {/* Delete Confirmation Dialog */}
                {deleteBlogOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setDeleteBlogOpen(false)}>
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Delete Blog</h3>
                            </div>
                            <div className="p-6">
                                <p className="text-gray-600 dark:text-gray-300">
                                    Are you sure you want to delete &quot;{selectedBlog?.title}&quot;? This action cannot be undone.
                                </p>
                            </div>
                            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={() => setDeleteBlogOpen(false)}
                                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium min-h-[40px]"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    disabled={isDeleting}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold min-h-[40px] flex items-center"
                                >
                                    {isDeleting && (
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                    )}
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default BlogPage;