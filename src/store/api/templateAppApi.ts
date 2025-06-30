// src/store/slices/templateAppApi.ts

import { apiSlice } from "@/store/slices/apiSlice";
import { API_CONNECTOR_CHANNELS } from "@/configs/endpoints";
import type { ApiResponse } from "@/types";
import type {
    iTemplateApp,
    iCreateTemplateAppRequest,
    iUpdateTemplateAppRequest,
} from "@/types/templateAppTypes";

export const templateAppApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getTemplateApps: builder.query<iTemplateApp[], void>({
            query: () => ({
                url: API_CONNECTOR_CHANNELS.GET_ALL.path,
                method: API_CONNECTOR_CHANNELS.GET_ALL.method,
            }),
            transformResponse: (res: ApiResponse<iTemplateApp[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: ["TemplateApp"],
        }),

        getTemplateApp: builder.query<iTemplateApp, string>({
            query: (id) => ({
                url: API_CONNECTOR_CHANNELS.GET_ONE(id).path,
                method: API_CONNECTOR_CHANNELS.GET_ONE(id).method,
            }),
            transformResponse: (res: ApiResponse<iTemplateApp>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, id) => [{ type: "TemplateApp" as const, id }],
        }),

        getTemplateAppsByTemplate: builder.query<iTemplateApp[], string>({
            query: (templateId) => ({
                url: API_CONNECTOR_CHANNELS.BY_TEMPLATE(templateId).path,
                method: API_CONNECTOR_CHANNELS.BY_TEMPLATE(templateId).method,
            }),
            transformResponse: (res: ApiResponse<iTemplateApp[]>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            providesTags: (_res, _err, templateId) => [
                { type: "TemplateApp" as const, id: `template-${templateId}` },
            ],
        }),

        createTemplateApp: builder.mutation<
            iTemplateApp,
            iCreateTemplateAppRequest
        >({
            query: (body) => ({
                url: API_CONNECTOR_CHANNELS.CREATE.path,
                method: API_CONNECTOR_CHANNELS.CREATE.method,
                body,
            }),
            transformResponse: (res: ApiResponse<iTemplateApp>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: ["TemplateApp"],
        }),

        updateTemplateApp: builder.mutation<
            iTemplateApp,
            { id: string; changes: iUpdateTemplateAppRequest }
        >({
            query: ({ id, changes }) => ({
                url: API_CONNECTOR_CHANNELS.UPDATE(id).path,
                method: API_CONNECTOR_CHANNELS.UPDATE(id).method,
                body: changes,
            }),
            transformResponse: (res: ApiResponse<iTemplateApp>) => {
                if (!res.success) throw new Error(res.message);
                return res.data;
            },
            invalidatesTags: (_res, _err, { id }) => [
                { type: "TemplateApp" as const, id },
            ],
        }),

        deleteTemplateApp: builder.mutation<void, string>({
            query: (id) => ({
                url: API_CONNECTOR_CHANNELS.DELETE(id).path,
                method: API_CONNECTOR_CHANNELS.DELETE(id).method,
            }),
            transformResponse: (res: ApiResponse<null>) => {
                if (!res.success) throw new Error(res.message);
            },
            invalidatesTags: (_res, _err, id) => [
                { type: "TemplateApp" as const, id },
            ],
        }),
    }),
});

export const {
    useGetTemplateAppsQuery,
    useGetTemplateAppQuery,
    useGetTemplateAppsByTemplateQuery,  // <-- newly added hook
    useCreateTemplateAppMutation,
    useUpdateTemplateAppMutation,
    useDeleteTemplateAppMutation,
} = templateAppApi;
