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

// ---------- New API Types ----------
export interface CurrentSubscriptionResponse {
    profileId: string;
    userId: string;
    subscription: {
        id: string;
        planKey: string;
        planName: string;
        status: "active" | "canceled" | "past_due" | "trialing";
        window: {
            start: string;
            end: string;
            daysRemaining: number;
        };
        trial: {
            start: string | null;
            end: string | null;
            active: boolean;
        };
        grace: {
            start: string | null;
            until: string | null;
            end: string | null;
            active: boolean;
        };
        limits: {
            creditsLimit: number;
            creditsUsed: number;
            agentLimit: number;
            seatLimit: number | null;
            templateLimit: number;
        };
        features: string[];
        permissions: string[];
        addons: any[];
        usage: {
            creditsUsed: number;
            agentsUsed: number;
            templatesUsed: number;
        };
        upcoming: {
            cancelAtPeriodEnd: boolean;
            cancellationEffectiveAt: string | null;
            drafts: {
                id: string;
                action: string;
                targetPlanKey: string;
                effectiveAt: string | null;
            }[];
        };
    };
}

export interface AddonCatalogItem {
    id: string;
    key: string;
    name: string;
    type: string;
    stripePriceId: string;
    purchaseAvailability: string;
    selectionFlow: string;
    creditAmount: number | null;
    seatsAmount: number | null;
    templatesAmount: number | null;
    agentsAmount: number | null;
    amount: number | null;
    isActive: boolean;
    sortOrder: number;
}

export interface PlanCatalogItem {
    key: string;
    name: string;
    minTermMonths: number;
    defaultCreditLimit: number;
    defaultAgentLimit: number;
    defaultTemplateLimit: number | null;
    isDefault: boolean;
    defaultCorrectionGraceDays: number | null;
    autoAdjustOnGraceEnd: boolean;
    autoAdjustPolicy: string;
    stripeProductId: string | null;
    isSelfServe: boolean;
    includedMemberSeats: number | null;
    sortOrder: number;
    isActive: boolean;
}

export interface CreditsResponse {
    now: string;
    limit: number;
    used: number;
    remaining: number;
    resetAt: string;
    fromPlan: number;
    fromAddons: any[];
}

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

        // ✅ Get current subscription details for subscriber
        getCurrentSubscription: builder.query<CurrentSubscriptionResponse, void>({
            query: () => ({
                url: "/subscription/subscriber/me",
                method: "GET",
            }),
            transformResponse: (response: ApiResponse<CurrentSubscriptionResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            providesTags: ["Subscription"],
        }),

        // ✅ Call checkout resolve API with success/cancel URLs when subscription is null
        checkoutBlank: builder.mutation<CheckoutResolveResponse, void>({
            query: () => ({
                url: "/subscription/checkout/resolve",
                method: "POST",
                body: {
                    successUrl: "https://app-staging.bellagent.ai/dashboard/billing/success",
                    cancelUrl: "https://app-staging.bellagent.ai/dashboard/billing/cancel"
                },
            }),
            transformResponse: (response: ApiResponse<CheckoutResolveResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            invalidatesTags: ["Subscription"],
        }),

        // ✅ Get add-ons catalog with active only filter
        getAddonsCatalog: builder.query<AddonCatalogItem[], { activeOnly?: boolean }>({
            query: (params = {}) => ({
                url: "/subscription/catalog/addons",
                method: "GET",
                params: {
                    activeOnly: params.activeOnly ?? true,
                },
            }),
            transformResponse: (response: ApiResponse<AddonCatalogItem[]>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            providesTags: ["Subscription"],
        }),

        // ✅ Get plans catalog
        getPlansCatalog: builder.query<PlanCatalogItem[], void>({
            query: () => ({
                url: "/subscription/catalog/plans",
                method: "GET",
            }),
            transformResponse: (response: ApiResponse<PlanCatalogItem[]>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            providesTags: ["Subscription"],
        }),

        // ✅ Get credits information
        getCredits: builder.query<CreditsResponse, void>({
            query: () => ({
                url: "/subscription/credits",
                method: "GET",
            }),
            transformResponse: (response: ApiResponse<CreditsResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            providesTags: ["Subscription"],
        }),
    }),
    overrideExisting: false,
});

export const { 
    useCheckoutPlanMutation, 
    useGetAdminAddonsQuery, 
    useCheckoutAddonMutation, 
    useGetUsageQuery, 
    useGetSubscriptionQuery, 
    useCheckoutResolveMutation,
    useGetCurrentSubscriptionQuery,
    useCheckoutBlankMutation,
    useGetAddonsCatalogQuery,
    useGetPlansCatalogQuery,
    useGetCreditsQuery
} = subscriptionApi;
