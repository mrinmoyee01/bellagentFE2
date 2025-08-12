import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Upload, Eye } from "lucide-react";

import { 
    useCreateFAQMutation, 
    useUpdateFAQMutation,
    useGetFAQByIdQuery,
    type FAQFormData 
} from "@/store/api/faqApi";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { usePermissions } from "@/hooks/usePermissions";

const FAQCreatePage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');
    const isEditMode = Boolean(editId);
    
    const [createFAQ, { isLoading: isCreating, error: createError }] = useCreateFAQMutation();
    const [updateFAQ, { isLoading: isUpdating, error: updateError }] = useUpdateFAQMutation();
    const { data: faqData, isLoading: isLoadingFAQ, error: fetchError } = useGetFAQByIdQuery(editId!, { 
        skip: !editId 
    });
    
    const error = createError || updateError || fetchError;
    const isLoading = isCreating || isUpdating;
    
    // Permissions
    const { getResourcePermissions } = usePermissions();
    const faqPermissions = getResourcePermissions('admin-faq');

    const [formData, setFormData] = useState<FAQFormData>({
        question: "",
        answer: "",
        category: "",
        status: "published",
        displayOrder: 1
    });

    const [showPreview, setShowPreview] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    // Load FAQ data for editing
    useEffect(() => {
        if (isEditMode && faqData?.data) {
            const faq = faqData.data;
            setFormData({
                question: faq.question,
                answer: faq.answer,
                category: faq.category,
                status: faq.status,
                displayOrder: faq.displayOrder
            });
        }
    }, [faqData, isEditMode]);

    // Redirect if user doesn't have permission
    useEffect(() => {
        if (isEditMode && !faqPermissions.canEdit) {
            navigate('/dashboard/faq');
        } else if (!isEditMode && !faqPermissions.canCreate) {
            navigate('/dashboard/faq');
        }
    }, [faqPermissions.canCreate, faqPermissions.canEdit, navigate, isEditMode]);

    const validateForm = () => {
        const errors: Record<string, string> = {};

        if (!formData.question.trim()) {
            errors.question = "Question is required";
        }

        if (!formData.answer.trim() || formData.answer === '<br>' || formData.answer === '<p><br></p>') {
            errors.answer = "Answer is required";
        }

        if (!formData.category.trim()) {
            errors.category = "Category is required";
        }

        if (formData.displayOrder <= 0) {
            errors.displayOrder = "Display order must be greater than 0";
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            if (isEditMode && editId) {
                await updateFAQ({ id: editId, data: formData }).unwrap();
            } else {
                await createFAQ(formData).unwrap();
            }
            navigate('/dashboard/faq');
        } catch (error) {
            console.error(`Error ${isEditMode ? 'updating' : 'creating'} FAQ:`, error);
        }
    };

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
                        <div className="p-8">
                            <div className="flex items-center gap-2 mb-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    formData.status === 'published' 
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                                }`}>
                                    {formData.status}
                                </span>
                                {formData.category && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                        {formData.category}
                                    </span>
                                )}
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Order: {formData.displayOrder}
                                </span>
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                                {formData.question || "FAQ Question"}
                            </h1>
                            <div 
                                className="prose prose-gray dark:prose-invert max-w-none"
                                style={{ lineHeight: 1.7, fontSize: '16px' }}
                                dangerouslySetInnerHTML={{ 
                                    __html: formData.answer || "<p>Your FAQ answer will appear here...</p>" 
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
                        onClick={() => navigate('/dashboard/faq')}
                        className="inline-flex items-center justify-center p-1.5 cursor-pointer outline-none"
                    >
                        <ArrowLeft className="w-auto h-6 mr-0.5" />
                    </button>
                    {isEditMode ? 'Edit FAQ' : 'Create New FAQ'}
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
                        disabled={isLoading || isLoadingFAQ}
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
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
                        Error {isEditMode ? 'updating' : 'creating'} FAQ. Please try again.
                    </div>
                )}
                
                {isLoadingFAQ && (
                    <div className="flex items-center justify-center py-8">
                        <div className="w-10 h-10 border-4 border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-3 text-gray-600 dark:text-gray-300">
                            Loading FAQ data...
                        </span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Main Editor */}
                    <div className="lg:col-span-8">
                        <div className="space-y-6">
                            {/* Question */}
                            <div className="wh-box">
                                <div className="space-y-2">
                                    <label htmlFor="question" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        FAQ Question
                                    </label>
                                    <input
                                        id="question"
                                        type="text"
                                        placeholder="Enter your frequently asked question..."
                                        value={formData.question}
                                        onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                                        className={`w-full h-11 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.question ? 'border-red-500' : 'border-gray-300 dark:border-[#BABABA]'}`}
                                    />
                                    {validationErrors.question && (
                                        <p className="text-red-600 text-sm">{validationErrors.question}</p>
                                    )}
                                </div>
                            </div>

                            {/* Rich Text Editor */}
                            <div className="wh-box">
                                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                                    <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
                                        Answer
                                    </h3>
                                    {validationErrors.answer && (
                                        <p className="text-red-600 text-sm mt-1">
                                            {validationErrors.answer}
                                        </p>
                                    )}
                                </div>
                                <RichTextEditor
                                    value={formData.answer}
                                    onChange={(value) => setFormData({ ...formData, answer: value })}
                                    placeholder="Write your detailed answer here... Use the toolbar above to format your text."
                                    minHeight={400}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-4">
                        <div className="space-y-6">
                            {/* FAQ Details */}
                            <div className="wh-box">
                                <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
                                    {isEditMode ? 'Update FAQ Details' : 'FAQ Details'}
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Category
                                        </label>
                                        <input
                                            id="category"
                                            type="text"
                                            placeholder="Enter category (e.g., General, Technical, Billing...)"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className={`w-full h-11 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.category ? 'border-red-500' : 'border-gray-300 dark:border-[#BABABA]'}`}
                                        />
                                        {validationErrors.category && (
                                            <p className="text-red-600 text-sm mt-1">{validationErrors.category}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="displayOrder" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Display Order
                                        </label>
                                        <input
                                            id="displayOrder"
                                            type="number"
                                            min="1"
                                            value={formData.displayOrder}
                                            onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 1 })}
                                            className={`w-full h-11 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.displayOrder ? 'border-red-500' : 'border-gray-300 dark:border-[#BABABA]'}`}
                                        />
                                        {validationErrors.displayOrder && (
                                            <p className="text-red-600 text-sm mt-1">{validationErrors.displayOrder}</p>
                                        )}
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            Lower numbers appear first in the FAQ list
                                        </p>
                                    </div>
                                    
                                    {/* Status Toggle */}
                                    <div>
                                        <label className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</span>
                                            <div className="relative inline-block w-12 h-6">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.status === 'published'}
                                                    onChange={(e) => setFormData({ ...formData, status: e.target.checked ? 'published' : 'draft' })}
                                                    className="sr-only peer"
                                                />
                                                <div className={`w-12 h-6 bg-gray-300 dark:bg-gray-600 rounded-full peer transition-colors cursor-pointer ${formData.status === 'published' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${formData.status === 'published' ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                            </div>
                                            <span className={`text-sm ${formData.status === 'published' ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                                                {formData.status === 'published' ? 'Published' : 'Draft'}
                                            </span>
                                        </label>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            {formData.status === 'published' ? 'FAQ is visible to users' : 'FAQ is saved as draft and hidden from users'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default FAQCreatePage;