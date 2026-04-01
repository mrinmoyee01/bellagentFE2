import { apiSlice } from "@/store/slices/apiSlice";
import type { ApiResponse } from "@/types";
import { getDashboardBillingSuccessUrl, getDashboardBillingCancelUrl } from "@/configs/env";

// Keep cadence aligned with backend subscription module
export type typeBillingCadence = "monthly" | "quarterly" | "annual";

interface CheckoutPlanRequest {
	planKey: string;
	successUrl: string;
	cancelUrl: string;
	cadence: typeBillingCadence;
}

// Cancel Upcoming Event
interface CancelUpcomingEventResponse {
	draftId: string;
}

interface CheckoutPlanResponse {
	url: string;
	sessionId: string;
}

interface CheckoutResolveRequest {
	intentId: string;
	successUrl: string;
	cancelUrl: string;
}

interface CheckoutResolveResponse {
	draftId: string;
	stripeCheckoutSessionId: string;
	stripeCheckoutSessionUrl: string;
}

interface CheckoutIntentRequest {
	planKey?: string;
	cadence?: typeBillingCadence;
	templateIntents?: {
		templateId: string;
		intent: "ADD";
		allocation: "PLAN";
	}[];
	preselectedTemplateIds?: string[];
	successUrl: string;
	cancelUrl: string;
}

interface CheckoutIntentResponse {
	intentId: string;
	expiresAt: string;
}

export interface ActiveAddon {
	id: string;
	name: string;
	quantity: number;
	purchasedAt: string;
	nextRenewalDate: string | null;
}

export interface CancelAddonsRequest {
	ids: string[];
}

export interface CancelAddonsResponse {
	canceled: Array<{ id: string; name: string }>;
	rejected: string[];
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

// ---------- New API Types ----------
export interface CurrentSubscriptionResponse {
	isFirstTimeSubscriber: boolean;
	profileId: string;
	userId: string;
	subscription: {
		id: string;
		planKey: string;
		planName: string;
		status: "active" | "canceled" | "past_due" | "trialing";
		templateSelectionActionRequired: boolean;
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
			templateLimit: number | null;
		};
		features: string[];
		permissions: string[];
		addons: any[];
		usage: {
			creditsUsed: number;
			agentsUsed: number;
			templatesUsed: number;
			seatsUsed: number;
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

export interface PlanPricing {
	cadence: typeBillingCadence;
	currency: string;
	pricingText: string;
	isDefault: boolean;
	discountPercent: number | null;
}

export interface PlanCatalogItem {
	key: string;
	name: string;
	subtitle: string | null;
	publicFeatures: string[] | null;
	trialFirstForFirstTime: boolean;
	minTermMonths: number;
	defaultCreditLimit: number | null;
	defaultAgentLimit: number | null;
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
	pricing: PlanPricing[];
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
		cadence: typeBillingCadence;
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

export type AgentContinuityPayload =
	| { mode: "keep"; keepAgentIds: string[]; targetAgentLimit?: number | null }
	| { mode: "new"; targetAgentLimit?: number | null };

// ---------- Plan Change Types ----------
export interface PlanChangeRequest {
	targetPlanKey: string;
	cadence: typeBillingCadence; // keep aligned with backend
	addonLines: Array<{ addonKey: string; quantity: number }>;
	templateIntents: Array<{
		templateId: string;
		intent: "KEEP" | "ADD" | "DROP";
		allocation?: "PLAN" | "ADDON";
		allocateToBundleKey?: string;
	}>;
	agentContinuity?: AgentContinuityPayload | null;
	successUrl?: string;
	cancelUrl?: string;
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
	cadence: typeBillingCadence;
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
	agentId: string;
	agentName: string;
	frameworkType: string;
	creditsUsed: number;
}

export interface CreditLogsMeta {
	month: string;
	limit: number;
	totalAgents: number;
	totalCreditsUsed: number;
}

interface CreditLogsResponse {
	success: boolean;
	message: string;
	data: CreditLog[];
	meta: CreditLogsMeta;
}

// ---------- Template Types ----------
interface Template {
	id: string;
	name: string;
	slug: string;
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
	cadence: typeBillingCadence;
	status: "active" | "canceled" | "past_due";
	renewsAt: string | null;
	addons: {
		key: string;
		name: string;
		quantity: number;
	}[];
}

// -------------for selection template----------

interface SelectTemplatesRequest {
	templateIds: string[];
}

interface SelectTemplatesResponse {
	success: boolean;
	message: string;
}

interface AccessibleTemplatesResponse {
	profileId: string;
	targetProfileId: string;
	accessibleTemplateIds: string[];
}

// ---------- Payment Method Types ----------
export interface DefaultCardResponse {
	brand: string; // e.g. visa, mastercard
	last4: string;
	exp_month: number;
	exp_year: number;
	// holderName: string | null;
}

// ---------- Update Card Session ----------
interface UpdateCardSessionRequest {
	successUrl: string;
	cancelUrl: string;
}

interface UpdateCardSessionResponse {
	url: string; // Stripe session URL
	sessionId: string;
}

interface ConfirmCardUpdateRequest {
	sessionId: string;
}

interface ConfirmCardUpdateResponse {
	success: boolean;
	message: string;
}

// --------------------For Renewal---------------

export interface SubscriptionDetailsRequest {
	accountId: string;
	subscriptionType: "all" | "addons";
}

export interface AddonDetails {
	id: string;
	addonname: string;
	quantity: number;
	totalQuantity: number;
}

// For Free Subscription

interface FreeSubscriptionRequest {
	intentId: string;
}

interface FreeSubscriptionResponse {
	success: boolean;
	message: string;
}

export interface SubscriptionDetailsResponse {
	account: {
		id: string;
		stripeSubscriptionId: string;
		plan: string;
		amount: number;
		cadence: string;
		billingCycleStart: string;
		billingCycleEnd: string;
		cancelAtPeriodEnd: boolean;
		canceledAt: string | null;
	};

	addOns: AddonDetails | AddonDetails[] | null;
}

export const subscriptionApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		// ✅ Get current subscription details for subscriber
		getCurrentSubscription: builder.query<CurrentSubscriptionResponse, void>({
			query: () => ({
				url: "/subscription/subscriber/me",
				method: "GET",
				skipErrToast: true,
			}),
			transformResponse: (response: ApiResponse<CurrentSubscriptionResponse>) => {
				if (!response.success) throw new Error(response.message);

				// Helper to normalize to max 2 decimals
				const normalize = (val: string | number | null | undefined): number => {
					if (val === null || val === undefined) return 0;
					const num = Number(val);
					return isNaN(num) ? 0 : parseFloat(num.toFixed(2));
				};

				if (response.data?.subscription) {
					if (response.data.subscription.limits) {
						// Cast to any to handle incoming string string
						const limits = response.data.subscription.limits as any;
						response.data.subscription.limits.creditsLimit = normalize(limits.creditsLimit);
						response.data.subscription.limits.creditsUsed = normalize(limits.creditsUsed);
					}
					if (response.data.subscription.usage) {
						const usage = response.data.subscription.usage as any;
						response.data.subscription.usage.creditsUsed = normalize(usage.creditsUsed);
					}
				}

				return response.data;
			},
			providesTags: ["Subscription"],
			// After fetching subscription, stash it in Redux auth.subscription (keep user/token)
			onQueryStarted: async (_arg, { dispatch, queryFulfilled, getState }) => {
				try {
					const { data } = await queryFulfilled;
					const state: any = getState();
					const currentUser = state?.auth?.user ?? null;
					const currentToken =
						state?.auth?.token ??
						(typeof window !== "undefined" ? localStorage.getItem("bellagent_token") : null);
					const { setUser } = await import("@/store/slices/authSlice");
					const payload: any = { user: currentUser, subscription: data?.subscription ?? null };
					if (currentToken) payload.token = currentToken;
					dispatch(setUser(payload));
				} catch {
					// noop
				}
			},
		}),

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
				skipSuccessToast: true,
			}),
			transformResponse: (response: ApiResponse<CheckoutAddonResponse>) => {
				if (!response.success) throw new Error(response.message);
				return response.data;
			},
		}),

		// ✅ Checkout resolve - creates checkout session based on intentId
		checkoutResolve: builder.mutation<CheckoutResolveResponse, CheckoutResolveRequest>({
			query: (payload) => ({
				url: "/subscription/checkout/resolve",
				method: "POST",
				body: payload,
				skipSuccessToast: true,
			}),
			transformResponse: (response: ApiResponse<CheckoutResolveResponse>) => {
				if (!response.success) throw new Error(response.message);
				return response.data;
			},
			invalidatesTags: ["Subscription"],
		}),

		// ✅ Call checkout resolve API with success/cancel URLs when subscription is null
		checkoutBlank: builder.mutation<CheckoutResolveResponse, void>({
			query: () => ({
				url: "/subscription/checkout/resolve",
				method: "POST",
				body: {
					successUrl: getDashboardBillingSuccessUrl(),
					cancelUrl: getDashboardBillingCancelUrl(),
				},
			}),
			transformResponse: (response: ApiResponse<CheckoutResolveResponse>) => {
				if (!response.success) throw new Error(response.message);
				return response.data;
			},
			invalidatesTags: ["Subscription"],
		}),

		// ✅ Create checkout intent with template intents for null subscription
		checkoutIntent: builder.mutation<CheckoutIntentResponse, CheckoutIntentRequest>({
			query: (payload) => ({
				url: "/subscription/checkout/intent",
				method: "POST",
				body: payload,
				skipSuccessToast: true,
			}),
			transformResponse: (response: ApiResponse<CheckoutIntentResponse>) => {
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
			// Use a dedicated tag to avoid unrelated invalidations
			providesTags: ["PlansCatalog"],
			// Keep cached for a day and avoid automatic refetches
			keepUnusedDataFor: 3600, // 1 hour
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
				skipSuccessToast: true,
			}),
			transformResponse: (response: ApiResponse<AddonPurchaseResponse>) => {
				if (!response.success) throw new Error(response.message);
				return response.data;
			},
			invalidatesTags: ["Subscription"],
		}),

		// ✅ Cancel subscription
		// cancelSubscription: builder.mutation<SubscriptionCancelResponse, void>({
		// 	query: () => ({
		// 		url: "/subscription/subscriber/me/cancel",
		// 		method: "POST",
		// 	}),
		// 	transformResponse: (response: ApiResponse<SubscriptionCancelResponse>) => {
		// 		if (!response.success) throw new Error(response.message);
		// 		return response.data;
		// 	},
		// 	invalidatesTags: ["Subscription"],
		// }),

		// ✅ Change subscription plan (upgrade/downgrade)
		changePlan: builder.mutation<PlanChangeResponse, PlanChangeRequest>({
			query: (body) => ({
				url: "/subscription/subscriber/plan/change",
				method: "POST",
				body,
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
				skipSuccessToast: true,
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
		// getCreditLogs: builder.query<CreditLog[], { limit?: number }>({
		// 	query: (params = {}) => ({
		// 		url: "/subscription/credits/logs",
		// 		method: "GET",
		// 		params: {
		// 			limit: params.limit || 50,
		// 		},
		// 	}),
		// 	transformResponse: (response: CreditLogsResponse) => {
		// 		if (!response.success) throw new Error(response.message);
		// 		return response.data;
		// 	},
		// 	providesTags: ["Subscription"],
		// }),

		getMonthlyCreditSummary: builder.query<
			{ data: CreditLog[]; meta: CreditLogsMeta },
			{ limit?: number; month: string }
		>({
			query: ({ limit = 50, month }) => ({
				url: "/subscription/credits/monthly-credit-summary",
				method: "GET",
				params: {
					limit,
					month,
				},
			}),
			transformResponse: (response: CreditLogsResponse) => {
				if (!response.success) throw new Error(response.message);
				return {
					data: response.data,
					meta: response.meta,
				};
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
		getSelectedTemplates: builder.query<SelectedTemplatesResponse["data"], void>({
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

		getSubscriberActiveAddons: builder.query<ActiveAddon[], void>({
			query: () => ({
				url: "/subscriber/addons",
				method: "GET",
				skipErrToast: true,
			}),
			transformResponse: (res: ApiResponse<ActiveAddon[]>) => {
				if (!res.success) throw new Error(res.message);
				return res.data ?? [];
			},
			providesTags: ["ActiveAddons", "Subscription"],
		}),

		cancelSubscriberAddons: builder.mutation<CancelAddonsResponse, CancelAddonsRequest>({
			query: (payload) => ({
				url: "/subscriber/addons/cancel",
				method: "POST",
				body: payload,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<CancelAddonsResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["ActiveAddons", "Subscription"],
		}),

		// 🔴 Cancel a scheduled upcoming event (plan switch / addons) at next renewal
		cancelUpcomingEvent: builder.mutation<CancelUpcomingEventResponse, string>({
			query: (draftId) => ({
				url: `/subscription/subscriber/plan/upcoming-event/${draftId}`,
				method: "DELETE",
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<CancelUpcomingEventResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			// Refresh current subscription so 'upcoming' is updated everywhere
			invalidatesTags: ["Subscription"],
		}),

		selectPlanTemplates: builder.mutation<SelectTemplatesResponse, SelectTemplatesRequest>({
			query: (body) => ({
				url: "/subscription/subscriber/plan/selected-templates",
				method: "PUT",
				body,
			}),
			transformResponse: (res: ApiResponse<SelectTemplatesResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["Subscription", "Template"],
		}),

		getAccessibleTemplates: builder.query<AccessibleTemplatesResponse, void>({
			query: () => ({
				url: "/subscription/subscriber/me/accessible-templates",
				method: "GET",
			}),
			transformResponse: (res: ApiResponse<AccessibleTemplatesResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			providesTags: ["Template", "Subscription"],
		}),

		// ✅ Get default payment card
		getDefaultPaymentCard: builder.query<DefaultCardResponse | null, void>({
			query: () => ({
				url: "/payment-method/default-card",
				method: "GET",
				skipErrToast: true, // optional: avoid global error toast if no card exists
			}),
			transformResponse: (response: ApiResponse<DefaultCardResponse | null>) => {
				if (!response.success) throw new Error(response.message);
				return response.data ?? null;
			},
			providesTags: ["Subscription"],
		}),

		// ✅ Create Stripe session for updating default card
		updateCardSession: builder.mutation<UpdateCardSessionResponse, UpdateCardSessionRequest>({
			query: (body) => ({
				url: "/payment-method/update-card-session",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<UpdateCardSessionResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		confirmCardUpdate: builder.mutation<ConfirmCardUpdateResponse, ConfirmCardUpdateRequest>({
			query: (body) => ({
				url: "/payment-method/confirm-card-update",
				method: "POST",
				body,
				// skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<ConfirmCardUpdateResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["Subscription"],
		}),

		// For Renewal

		getSubscriptionDetails: builder.query<SubscriptionDetailsResponse, SubscriptionDetailsRequest>({
			query: (body) => ({
				url: "/subscriber/get-subscription-details",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			providesTags: ["Subscription"],
			transformResponse: (res: ApiResponse<SubscriptionDetailsResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
		}),

		// Cancel subscription
		cancelSubscription: builder.mutation<SubscriptionCancelResponse, void>({
			query: () => ({
				url: "/subscriber/cancel-subscription",
				method: "POST",
				skipSuccessToast: true,
			}),
			transformResponse: (response: ApiResponse<SubscriptionCancelResponse>) => {
				if (!response.success) throw new Error(response.message);
				return response.data;
			},
			invalidatesTags: ["Subscription"],
		}),

		cancelAddons: builder.mutation<CancelAddonsResponse, { addOnIds: string[] }>({
			query: (body) => ({
				url: "/subscriber/cancel-addons",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (response: ApiResponse<CancelAddonsResponse>) => {
				if (!response.success) throw new Error(response.message);
				return response.data;
			},
			invalidatesTags: ["ActiveAddons", "Subscription"],
		}),

		// For Free subscription

		freeSubscription: builder.mutation<FreeSubscriptionResponse, FreeSubscriptionRequest>({
			query: (body) => ({
				url: "/subscriber/free-subscription",
				method: "POST",
				body,
				skipSuccessToast: true,
			}),
			transformResponse: (res: ApiResponse<FreeSubscriptionResponse>) => {
				if (!res.success) throw new Error(res.message);
				return res.data;
			},
			invalidatesTags: ["Subscription"],
		}),
	}),
	overrideExisting: false,
});

export const {
	useGetCurrentSubscriptionQuery,
	useCheckoutPlanMutation,
	useGetAdminAddonsQuery,
	useCheckoutAddonMutation,
	useCheckoutResolveMutation,
	useFreeSubscriptionMutation,

	useCheckoutBlankMutation,
	useCheckoutIntentMutation,
	useGetAddonsCatalogQuery,
	useGetPlansCatalogQuery,
	useGetPlanByKeyQuery,
	useGetCreditsQuery,
	usePurchaseAddonsMutation,

	useCancelSubscriptionMutation,
	useCancelAddonsMutation,

	useChangePlanMutation,
	useRestartPlanMutation,
	useGetBillingTransactionsQuery,
	// useGetCreditLogsQuery,
	useGetMonthlyCreditSummaryQuery,
	useGetTemplatesForSubscriptionQuery,
	useGetSelectedTemplatesQuery,
	useGetSubscriberActiveAddonsQuery,
	useCancelSubscriberAddonsMutation,
	useCancelUpcomingEventMutation,
	useSelectPlanTemplatesMutation,
	useGetAccessibleTemplatesQuery,
	useGetDefaultPaymentCardQuery,
	useUpdateCardSessionMutation,
	useConfirmCardUpdateMutation,

	useGetSubscriptionDetailsQuery,
} = subscriptionApi;
