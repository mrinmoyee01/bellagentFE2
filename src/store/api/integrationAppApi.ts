import { apiSlice } from "@/store/slices/apiSlice";
import { API_INTEGRATION_APP_PATHS } from "@/configs/endpoints";
import type { ApiResponse } from "@/types";
import type {
  iGenerateCustomerTokenRequest,
  iGenerateCustomerTokenResponse,
  // iCrmSyncCallbackResponse,
  iCrmSyncCallbackRequest,
} from "@/types/integrationAppTypes";

export const integrationAppApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    generateCustomerToken: builder.mutation<
      iGenerateCustomerTokenResponse,
      iGenerateCustomerTokenRequest
    >({
      query: (body) => ({
        url: API_INTEGRATION_APP_PATHS.GENERATE_CUSTOMER_TOKEN.path,
        method: API_INTEGRATION_APP_PATHS.GENERATE_CUSTOMER_TOKEN.method,
        body,
        skipToast: true
      }),
      transformResponse: (res: ApiResponse<{ token: string }>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
    }),


    crmSyncCallback: builder.mutation<
      any,
      iCrmSyncCallbackRequest
    >({
      query: (body) => ({
        url: API_INTEGRATION_APP_PATHS.CRM_SYNC_CALLBACK.path,
        method: API_INTEGRATION_APP_PATHS.CRM_SYNC_CALLBACK.method,
        body,
        skipToast: true,
        timeout:300000
      }),
      transformResponse: (res: ApiResponse<any>) => {
        return res;
      },
    }),


    initiateCrmSync: builder.mutation<{ jobId: string }, { crm_selection: string; customer_internal_id: string }>({
      query: body => ({
        url: API_INTEGRATION_APP_PATHS.CRM_SYNC_CALLBACK.path,
        method: API_INTEGRATION_APP_PATHS.CRM_SYNC_CALLBACK.method,
        body,
        skipToast: true,
      }),
      transformResponse: (res: ApiResponse<{ jobId: string }>) => {
        if (!res.success) throw new Error("failed to start CRM sync");
        return { jobId: res.data.jobId };
      }
    }),


     getCrmSyncResult: builder.query<
      { status: "pending" | "complete"; data?: any[] },
      string
    >({
      query: jobId => ({
        url: `/integration-app/crm-sync-result/${jobId}`,
        method: "GET",
        skipToast: true
      }),
      transformResponse: (res: ApiResponse<any>) => {
        if (!res.success) throw new Error("failed to fetch CRM sync status");
        return { status: res.data.status as any, data: res.data.result };
      }
    }),


  }),
});

export const {
  useGenerateCustomerTokenMutation,
  useCrmSyncCallbackMutation,

  useInitiateCrmSyncMutation,
  useGetCrmSyncResultQuery
} = integrationAppApi;
