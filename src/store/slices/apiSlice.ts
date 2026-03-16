import { createApi } from "@reduxjs/toolkit/query/react";

import { createBaseQueryWithToast } from "./baseQueryWithToast";

import { envConfig } from "@/configs/env";

export const apiSlice = createApi({
	reducerPath: "api",
	// Global 401 logout is enabled by default
	baseQuery: createBaseQueryWithToast({ baseUrl: envConfig.API_BASE_URL }),
	tagTypes: [
		"Auth",
		"JobCategory",
		"JobRole",
		"AiTask",
		"Industry",
		"UserProfile",
		"User",
		"AiAgent",
		"ConnectorChannel",
		"Role",
		"Permission",
		"Template",
		"TemplateApp",
		"AgentNode",
		"IndustryQuestion",
		"TemplateQuestion",
		"IndustryDefaults",
		"FlowNodeRun",
		"AiApisViaBackend",
		"Help",
		"InboundMessages",
		"Conversations",
		"AuditLog",
		"Blog",
		"FAQ",
		"Coupon",
		"Notifications",
		"Subscription",
		"PlansCatalog",
		"ActiveAddons",
		// "SubscriptionUsage", // COMMENTED: subscription/usage API temporarily disabled
	],
	endpoints: () => ({}),
});

export const aiApiSlice = createApi({
	reducerPath: "aiApi",
	baseQuery: createBaseQueryWithToast({ baseUrl: envConfig.AI_BASE_URL }),
	tagTypes: [],
	endpoints: () => ({}),
});
