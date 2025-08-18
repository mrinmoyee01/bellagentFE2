import { createApi } from "@reduxjs/toolkit/query/react";

import { createBaseQueryWithToast } from "./baseQueryWithToast";

import { envConfig } from "@/configs/env";

export const apiSlice = createApi({
    reducerPath: "api",
    // Enhanced production-level middleware with comprehensive configuration
    baseQuery: createBaseQueryWithToast({ 
        baseUrl: envConfig.API_BASE_URL, 
        logUserOutOn401: true,
        maxRetries: 3,
        retryDelay: 1000,
        requestTimeout: 30000,
        enableMetrics: !envConfig.ENVIRONMENT || envConfig.ENVIRONMENT !== 'production',
        enableRequestLogging: envConfig.DEBUG,
        rateLimitConfig: {
            windowMs: 60000, // 1 minute
            maxRequests: 100,
        }
    }),
    tagTypes: ["Auth", "JobCategory", "JobRole", 'AiTask', 'Industry', 'UserProfile', "User", 'AiAgent', 'ConnectorChannel', "Role", "Permission", 'Template', 'TemplateApp', 'AgentNode', 'IndustryQuestion', 'TemplateQuestion', 'IndustryDefaults', 'FlowNodeRun', 'AiApisViaBackend' , 'Help', 'InboundMessages', 'Conversations', 'AuditLog', 'Blog', 'FAQ'],
    endpoints: () => ({}),
});


export const aiApiSlice = createApi({
    reducerPath: "aiApi",
    baseQuery: createBaseQueryWithToast({ 
        baseUrl: envConfig.AI_BASE_URL,
        logUserOutOn401: false, // AI API might have different auth requirements
        maxRetries: 2, // AI requests might be more expensive, fewer retries
        retryDelay: 2000,
        requestTimeout: 60000, // AI requests might take longer
        enableMetrics: !envConfig.ENVIRONMENT || envConfig.ENVIRONMENT !== 'production',
        enableRequestLogging: envConfig.DEBUG,
        rateLimitConfig: {
            windowMs: 60000,
            maxRequests: 50, // Lower rate limit for AI endpoints
        }
    }),
    tagTypes: [],
    endpoints: () => ({}),
});