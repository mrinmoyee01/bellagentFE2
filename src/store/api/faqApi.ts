import { apiSlice } from "@/store/slices/apiSlice";

export interface FAQ {
    id: string;
    question: string;
    answer: string;
    category?: string;
    isActive: boolean;
    order: number;
    createdAt: string;
    updatedAt: string;
    createdBy?: string;
}

export interface FAQFormData {
    question: string;
    answer: string;
    category?: string;
    isActive: boolean;
    order: number;
}

export interface FAQListParams {
    search?: string;
    category?: string;
    isActive?: boolean;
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
            page: number;
            limit: number;
            totalPages: number;
        };
    };
}

export interface FAQResponse {
    success: boolean;
    message: string;
    data: FAQ;
}

// Mock data
const mockFAQs: FAQ[] = [
    {
        id: "1",
        question: "How do I create a new AI agent?",
        answer: "<p>To create a new AI agent, follow these steps:</p><ol><li>Navigate to the <strong>AI Agents</strong> section</li><li>Click on the <strong>Add Agent</strong> button</li><li>Fill in the required information including name, description, and configuration</li><li>Choose your preferred templates and settings</li><li>Click <strong>Save</strong> to create your agent</li></ol><p>Your new AI agent will be ready to use immediately.</p>",
        category: "AI Agents",
        isActive: true,
        order: 1,
        createdAt: "2025-08-08T10:00:00.000Z",
        updatedAt: "2025-08-08T10:00:00.000Z",
        createdBy: "admin"
    },
    {
        id: "2",
        question: "What are the different subscription plans available?",
        answer: "<p>We offer several subscription plans to meet your needs:</p><ul><li><strong>Starter Plan:</strong> Perfect for individuals and small teams<ul><li>Up to 5 AI agents</li><li>1,000 monthly credits</li><li>Basic support</li></ul></li><li><strong>Professional Plan:</strong> Ideal for growing businesses<ul><li>Up to 25 AI agents</li><li>10,000 monthly credits</li><li>Priority support</li><li>Advanced analytics</li></ul></li><li><strong>Enterprise Plan:</strong> For large organizations<ul><li>Unlimited AI agents</li><li>Custom credit allocation</li><li>Dedicated account manager</li><li>Custom integrations</li></ul></li></ul><p>You can upgrade or downgrade your plan at any time from the settings page.</p>",
        category: "Billing",
        isActive: true,
        order: 2,
        createdAt: "2025-08-07T14:30:00.000Z",
        updatedAt: "2025-08-07T14:30:00.000Z",
        createdBy: "admin"
    },
    {
        id: "3",
        question: "How do I manage user permissions and roles?",
        answer: "<p>Managing user permissions is straightforward:</p><h3>Creating Roles:</h3><ol><li>Go to the <strong>Roles</strong> section</li><li>Click <strong>Create New Role</strong></li><li>Define the role name and description</li><li>Select the appropriate permissions</li></ol><h3>Assigning Roles:</h3><ol><li>Navigate to the <strong>Users</strong> section</li><li>Select a user from the list</li><li>Click <strong>Edit User</strong></li><li>Choose the desired role from the dropdown</li><li>Save changes</li></ol><p><em>Note:</em> Only users with admin privileges can manage roles and permissions.</p>",
        category: "User Management",
        isActive: true,
        order: 3,
        createdAt: "2025-08-06T09:15:00.000Z",
        updatedAt: "2025-08-06T09:15:00.000Z",
        createdBy: "admin"
    },
    {
        id: "4",
        question: "How can I integrate external APIs with my AI agents?",
        answer: "<p>Integrating external APIs with your AI agents is a powerful feature that extends their capabilities:</p><h3>Setting up API Integration:</h3><ol><li>Open your AI agent configuration</li><li>Navigate to the <strong>Integrations</strong> tab</li><li>Click <strong>Add New Integration</strong></li><li>Select the API type (REST, GraphQL, etc.)</li><li>Enter your API endpoint and authentication details</li><li>Configure request and response mapping</li><li>Test the connection</li></ol><h3>Supported Authentication Methods:</h3><ul><li>API Key</li><li>OAuth 2.0</li><li>Bearer Token</li><li>Basic Authentication</li></ul><p>For detailed integration guides, check our <a href=\"/docs/integrations\">Integration Documentation</a>.</p>",
        category: "Integrations",
        isActive: true,
        order: 4,
        createdAt: "2025-08-05T16:45:00.000Z",
        updatedAt: "2025-08-05T16:45:00.000Z",
        createdBy: "admin"
    },
    {
        id: "5",
        question: "What should I do if my AI agent is not responding correctly?",
        answer: "<p>If your AI agent is not responding as expected, try these troubleshooting steps:</p><h3>Quick Fixes:</h3><ol><li><strong>Check Agent Status:</strong> Ensure your agent is active and running</li><li><strong>Review Configuration:</strong> Verify all settings are correct</li><li><strong>Check Credits:</strong> Make sure you have sufficient credits</li><li><strong>Test Inputs:</strong> Try different input formats</li></ol><h3>Advanced Troubleshooting:</h3><ul><li>Review agent logs for error messages</li><li>Check network connectivity</li><li>Verify API integrations are functioning</li><li>Restart the agent if necessary</li></ul><h3>Still Having Issues?</h3><p>If the problem persists:</p><ul><li>Contact our support team via the help center</li><li>Provide agent ID and error details</li><li>Include screenshots if possible</li></ul><p>Our support team typically responds within 24 hours.</p>",
        category: "Troubleshooting",
        isActive: true,
        order: 5,
        createdAt: "2025-08-04T11:20:00.000Z",
        updatedAt: "2025-08-04T11:20:00.000Z",
        createdBy: "admin"
    }
];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const faqApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Get all FAQs with filters
        getFAQs: builder.query<FAQListResponse, FAQListParams>({
            queryFn: async (params) => {
                await delay(500); // Simulate API delay
                
                let filteredFAQs = [...mockFAQs];
                
                // Apply filters
                if (params.search) {
                    const searchLower = params.search.toLowerCase();
                    filteredFAQs = filteredFAQs.filter(faq => 
                        faq.question.toLowerCase().includes(searchLower) ||
                        faq.answer.toLowerCase().includes(searchLower)
                    );
                }
                
                if (params.category) {
                    filteredFAQs = filteredFAQs.filter(faq => 
                        faq.category?.toLowerCase() === params.category?.toLowerCase()
                    );
                }
                
                if (params.isActive !== undefined) {
                    filteredFAQs = filteredFAQs.filter(faq => faq.isActive === params.isActive);
                }
                
                // Sort by order
                filteredFAQs.sort((a, b) => a.order - b.order);
                
                // Pagination
                const page = params.page || 1;
                const limit = params.limit || 10;
                const startIndex = (page - 1) * limit;
                const endIndex = startIndex + limit;
                const paginatedFAQs = filteredFAQs.slice(startIndex, endIndex);
                
                return {
                    data: {
                        success: true,
                        message: "FAQs fetched successfully",
                        data: {
                            data: paginatedFAQs,
                            pagination: {
                                total: filteredFAQs.length,
                                page,
                                limit,
                                totalPages: Math.ceil(filteredFAQs.length / limit)
                            }
                        }
                    }
                };
            },
            providesTags: ['FAQ'],
        }),

        // Get single FAQ by ID
        getFAQById: builder.query<FAQResponse, string>({
            queryFn: async (id) => {
                await delay(300);
                
                const faq = mockFAQs.find(f => f.id === id);
                
                if (!faq) {
                    return {
                        error: {
                            status: 404,
                            data: { success: false, message: "FAQ not found" }
                        }
                    };
                }
                
                return {
                    data: {
                        success: true,
                        message: "FAQ retrieved successfully",
                        data: faq
                    }
                };
            },
            providesTags: (_result, _error, id) => [{ type: 'FAQ', id }],
        }),

        // Create new FAQ
        createFAQ: builder.mutation<FAQResponse, FAQFormData>({
            queryFn: async (faqData) => {
                await delay(800);
                
                const newFAQ: FAQ = {
                    id: Date.now().toString(),
                    ...faqData,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    createdBy: "current-user"
                };
                
                // In real implementation, this would be sent to the server
                mockFAQs.unshift(newFAQ);
                
                return {
                    data: {
                        success: true,
                        message: "FAQ created successfully",
                        data: newFAQ
                    }
                };
            },
            invalidatesTags: ['FAQ'],
        }),

        // Update existing FAQ
        updateFAQ: builder.mutation<FAQResponse, { id: string; data: FAQFormData }>({
            queryFn: async ({ id, data }) => {
                await delay(800);
                
                const index = mockFAQs.findIndex(f => f.id === id);
                
                if (index === -1) {
                    return {
                        error: {
                            status: 404,
                            data: { success: false, message: "FAQ not found" }
                        }
                    };
                }
                
                const updatedFAQ: FAQ = {
                    ...mockFAQs[index],
                    ...data,
                    updatedAt: new Date().toISOString()
                };
                
                mockFAQs[index] = updatedFAQ;
                
                return {
                    data: {
                        success: true,
                        message: "FAQ updated successfully",
                        data: updatedFAQ
                    }
                };
            },
            invalidatesTags: (_result, _error, { id }) => [{ type: 'FAQ', id }, 'FAQ'],
        }),

        // Delete FAQ
        deleteFAQ: builder.mutation<{ success: boolean; message: string }, string>({
            queryFn: async (id) => {
                await delay(500);
                
                const index = mockFAQs.findIndex(f => f.id === id);
                
                if (index === -1) {
                    return {
                        error: {
                            status: 404,
                            data: { success: false, message: "FAQ not found" }
                        }
                    };
                }
                
                mockFAQs.splice(index, 1);
                
                return {
                    data: {
                        success: true,
                        message: "FAQ deleted successfully"
                    }
                };
            },
            invalidatesTags: (_result, _error, id) => [{ type: 'FAQ', id }, 'FAQ'],
        }),

        // Reorder FAQs
        reorderFAQs: builder.mutation<{ success: boolean; message: string }, { id: string; newOrder: number }[]>({
            queryFn: async (reorderData) => {
                await delay(500);
                
                // Update order for each FAQ
                reorderData.forEach(({ id, newOrder }) => {
                    const faq = mockFAQs.find(f => f.id === id);
                    if (faq) {
                        faq.order = newOrder;
                        faq.updatedAt = new Date().toISOString();
                    }
                });
                
                return {
                    data: {
                        success: true,
                        message: "FAQ order updated successfully"
                    }
                };
            },
            invalidatesTags: ['FAQ'],
        }),
    }),
});

export const {
    useGetFAQsQuery,
    useGetFAQByIdQuery,
    useCreateFAQMutation,
    useUpdateFAQMutation,
    useDeleteFAQMutation,
    useReorderFAQsMutation,
} = faqApi;