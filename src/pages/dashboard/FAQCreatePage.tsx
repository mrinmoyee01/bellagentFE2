import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";

import { 
    useCreateFAQMutation, 
    useUpdateFAQMutation,
    useGetFAQByIdQuery,
    type FAQFormData 
} from "@/store/api/faqApi";
import { usePermissions } from "@/hooks/usePermissions";
import RichTextEditor from "@/components/ui/RichTextEditor";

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
        isActive: true,
        order: 0
    });

    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    // Load FAQ data for editing
    useEffect(() => {
        if (isEditMode && faqData?.data) {
            const faq = faqData.data;
            setFormData({
                question: faq.question,
                answer: faq.answer,
                category: faq.category || "",
                isActive: faq.isActive,
                order: faq.order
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

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            const faqDataToSubmit = {
                ...formData
            };

            if (isEditMode && editId) {
                await updateFAQ({ id: editId, data: faqDataToSubmit }).unwrap();
            } else {
                await createFAQ(faqDataToSubmit).unwrap();
            }
            navigate('/dashboard/faq');
        } catch (error) {
            console.error(`Error ${isEditMode ? 'updating' : 'creating'} FAQ:`, error);
        }
    };

    const categories = [
        "General",
        "Account",
        "Billing", 
        "Technical",
        "Features",
        "Security",
        "Privacy",
        "Support",
        "Other"
    ];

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
                        onClick={handleSubmit}
                        disabled={isLoading || isLoadingFAQ}
                        className="inline-flex items-center px-4 py-2 bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white font-semibold rounded-lg transition-colors min-h-[40px] disabled:opacity-50"
                    >
                        {isLoading ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        ) : (
                            <></>
                        )}
                        {isLoading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update FAQ' : 'Create FAQ')}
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

                <div className="space-y-6">
                    {/* Question */}
                    <div className="wh-box">
                        <div className="space-y-2">
                            <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Question</h3>
                            <textarea
                                id="question"
                                rows={2}
                                placeholder="Enter the frequently asked question..."
                                value={formData.question}
                                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                                className={`w-full h-20 px-4 py-2 pr-10 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${validationErrors.question ? 'border-red-500' : 'border-gray-300 dark:border-[#BABABA]'}`}
                            />
                            {validationErrors.question && (
                                <p className="text-red-600 text-sm">{validationErrors.question}</p>
                            )}
                        </div>
                    </div>

                    {/* Answer */}
                    <div className="wh-box">
                        <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Answer</h3>
                        {validationErrors.answer && (
                            <p className="text-red-600 text-sm mt-1">
                                {validationErrors.answer}
                            </p>
                        )}
                        <RichTextEditor
                            value={formData.answer}
                            onChange={(value) => setFormData({ ...formData, answer: value })}
                            placeholder="Write the detailed answer to the question... Use the toolbar above to format your text."
                            minHeight={300}
                        />
                    </div>

                    {/* Category and Settings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Category */}
                        <div className="wh-box">
                            <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Category</h3>
                            <div>
                                <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Choose Category
                                </label>
                                <select
                                    id="category"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select a category</option>
                                    {categories.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Settings */}
                        <div className="wh-box">
                            <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Settings</h3>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="order" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Display Order
                                    </label>
                                    <input
                                        id="order"
                                        type="number"
                                        value={formData.order}
                                        onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                                        className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <p className="block text-gray-500 dark:text-gray-200 text-[12px] mt-1">Lower numbers appear first</p>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Active Status
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                                            formData.isActive 
                                                ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                                                : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                                        }`}
                                    >
                                        {formData.isActive ? "Active" : "Inactive"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tips */}
                    <div className="wh-box">
                        <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">FAQ Tips</h3>
                        <ul className="text-sm text-dark-600 dark:text-dark-500 space-y-1 ml-4">
                            <li>• Write clear and concise questions that users actually ask</li>
                            <li>• Provide comprehensive answers that solve the user&apos;s problem</li>
                            <li>• Use categories to organize related FAQs together</li>
                            <li>• Set display order to prioritize most important FAQs</li>
                            <li>• Keep answers updated with current information</li>
                            <li>• Use simple language that&apos;s easy to understand</li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
};

export default FAQCreatePage;