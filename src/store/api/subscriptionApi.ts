import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
import { getDashboardBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";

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

// COMMENTED: subscription/usage API temporarily disabled
// export type iUsageSummary = {
//     credits: {
//         max: number;
//         used: number;
//         remaining: number;
//     };
// };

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

export interface PlanDetailsResponse {
    key: string;
    name: string;
    minTermMonths: number;
    includedMemberSeats: number;
    defaultCreditLimit: number;
    defaultAgentLimit: number;
    defaultTemplateLimit: number;
    defaultCorrectionGraceDays: number | null;
    autoAdjustOnGraceEnd: boolean;
    autoAdjustPolicy: string;
    isSelfServe: boolean;
    isActive: boolean;
    sortOrder: number;
    stripeProductId: string;
    prices: Array<{
        cadence: "monthly" | "yearly";
        stripePriceId: string;
        currency: string;
    }>;
    features: Array<{
        key: string;
        name: string;
        permissions: Array<{
            key: string;
            name: string;
        }>;
    }>;
    eligibleAddonKeys: string[];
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

// ---------- Addon Purchase Types ----------
interface AddonPurchaseRequest {
    lines: {
        addonKey: string;
        quantity: number;
    }[];
    successUrl: string;
    cancelUrl: string;
}

interface AddonPurchaseResponse {
    draftId: string;
    stripeCheckoutSessionId: string;
    stripeCheckoutSessionUrl: string | null;
}

// ---------- Plan Change Types ----------
interface PlanChangeRequest {
    targetPlanKey: string;
    cadence: "monthly" | "yearly";
    addonLines: {
        addonKey: string;
        quantity: number;
    }[];
    templateIntents: {
        templateId: string;
        intent: "KEEP" | "ADD" | "DROP";
        allocation?: "PLAN" | "ADDON";
        allocateToBundleKey?: string;
    }[];
    successUrl: string;
    cancelUrl: string;
}

interface PlanChangeResponse {
    draftId: string;
    stripeCheckoutSessionId: string;
    stripeCheckoutSessionUrl: string | null;
}

// ---------- Subscription Cancel Types ----------
interface SubscriptionCancelResponse {
    success: boolean;
    message: string;
}

// ---------- Plan Restart Types ----------
interface PlanRestartRequest {
    planKey: string;
    cadence: "monthly" | "yearly";
    successUrl: string;
    cancelUrl: string;
}

interface PlanRestartResponse {
    draftId: string;
    stripeCheckoutSessionId: string;
    stripeCheckoutSessionUrl: string;
    scheduledOnly: boolean;
}

// ---------- Billing Transactions Types ----------
interface BillingTransaction {
    id: string;
    status: string;
    total: number;
    currency: string;
    periodStart: string;
    periodEnd: string;
    hostedInvoiceUrl: string;
    subscriptionId: string;
    created: string;
}

interface BillingTransactionsResponse {
    success: boolean;
    message: string;
    data: BillingTransaction[];
}

// ---------- Credit Logs Types ----------
interface CreditLog {
    at: string;
    reason: string;
    amount: number;
}

interface CreditLogsResponse {
    success: boolean;
    message: string;
    data: CreditLog[];
}

// ---------- Template Types ----------
interface Template {
    id: string;
    name: string;
    description: string;
    burnRate: string;
    createdAt: string;
    updatedAt: string;
}

interface TemplatesResponse {
    success: boolean;
    message: string;
    data: Template[];
}

interface SelectedTemplate {
    id: string;
    selectedAt: string;
}

interface SelectedTemplatesResponse {
    success: boolean;
    message: string;
    data: {
        subscriptionId: string;
        planKey: string;
        templates: SelectedTemplate[];
    };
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
        // COMMENTED: subscription/usage API temporarily disabled
        // getUsage: builder.query<iUsageSummary, void>({
        //     query: () => ({
        //         url: "/subscription/usage",
        //         method: "GET",
        //     }),
        //     transformResponse: (res: ApiResponse<iUsageSummary>) => {
        //         if (!res.success || !res.data) throw new Error(res.message || "Failed to fetch usage");
        //         return res.data;
        //     },
        //     providesTags: ["SubscriptionUsage"],
        // }),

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
                    successUrl: getDashboardBillingSuccessUrl(),
                    cancelUrl: getDashboardBillingCancelUrl()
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

        // ✅ Get plan details by key
        getPlanByKey: builder.query<PlanDetailsResponse, { planKey: string }>({
            query: ({ planKey }) => ({
                url: `/subscription/catalog/plans/${planKey}`,
                method: "GET",
            }),
            transformResponse: (response: ApiResponse<PlanDetailsResponse>) => {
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

        // ✅ Purchase addons
        purchaseAddons: builder.mutation<AddonPurchaseResponse, AddonPurchaseRequest>({
            query: (payload) => ({
                url: "/subscription/subscriber/addons/purchase",
                method: "POST",
                body: payload,
            }),
            transformResponse: (response: ApiResponse<AddonPurchaseResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            invalidatesTags: ["Subscription"],
        }),

        // ✅ Cancel subscription
        cancelSubscription: builder.mutation<SubscriptionCancelResponse, void>({
            query: () => ({
                url: "/subscription/subscriber/me/cancel",
                method: "POST",
            }),
            transformResponse: (response: ApiResponse<SubscriptionCancelResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            invalidatesTags: ["Subscription"],
        }),

        // ✅ Change subscription plan (upgrade/downgrade)
        changePlan: builder.mutation<PlanChangeResponse, PlanChangeRequest>({
            query: (payload) => ({
                url: "/subscription/subscriber/plan/change",
                method: "POST",
                body: payload,
            }),
            transformResponse: (response: ApiResponse<PlanChangeResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            invalidatesTags: ["Subscription"],
        }),

        // ✅ Restart cancelled subscription plan (buy again)
        restartPlan: builder.mutation<PlanRestartResponse, PlanRestartRequest>({
            query: (payload) => ({
                url: "/subscription/subscriber/plan/restart",
                method: "POST",
                body: payload,
            }),
            transformResponse: (response: ApiResponse<PlanRestartResponse>) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            invalidatesTags: ["Subscription"],
        }),

        // ✅ Get billing transactions/invoice history
        getBillingTransactions: builder.query<BillingTransaction[], void>({
            query: () => ({
                url: "/subscription/billing/transactions",
                method: "GET",
            }),
            transformResponse: (response: BillingTransactionsResponse) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            providesTags: ["Subscription"],
        }),

        // ✅ Get credit logs with optional limit
        getCreditLogs: builder.query<CreditLog[], { limit?: number }>({
            query: (params = {}) => ({
                url: "/subscription/credits/logs",
                method: "GET",
                params: {
                    limit: params.limit || 50,
                },
            }),
            transformResponse: (response: CreditLogsResponse) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            providesTags: ["Subscription"],
        }),

        // ✅ Get templates for subscription plan management
        getTemplatesForSubscription: builder.query<Template[], void>({
            query: () => ({
                url: "/template-engine/templates",
                method: "GET",
            }),
            transformResponse: (response: TemplatesResponse) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            providesTags: ["Template"],
        }),

        // ✅ Get currently selected templates for subscription
        getSelectedTemplates: builder.query<SelectedTemplatesResponse['data'], void>({
            query: () => ({
                url: "/subscription/subscriber/plan/selected-templates",
                method: "GET",
            }),
            transformResponse: (response: SelectedTemplatesResponse) => {
                if (!response.success) throw new Error(response.message);
                return response.data;
            },
            providesTags: ["Template", "Subscription"],
        }),
    }),
    overrideExisting: false,
});

export const { 
    useCheckoutPlanMutation, 
    useGetAdminAddonsQuery, 
    useCheckoutAddonMutation, 
    // useGetUsageQuery, // COMMENTED: subscription/usage API temporarily disabled
    useGetSubscriptionQuery, 
    useCheckoutResolveMutation,
    useGetCurrentSubscriptionQuery,
    useCheckoutBlankMutation,
    useGetAddonsCatalogQuery,
    useGetPlansCatalogQuery,
    useGetPlanByKeyQuery,
    useGetCreditsQuery,
    usePurchaseAddonsMutation,
    useCancelSubscriptionMutation,
    useChangePlanMutation,
    useRestartPlanMutation,
    useGetBillingTransactionsQuery,
    useGetCreditLogsQuery,
    useGetTemplatesForSubscriptionQuery,
    useGetSelectedTemplatesQuery
} = subscriptionApi;
