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

interface CheckoutResolveRequest {
    intentId?: string;
}

interface CheckoutResolveResponse {
    draftId: string;
    stripeCheckoutSessionId: string;
    stripeCheckoutSessionUrl: string;
}

// ---------- Add-on types ----------
export interface iAddon {
    id?: string;
    key: string;
    name: string;
    type: "credits" | "seat" | "template" | "view_logs" | string;
    creditAmount: number | null;
    seatsAmount: number | null;
    amount?: number | null;
    stripePriceId?: string | null;
}

export interface CheckoutAddonRequest {
    addonKey: string;
    quantity: number;
    successUrl: string;
    cancelUrl: string;
}

export interface CheckoutAddonResponse {
    url: string;
}

export type iUsageSummary = {
    credits: {
        max: number;
        used: number;
        remaining: number;
    };
};

// ----------Subscription Types ----------
export interface iSubscription {
  id: string;
  planKey: string;
  planName: string;
  price: number;
  cadence: "monthly" | "yearly";
  status: "active" | "canceled" | "past_due";
  renewsAt: string | null;
  addons: {
    key: string;
    name: string;
    quantity: number;
  }[];
}

export const subscriptionApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        checkoutPlan: builder.mutation<CheckoutPlanResponse, CheckoutPlanRequest>({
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

        // List all admin catalog add-ons
        getAdminAddons: builder.query<iAddon[], void>({
            query: () => ({
                url: "/subscription/admin/catalog/addons",
                method: "GET",
            }),
            transformResponse: (response: iAddon[]) => {
                return response;
            },
            providesTags: ["Subscription"],
        }),

        // Checkout selected add-on
        checkoutAddon: builder.mutation<CheckoutAddonResponse, CheckoutAddonRequest>({
            query: (payload) => ({
                url: "/subscription/checkout/addon",
                method: "POST",
                body: payload,
                skipToast: true,
            }),
            transformResponse: (response: ApiResponse<CheckoutAddonResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
        }),

        // NEW: fetch usage to show in header & refresh after success
        getUsage: builder.query<iUsageSummary, void>({
            query: () => ({
                url: "/subscription/usage",
                method: "GET",
            }),
            transformResponse: (res: ApiResponse<iUsageSummary>) => {
                if (!res.success || !res.data) throw new Error(res.message || "Failed to fetch usage");
                return res.data;
            },
            providesTags: ["SubscriptionUsage"],
        }),

        // ✅ Get current subscription (with Auth required)
         getSubscription: builder.query<iSubscription, void>({
            query: () => ({
                url: "/subscription",
                method: "GET",
            }),
            transformResponse: (res: ApiResponse<iSubscription>) => {
                if (!res.success || !res.data) throw new Error(res.message || "Failed to fetch subscription");
                return res.data;
            },
            providesTags: ["Subscription"],
            }),

        // ✅ Checkout resolve - creates checkout session based on intentId
        checkoutResolve: builder.mutation<CheckoutResolveResponse, CheckoutResolveRequest>({
            query: (payload) => ({
                url: "/subscription/checkout/resolve",
                method: "POST",
                body: payload,
            }),
            transformResponse: (response: ApiResponse<CheckoutResolveResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            invalidatesTags: ["Subscription"],
        }),
    }),
    overrideExisting: false,
});

export const { useCheckoutPlanMutation, useGetAdminAddonsQuery, useCheckoutAddonMutation, useGetUsageQuery, useGetSubscriptionQuery, useCheckoutResolveMutation } = subscriptionApi;
