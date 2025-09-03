import { createApi } from "@reduxjs/toolkit/query/react";

import { createBaseQueryWithToast } from "./baseQueryWithToast";

import { envConfig } from "@/configs/env";

export const apiSlice = createApi({
    reducerPath: "api",
    // More conservative: only logout on auth-related 401 errors
    baseQuery: createBaseQueryWithToast({ baseUrl: envConfig.API_BASE_URL, logUserOutOn401: true }),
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
        "Subscription",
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
