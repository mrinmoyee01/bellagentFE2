import { apiSlice } from "@/store/slices/apiSlice";

export interface Blog {
    id: string;
    userId?: string;
    title: string;
    description: string;
    images: string[];
    authorName: string;
    category: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface BlogFormData {
    title: string;
    description: string;
    images: string[];
    authorName: string;
    category: string;
    isActive: boolean;
}

export interface BlogListParams {
    search?: string;
    category?: string;
    authorName?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
    isActive?: boolean;
}

export interface BlogListResponse {
    success: boolean;
    message: string;
    data: {
        data: Blog[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    };
}

export interface BlogResponse {
    success: boolean;
    message: string;
    data: Blog;
}

export const blogApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Get all blogs with filters
        getBlogs: builder.query<BlogListResponse, BlogListParams>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                Object.entries(params).forEach(([key, value]) => {
                    if (value !== undefined && value !== null && value !== '') {
                        searchParams.append(key, value.toString());
                    }
                });
                return `/template-engine/blogs?${searchParams.toString()}`;
            },
            providesTags: ['Blog'],
        }),

        // Get single blog by ID
        getBlogById: builder.query<BlogResponse, string>({
            query: (id) => `/template-engine/blogs/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Blog', id }],
        }),

        // Create new blog
        createBlog: builder.mutation<BlogResponse, BlogFormData>({
            query: (blogData) => ({
                url: '/template-engine/blogs',
                method: 'POST',
                body: blogData,
            }),
            invalidatesTags: ['Blog'],
        }),

        // Update existing blog
        updateBlog: builder.mutation<BlogResponse, { id: string; data: BlogFormData }>({
            query: ({ id, data }) => ({
                url: `/template-engine/blogs/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'Blog', id }, 'Blog'],
        }),

        // Delete blog
        deleteBlog: builder.mutation<{ success: boolean; message: string }, string>({
            query: (id) => ({
                url: `/template-engine/blogs/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, id) => [{ type: 'Blog', id }, 'Blog'],
        }),

        // Update blog status
        updateBlogStatus: builder.mutation<{ success: boolean; message: string; data: { id: string; isActive: boolean } }, { id: string; isActive: boolean }>({
            query: ({ id, isActive }) => ({
                url: `/template-engine/blogs/${id}/status`,
                method: 'PATCH',
                body: { isActive },
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: 'Blog', id }, 'Blog'],
        }),
    }),
});

export const {
    useGetBlogsQuery,
    useGetBlogByIdQuery,
    useCreateBlogMutation,
    useUpdateBlogMutation,
    useDeleteBlogMutation,
    useUpdateBlogStatusMutation,
} = blogApi;