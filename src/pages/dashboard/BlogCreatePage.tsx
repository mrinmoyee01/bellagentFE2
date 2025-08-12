import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Upload, Eye } from "lucide-react";

import { 
    useCreateBlogMutation, 
    useUpdateBlogMutation,
    useGetBlogByIdQuery,
    type BlogFormData 
} from "@/store/api/blogApi";
import RichTextEditor from "@/components/ui/RichTextEditor";
import ImageUploader from "@/components/ui/ImageUploader";
import { usePermissions } from "@/hooks/usePermissions";

const BlogCreatePage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');
    const isEditMode = Boolean(editId);
    
    const [createBlog, { isLoading: isCreating, error: createError }] = useCreateBlogMutation();
    const [updateBlog, { isLoading: isUpdating, error: updateError }] = useUpdateBlogMutation();
    const { data: blogData, isLoading: isLoadingBlog, error: fetchError } = useGetBlogByIdQuery(editId!, { 
        skip: !editId 
    });
    
    const error = createError || updateError || fetchError;
    const isLoading = isCreating || isUpdating;
    
    // Permissions
    const { getResourcePermissions } = usePermissions();
    const blogPermissions = getResourcePermissions('admin-blog');

    const [formData, setFormData] = useState<BlogFormData>({
        title: "",
        description: "",
        images: ["", ""],
        authorName: "",
        category: "",
        isActive: true
    });

    const [showPreview, setShowPreview] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    // Load blog data for editing
    useEffect(() => {
        if (isEditMode && blogData?.data) {
            const blog = blogData.data;
            setFormData({
                title: blog.title,
                description: blog.description,
                images: blog.images.concat(["", ""]).slice(0, 2),
                authorName: blog.authorName,
                category: blog.category,
                isActive: blog.isActive
            });
        }
    }, [blogData, isEditMode]);

    // Redirect if user doesn't have permission
    useEffect(() => {
        if (isEditMode && !blogPermissions.canEdit) {
            navigate('/dashboard/blog');
        } else if (!isEditMode && !blogPermissions.canCreate) {
            navigate('/dashboard/blog');
        }
    }, [blogPermissions.canCreate, blogPermissions.canEdit, navigate, isEditMode]);

    const validateForm = () => {
        const errors: Record<string, string> = {};

        if (!formData.title.trim()) {
            errors.title = "Title is required";
        }

        if (!formData.description.trim() || formData.description === '<br>' || formData.description === '<p><br></p>') {
            errors.description = "Description is required";
        }

        if (!formData.authorName.trim()) {
            errors.authorName = "Author name is required";
        }

        if (!formData.category.trim()) {
            errors.category = "Category is required";
        }

        if (!formData.images[0] || !formData.images[0].trim()) {
            errors.bannerImage = "Banner image is required";
        }

        if (!formData.images[1] || !formData.images[1].trim()) {
            errors.thumbnailImage = "Thumbnail image is required";
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            const blogDataToSubmit = {
                ...formData,
                images: formData.images // Both images are now required, no filtering needed
            };

            if (isEditMode && editId) {
                await updateBlog({ id: editId, data: blogDataToSubmit }).unwrap();
            } else {
                await createBlog(blogDataToSubmit).unwrap();
            }
            navigate('/dashboard/blog');
        } catch (error) {
            console.error(`Error ${isEditMode ? 'updating' : 'creating'} blog:`, error);
        }
    };

    // const handleSaveDraft = () => {
    //     // Implement draft saving logic here
    //     console.log('Saving draft...');
    // };

    const getBannerImage = () => formData.images[0] || "";


    if (showPreview) {
        return (
            <div className="min-h-screen bg-[var(--background)] dark:bg-[var(--background-dark)]">
                <div className="sticky top-0 bg-[var(--background)] dark:bg-[var(--background-dark)] border-b border-[var(--gray-200)] dark:border-gray-700 z-10 shadow-sm">
                    <div className="max-w-4xl mx-auto px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setShowPreview(false)}
                                    className="inline-flex items-center px-3 py-2 border border-gray-300 text-gray-600 hover:border-gray-400 hover:bg-gray-50 font-medium rounded-lg transition-colors"
                                >
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back to Edit
                                </button>
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {isEditMode ? 'Edit Preview' : 'Preview'}
                                </h2>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-4xl mx-auto px-6 py-8">
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                        {getBannerImage() && (
                            <img
                                src={getBannerImage()}
                                alt={formData.title}
                                className="w-full h-[300px] object-cover rounded-t-xl"
                                onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                }}
                            />
                        )}
                        <div className="p-8">
                            <div className="flex items-center gap-2 mb-4">
                                {formData.category && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--brand-200)]">
                                        {formData.category}
                                    </span>
                                )}
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                                {formData.title || "Blog Title"}
                            </h1>
                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                By {formData.authorName || "Author Name"}
                            </p>
                            <div 
                                className="prose prose-gray dark:prose-invert max-w-none"
                                style={{ lineHeight: 1.7, fontSize: '16px' }}
                                dangerouslySetInnerHTML={{ 
                                    __html: formData.description || "<p>Your blog content will appear here...</p>" 
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="flex flex-wrap gap-3 items-center pb-4">
                <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4 inline-flex items-center">
                    <button
                        onClick={() => navigate('/dashboard/blog')}
                        className="inline-flex items-center justify-center p-1.5 cursor-pointer outline-none"
                    >
                        <ArrowLeft className="w-auto h-6 mr-0.5" />
                    </button>
                    {isEditMode ? 'Edit Blog' : 'Create New Blog'}
                </h2>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => setShowPreview(true)}
                        className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 border-2 border-brand-600 text-brand-600 font-semibold rounded-[8px] hover:bg-[var(--brand-500)] hover:text-white transition cursor-pointer outline-none"
                    >
                        <Eye className="w-4 h-4 mr-2" />
                        Preview
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || isLoadingBlog}
                        className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                    >
                        {isLoading ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        ) : (
                            <Upload className="w-4 h-4 mr-2" />
                        )}
                        {isLoading ? (isEditMode ? 'Updating...' : 'Publishing...') : (isEditMode ? 'Update' : 'Publish')}
                    </button>
                </div>
            </div>


            <div className="mt-4">
                {/* Main Content */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
                        Error {isEditMode ? 'updating' : 'creating'} blog. Please try again.
                    </div>
                )}
                
                {isLoadingBlog && (
                    <div className="flex items-center justify-center py-8">
                        <div className="w-10 h-10 border-4 border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-3 text-gray-600 dark:text-gray-300">
                            Loading blog data...
                        </span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Main Editor */}
                    <div className="lg:col-span-8">
                        <div className="space-y-6">
                            {/* Title */}
                            <div className="wh-box">
                                <div className="space-y-2">
                                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Blog Title
                                    </label>
                                    <input
                                        id="title"
                                        type="text"
                                        placeholder="Enter an engaging title for your blog..."
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className={`w-full h-11 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.title ? 'border-red-500' : 'border-gray-300 dark:border-[#BABABA]'}`}
                                    />
                                    {validationErrors.title && (
                                        <p className="text-red-600 text-sm">{validationErrors.title}</p>
                                    )}
                                </div>
                            </div>

                            {/* Rich Text Editor */}
                            <div className="wh-box">
                                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                                    <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
                                        Content
                                    </h3>
                                    {validationErrors.description && (
                                        <p className="text-red-600 text-sm mt-1">
                                            {validationErrors.description}
                                        </p>
                                    )}
                                </div>
                                <RichTextEditor
                                    value={formData.description}
                                    onChange={(value) => setFormData({ ...formData, description: value })}
                                    placeholder="Write your blog content here... Use the toolbar above to format your text."
                                    minHeight={400}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-4">
                        <div className="space-y-6">
                            {/* Author & Category */}
                            <div className="wh-box">
                                <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
                                    {isEditMode ? 'Update Blog Details' : 'Blog Details'}
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="author" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Author Name
                                        </label>
                                        <input
                                            id="author"
                                            type="text"
                                            value={formData.authorName}
                                            onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                                            className={`w-full h-11 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.authorName ? 'border-red-500' : 'border-gray-300 dark:border-[#BABABA]'}`}
                                        />
                                        {validationErrors.authorName && (
                                            <p className="text-red-600 text-sm mt-1">{validationErrors.authorName}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Category
                                        </label>
                                        <input
                                            id="category"
                                            type="text"
                                            placeholder="Enter category (e.g., Frontend, Backend, DevOps...)"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className={`w-full h-11 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.category ? 'border-red-500' : 'border-gray-300 dark:border-[#BABABA]'}`}
                                        />
                                        {validationErrors.category && (
                                            <p className="text-red-600 text-sm mt-1">{validationErrors.category}</p>
                                        )}
                                    </div>
                                    
                                    {/* Status Toggle */}
                                    <div>
                                        <label className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</span>
                                            <div className="relative inline-block w-12 h-6">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.isActive}
                                                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className={`w-12 h-6 bg-gray-300 dark:bg-gray-600 rounded-full peer transition-colors cursor-pointer ${formData.isActive ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${formData.isActive ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                            </div>
                                            <span className={`text-sm ${formData.isActive ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                                                {formData.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </label>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            {formData.isActive ? 'Blog is visible to users' : 'Blog is hidden from users'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Images */}
                            <div className="wh-box">
                                <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
                                    Images
                                </h3>
                                <div className="space-y-4">
                                    <ImageUploader
                                        label="Banner Image *"
                                        value={formData.images[0]}
                                        onChange={(url) => setFormData({ 
                                            ...formData, 
                                            images: [url, formData.images[1]] 
                                        })}
                                        helperText="Main banner image displayed at the top of your blog post (required - recommended: 1200x600px)"
                                        maxSizeMB={10}
                                        acceptedFormats={['image/jpeg', 'image/jpg', 'image/png', 'image/webp']}
                                        autoResize={true}
                                        maxWidth={1200}
                                        maxHeight={600}
                                        quality={0.85}
                                        error={validationErrors.bannerImage}
                                    />

                                    <ImageUploader
                                        label="Thumbnail Image *"
                                        value={formData.images[1]}
                                        onChange={(url) => setFormData({ 
                                            ...formData, 
                                            images: [formData.images[0], url] 
                                        })}
                                        helperText="Image for the blog card thumbnail (required - recommended: 400x300px)"
                                        maxSizeMB={5}
                                        acceptedFormats={['image/jpeg', 'image/jpg', 'image/png', 'image/webp']}
                                        autoResize={true}
                                        maxWidth={400}
                                        maxHeight={300}
                                        quality={0.8}
                                        error={validationErrors.thumbnailImage}
                                    />
                                </div>
                            </div>

                            {/* Tips */}
                            {/* <div className="wh-box">
                                <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
                                    Writing Tips
                                </h3>
                                <ul className="text-sm text-dark-600 dark:text-dark-500 space-y-1 ml-4">
                                    <li>• Both banner and thumbnail images are required</li>
                                    <li>• Upload high-quality images (banner: 1200x600px, thumbnail: 400x300px)</li>
                                    <li>• Use headings to structure your content</li>
                                    <li>• Keep paragraphs short and scannable</li>
                                    <li>• Preview before publishing to check image layout</li>
                                    <li>• Images are automatically optimized for web</li>
                                </ul>
                            </div> */}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default BlogCreatePage;