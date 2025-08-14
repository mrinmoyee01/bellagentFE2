import { apiSlice } from "@/store/slices/apiSlice";

export interface FAQ {
    id: string;
    question: string;
    answer: string;
    category: string;
    status: 'published' | 'draft';
    displayOrder: number;
    createdAt: string;
    updatedAt: string;
}

export interface FAQFormData {
    question: string;
    answer: string;
    category: string;
    status: 'published' | 'draft';
    displayOrder: number;
}

export interface FAQListParams {
    search?: string;
    category?: string;
    status?: 'published' | 'draft';
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
}

export interface FAQListResponse {
    success: boolean;
    message: string;
    data: {
        data: FAQ[];
        pagination: {
            total: number;
            page: string;
            limit: string;
            totalPages: number;
        };
    };
}

export interface FAQResponse {
    success: boolean;
    message: string;
    data: FAQ;
}


export const faqApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Get all FAQs with filters
        getFAQs: builder.query<FAQListResponse, FAQListParams>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                Object.entries(params).forEach(([key, value]) => {
                    if (value !== undefined && value !== null && value !== '') {
                        searchParams.append(key, value.toString());
                    }
                });
                return `/template-engine/faqs?${searchParams.toString()}`;
            },
            providesTags: ['FAQ'],
        }),

        // Get single FAQ by ID
        getFAQById: builder.query<FAQResponse, string>({
            query: (id) => `/template-engine/faqs/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'FAQ', id }],
        }),

        // Create new FAQ
        createFAQ: builder.mutation<FAQResponse, FAQFormData>({
            query: (faqData) => ({
                url: '/template-engine/faqs',
                method: 'POST',
                body: faqData,
            }),
            invalidatesTags: ['FAQ'],
        }),

        // Update existing FAQ
        updateFAQ: builder.mutation<FAQResponse, { id: string; data: FAQFormData }>({
            query: ({ id, data }) => ({
                url: `/template-engine/faqs/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'FAQ', id }, 'FAQ'],
        }),

        // Delete FAQ
        deleteFAQ: builder.mutation<{ success: boolean; message: string }, string>({
            query: (id) => ({
                url: `/template-engine/faqs/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, id) => [{ type: 'FAQ', id }, 'FAQ'],
        }),
    }),
});

export const {
    useGetFAQsQuery,
    useGetFAQByIdQuery,
    useCreateFAQMutation,
    useUpdateFAQMutation,
    useDeleteFAQMutation,
} = faqApi;