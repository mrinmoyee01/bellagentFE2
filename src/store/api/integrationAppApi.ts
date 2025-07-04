import { apiSlice } from "@/store/slices/apiSlice";
import { API_INTEGRATION_APP_PATHS } from "@/configs/endpoints";
import type { ApiResponse } from "@/types";
import type {
  iGenerateCustomerTokenRequest,
  iGenerateCustomerTokenResponse,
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
  }),
});

export const { useGenerateCustomerTokenMutation } = integrationAppApi;
