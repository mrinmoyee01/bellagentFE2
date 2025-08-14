import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Eye, Edit3, Trash2, MoreVertical, Search, Filter } from "lucide-react";

import {
    useGetFAQsQuery,
    useDeleteFAQMutation,
    type FAQ
} from "@/store/api/faqApi";
import { usePermissions } from "@/hooks/usePermissions";

const FAQPage = () => {
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
    const [viewFAQOpen, setViewFAQOpen] = useState(false);
    const [deleteFAQOpen, setDeleteFAQOpen] = useState(false);
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedStatus, setSelectedStatus] = useState<'published' | 'draft' | ''>("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageLimit = 50;

    // Permissions
    const { getResourcePermissions } = usePermissions();
    const faqPermissions = getResourcePermissions('admin-faq');

    // API hooks
    const { data: faqsResponse, isLoading, error, refetch } = useGetFAQsQuery({
        search: searchTerm || undefined,
        category: selectedCategory || undefined,
        status: selectedStatus || undefined,
        page: currentPage,
        limit: pageLimit,
        sortBy: 'displayOrder',
        sortOrder: 'ASC'
    });
    const [deleteFAQ, { isLoading: isDeleting }] = useDeleteFAQMutation();

    const faqs = faqsResponse?.data?.data || [];

    // Get unique categories from FAQs for filter dropdown
    const categories = [...new Set(faqs.map(faq => faq.category))].filter(Boolean);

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
        setAnchorEl(null); // Only close the menu, keep selectedFAQ
    };

    const handleEdit = () => {
        if (selectedFAQ) {
            navigate(`/dashboard/faq/create?edit=${selectedFAQ.id}`);
        }
        setAnchorEl(null); // Only close the menu, keep selectedFAQ for navigation
    };

    const handleDelete = () => {
        setDeleteFAQOpen(true);
        setAnchorEl(null); // Only close the menu, keep selectedFAQ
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
                refetch();
            } catch (error) {
                console.error('Error deleting FAQ:', error);
            }
        }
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


    return (
        <>
            <div className="flex flex-wrap gap-3 items-center pb-4">
                <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">FAQ Management</h2>
                <div className="ml-auto">
                    {faqPermissions.canCreate && (
                        <button
                            onClick={handleAddFAQ}
                            className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add FAQ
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
                            placeholder="Search FAQs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
                    >
                        Search
                    </button>
                </form>

                <div className="flex gap-4">
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <select
                            value={selectedCategory}
                            onChange={(e) => {
                                setSelectedCategory(e.target.value);
                                handleFilterChange();
                            }}
                            className="pl-10 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                        >
                            <option value="">All Categories</option>
                            {categories.map(category => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </div>

                    <select
                        value={selectedStatus}
                        onChange={(e) => {
                            setSelectedStatus(e.target.value as 'published' | 'draft' | '');
                            handleFilterChange();
                        }}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                        <option value="">All Status</option>
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                    </select>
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
                        <div className="flex items-center justify-center py-12">
                            <div className="w-10 h-10 border-4 border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
                            <span className="ml-3 text-gray-600 dark:text-gray-300">Loading FAQs...</span>
                        </div>
                    ) : faqs.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Plus className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No FAQs found</h3>
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                                {searchTerm || selectedCategory || selectedStatus ?
                                    "No FAQs match your search criteria." :
                                    "Get started by creating your first FAQ."
                                }
                            </p>
                            {faqPermissions.canCreate && (
                                <button
                                    onClick={handleAddFAQ}
                                    className="inline-flex items-center gap-2 py-2 px-4 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    Create FAQ
                                </button>
                            )}
                        </div>
                    ) : (
                        faqs.map((faq, idx) => (
                            <div key={faq.id} className={`[&:not(:last-child)]:border-b border-gray-200 dark:border-gray-600 ${openIndex === idx ? 'py-5' : ' '}`}>
                                <div
                                    className={`flex items-start cursor-pointer ${openIndex === idx ? 'py-0' : 'py-5'}`}
                                    onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                                >
                                    <div className="flex-1 pr-2">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${faq.status === 'published'
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                                                }`}>
                                                {faq.status}
                                            </span>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                                {faq.category}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                Order: {faq.displayOrder}
                                            </span>
                                        </div>
                                        <h3 className="text-gray-900 dark:text-white text-[18px] leading-[24px] font-semibold">
                                            {faq.question}
                                        </h3>
                                    </div>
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
                                            <MoreVertical className="w-4 h-4 text-[var(--gray-500)]" />
                                        </button>
                                    )}
                                </div>
                                {openIndex === idx && (
                                    <div className="flex flex-col text-gray-600 dark:text-gray-200 text-[15px] leading-[24px] font-normal pt-2 pb-4"
                                        dangerouslySetInnerHTML={{ __html: faq.answer }}
                                    />
                                )}
                            </div>
                        )))}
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
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => {
                        setViewFAQOpen(false);
                        setSelectedFAQ(null);
                    }}>
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">FAQ Details</h3>
                            </div>
                            <div className="p-6">
                                {selectedFAQ && (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${selectedFAQ.status === 'published'
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                                                }`}>
                                                {selectedFAQ.status}
                                            </span>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                                {selectedFAQ.category}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                Order: {selectedFAQ.displayOrder}
                                            </span>
                                        </div>
                                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {selectedFAQ.question}
                                        </h4>
                                        <div className="text-gray-600 dark:text-gray-300 leading-relaxed prose prose-sm max-w-none"
                                            dangerouslySetInnerHTML={{ __html: selectedFAQ.answer }}
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-end p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={() => {
                                        setViewFAQOpen(false);
                                        setSelectedFAQ(null);
                                    }}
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
                                    onClick={() => {
                                        setDeleteFAQOpen(false);
                                        setSelectedFAQ(null);
                                    }}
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