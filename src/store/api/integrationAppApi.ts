import { apiSlice } from "@/store/slices/apiSlice";
import { API_INTEGRATION_APP_PATHS } from "@/configs/endpoints";
import type { ApiResponse } from "@/types";
import type {
  iGenerateCustomerTokenRequest,
  iGenerateCustomerTokenResponse,
  iCrmSyncCallbackResponse,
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
      iCrmSyncCallbackResponse,
      iCrmSyncCallbackRequest
    >({
      query: (body) => ({
        url: API_INTEGRATION_APP_PATHS.CRM_SYNC_CALLBACK.path,
        method: API_INTEGRATION_APP_PATHS.CRM_SYNC_CALLBACK.method,
        body,
        skipToast: true,
      }),
      transformResponse: (res: ApiResponse<iCrmSyncCallbackResponse>) => {
        if (!res.success) throw new Error(res.message);
        return res.data;
      },
    }),


  }),
});

export const {
  useGenerateCustomerTokenMutation,
  useCrmSyncCallbackMutation
} = integrationAppApi;
