import { apiSlice } from "@/store/slices/apiSlice";
import type {
    iAiAgent,
    iCreateAiAgentStepOneRequest,
    iUpdatePersonaRequest,
    iUpdateFinalStepRequest,
    iUpdateAiAgentRequest,
} from "@/types/aiAgentTypes";
import type { ApiResponse } from "@/types";

export const aiAgentApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // 1. List all agents
        getAiAgents: builder.query<iAiAgent[], void>({
            query: () => ({
                url: "/api/ai-agent",
                method: "GET",
            }),
            transformResponse: (res: ApiResponse<iAiAgent[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["AiAgent"],
        }),

        // 2. Get single agent
        getAiAgent: builder.query<iAiAgent, string>({
            query: (id) => ({
                url: `/api/ai-agent/${id}`,
                method: "GET",
            }),
            transformResponse: (res: ApiResponse<iAiAgent>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "AiAgent" as const, id }],
        }),

        // 3. Step 1: Create (name + description)
        createAiAgentStepOne: builder.mutation<
            iAiAgent,
            iCreateAiAgentStepOneRequest
        >({
            query: (body) => ({
                url: "/api/ai-agent",
                method: "POST",
                body,
            }),
            transformResponse: (res: ApiResponse<iAiAgent>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["AiAgent"],
        }),

        // 4. Step 2: Update persona
        updateAiAgentPersona: builder.mutation<
            { id: string; personaDescription: string },
            { id: string; changes: iUpdatePersonaRequest }
        >({
            query: ({ id, changes }) => ({
                url: `/api/ai-agent/${id}/persona`,
                method: "PATCH",
                body: changes,
            }),
            transformResponse: (res: ApiResponse<{ id: string; personaDescription: string }>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "AiAgent" as const, id }],
        }),

        // 5. Step 2.1 is file-upload — handle that separately in your UI/formik/upload hook

        // 6. Step 3 & 4: (you may add template & integration mutations here)

        // 7. Step 5: Final step (connector + CRM + publish)
        updateAiAgentFinal: builder.mutation<
            { id: string; isPublish: boolean },
            { id: string; changes: iUpdateFinalStepRequest }
        >({
            query: ({ id, changes }) => ({
                url: `/api/ai-agent/${id}/final`,
                method: "PATCH",
                body: changes,
            }),
            transformResponse: (res: ApiResponse<{ id: string; isPublish: boolean }>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "AiAgent" as const, id }],
        }),

        // 8. Full update (if you need it)
        updateAiAgent: builder.mutation<
            iAiAgent,
            { id: string; changes: iUpdateAiAgentRequest }
        >({
            query: ({ id, changes }) => ({
                url: `/api/ai-agent/${id}`,
                method: "PATCH",
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iAiAgent>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [{ type: "AiAgent" as const, id }],
        }),

        // 9. Delete
        deleteAiAgent: builder.mutation<void, string>({
            query: (id) => ({
                url: `/api/ai-agent/${id}`,
                method: "DELETE",
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [{ type: "AiAgent" as const, id }],
        }),
    }),
});

export const {
    useGetAiAgentsQuery,
    useGetAiAgentQuery,
    useCreateAiAgentStepOneMutation,
    useUpdateAiAgentPersonaMutation,
    useUpdateAiAgentFinalMutation,
    useUpdateAiAgentMutation,
    useDeleteAiAgentMutation,
} = aiAgentApi;
