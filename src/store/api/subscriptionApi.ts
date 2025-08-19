import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";

interface CheckoutPlanRequest {
    planKey: string;
    successUrl: string;
    cancelUrl: string;
    cadence: "monthly" | "yearly";
}

interface CheckoutPlanResponse {
    url: string;
    sessionId: string;
}

export const subscriptionApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        checkoutPlan: builder.mutation<
            CheckoutPlanResponse,
            CheckoutPlanRequest
        >({
            query: (payload) => ({
                url: "/subscription/checkout/plan",
                method: "POST",
                body: payload,
            }),
            transformResponse: (response: ApiResponse<CheckoutPlanResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            invalidatesTags: ["Subscription"],
        }),
    }),
    overrideExisting: false,
});

export const { useCheckoutPlanMutation } = subscriptionApi;