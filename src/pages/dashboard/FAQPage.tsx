'use client';

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MoreVertical, Plus, Eye, Edit3, Trash2 } from "lucide-react";

import { 
    useGetFAQsQuery,
    useDeleteFAQMutation,
    type FAQ
} from "@/store/api/faqApi";
import { usePermissions } from "@/hooks/usePermissions";
import FAQCardSkeleton from "@/components/ui/FAQCardSkeleton";

const FAQPage = () => {
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
    const [viewFAQOpen, setViewFAQOpen] = useState(false);
    const [deleteFAQOpen, setDeleteFAQOpen] = useState(false);
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    // Permissions
    const { getResourcePermissions } = usePermissions();
    const faqPermissions = getResourcePermissions('admin-faq');

    // API hooks
    const { data: faqsResponse, isLoading, error } = useGetFAQsQuery({ page: 1, limit: 50 });
    const [deleteFAQ, { isLoading: isDeleting }] = useDeleteFAQMutation();

    const faqs = faqsResponse?.data?.data || [];

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>, faq: FAQ) => {
        setAnchorEl(event.currentTarget);
        setSelectedFAQ(faq);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedFAQ(null);
    };

    const handleView = () => {
        setViewFAQOpen(true);
        handleMenuClose();
    };

    const handleEdit = () => {
        if (selectedFAQ) {
            navigate(`/dashboard/faq/create?edit=${selectedFAQ.id}`);
        }
        handleMenuClose();
    };

    const handleDelete = () => {
        setDeleteFAQOpen(true);
        handleMenuClose();
    };

    const handleAddFAQ = () => {
        navigate('/dashboard/faq/create');
    };


    const confirmDelete = async () => {
        if (selectedFAQ) {
            try {
                await deleteFAQ(selectedFAQ.id).unwrap();
                setDeleteFAQOpen(false);
                setSelectedFAQ(null);
            } catch (error) {
                console.error('Error deleting FAQ:', error);
            }
        }
    };


    return (
        <>
            <div className="flex flex-wrap gap-3 items-center pb-4">
                <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">FAQ Management</h2>
                <div className="ml-auto">
                    <button
                        onClick={handleAddFAQ}
                        className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add FAQ
                    </button>
                </div>
            </div>

            <div className="mt-4">
                {/* Error Display */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
                        Error loading FAQs. Please try again.
                    </div>
                )}

                <div className="w-[728px] max-w-full mx-auto">
                    {isLoading ? (
                        Array.from(new Array(5)).map((_, index) => (
                            <FAQCardSkeleton key={index} />
                        ))
                    ) : (
                        faqs.map((faq, idx) => (
                            <div key={faq.id} className={`[&:not(:last-child)]:border-b border-gray-200 dark:border-gray-600 ${openIndex === idx ? 'py-5' : ' '}`}>
                                <div 
                                    className={`flex items-center cursor-pointer ${openIndex === idx ? 'py-0' : 'py-5'}`}
                                    onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                                >
                                    <h3 className="text-gray-900 dark:text-white text-[18px] leading-[24px] font-semibold pr-2">{faq.question}</h3>
                                    <span className="inline-flex p-2 ml-auto">
                                        <img 
                                            src={
                                                openIndex === idx
                                                    ? "/images/icons/toggle-minus-icon.svg"
                                                    : "/images/icons/toggle-plus-icon.svg"
                                            }
                                            alt="" className="w-6 h-6" />
                                    </span>
                                    {(faqPermissions.canEdit || faqPermissions.canDelete) && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleMenuClick(e, faq);
                                            }}
                                            className="p-1.5 rounded-full hover:bg-[var(--gray-100)] dark:hover:bg-gray-700 transition-colors ml-2 outline-none cursor-pointer"
                                        >
                                            <MoreVertical className="w-4 h-4 text-[var(--gray-500)]"/>
                                        </button>
                                    )}
                                </div>
                                {openIndex === idx && (
                                    <div className="flex flex-col text-gray-600 dark:text-gray-200 text-[15px] leading-[24px] font-normal pt-2 pb-4"
                                    dangerouslySetInnerHTML={{ __html: faq.answer }}
                                    />
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Action Menu */}
                {Boolean(anchorEl) && (
                    <div className="fixed inset-0 z-50" onClick={handleMenuClose}>
                        <div 
                            className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg min-w-25 -mx-18"
                            style={{
                                top: anchorEl?.getBoundingClientRect().bottom,
                                left: anchorEl?.getBoundingClientRect().left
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
                                {faqPermissions.canEdit && (
                                    <button
                                        onClick={handleEdit}
                                        className="flex items-center w-full px-3 py-2 text-[13px] leading-[16px] text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors first:rounded-tl-lg first:rounded-tr-lg last:rounded-bl-lg last:rounded-br-lg cursor-pointer"
                                    >
                                        <Edit3 className="w-4 h-4 mr-2 text-gray-500 dark:text-white" />
                                        <span className="font-medium">Edit</span>
                                    </button>
                                )}
                                {faqPermissions.canDelete && (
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


                {/* View FAQ Dialog */}
                {viewFAQOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setViewFAQOpen(false)}>
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">FAQ Details</h3>
                            </div>
                            <div className="p-6">
                                {selectedFAQ && (
                                    <div className="space-y-4">
                                        {selectedFAQ.category && (
                                            <div>
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--brand-50)] text-[var(--brand-700)] border border-[var(--brand-200)]">
                                                    {selectedFAQ.category}
                                                </span>
                                            </div>
                                        )}
                                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {selectedFAQ.question}
                                        </h4>
                                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                            {selectedFAQ.answer}
                                        </p>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={() => setViewFAQOpen(false)}
                                    className="px-4 py-2 bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white rounded-lg font-semibold min-h-[40px]"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Dialog */}
                {deleteFAQOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setDeleteFAQOpen(false)}>
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Delete FAQ</h3>
                            </div>
                            <div className="p-6">
                                <p className="text-gray-600 dark:text-gray-300">
                                    Are you sure you want to delete this FAQ? This action cannot be undone.
                                </p>
                            </div>
                            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={() => setDeleteFAQOpen(false)}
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

export default FAQPage;