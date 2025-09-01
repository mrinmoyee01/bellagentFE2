export const API_AUTH_PATHS = {
    LOGIN: { path: "/auth/login", method: "POST" },
    SIGNUP: { path: "/auth/signup", method: "POST" },

    FORGOT_PASSWORD: { path: "/auth/forgot-password", method: "POST" },
    RESET_PASSWORD: { path: "/auth/reset-password", method: "POST" },
    UPDATE_PASSWORD: { path: "/auth/reset-password", method: "POST" },

    ANS_STEP_QUESTIONS: { path: "/user/profile", method: "POST" },
    GET_ME: { path: "/auth/me", method: "GET" },
    UPDATE_ME: { path: "/auth/me", method: "PATCH" },
    GET_PROFILE_ME: { path: "/user/profile/me", method: "GET" },
} as const;

export const API_MASTER_DATA_PATHS = {
    JOB_CATEGORIES: {
        GET_ALL: { path: "/master-data/job-categories", method: "GET" },
        CREATE: { path: "/master-data/job-categories", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/master-data/job-categories/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/job-categories/${id}`, method: "PATCH" }),
                     DELETE: (id: string) => ({ path: `/master-data/job-categories/${id}`, method: "DELETE" }),
    },
    JOB_ROLES: {
        GET_ALL: { path: "/master-data/job-roles", method: "GET" },
        CREATE: { path: "/master-data/job-roles", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/master-data/job-roles/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/job-roles/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/master-data/job-roles/${id}`, method: "DELETE" }),
    },
    AI_TASKS: {
        GET_ALL: { path: "/master-data/ai-tasks", method: "GET" },
        CREATE: { path: "/master-data/ai-tasks", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/master-data/ai-tasks/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/ai-tasks/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/master-data/ai-tasks/${id}`, method: "DELETE" }),
    },

    INDUSTRIES: {
        GET_ALL: { path: "/master-data/industries", method: "GET" },
        CREATE: { path: "/master-data/industries", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/master-data/industries/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/industries/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/master-data/industries/${id}`, method: "DELETE" }),
    },

    CONNECTOR_CHANNELS: {
        GET_ALL: { path: "/template-engine/template-apps", method: "GET" },
        CREATE: { path: "/template-engine/template-apps", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/template-engine/template-apps/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/template-engine/template-apps/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/template-engine/template-apps/${id}`, method: "DELETE" }),
    },

    TEMPLATE_QUESTIONS: {
        CREATE: { path: "/template-engine/template-questions", method: "POST" },
        GET_ALL: { path: "/template-engine/template-questions", method: "GET" },
        GET_ONE: (id: string) => ({ path: `/template-engine/template-questions/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/template-engine/template-questions/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/template-engine/template-questions/${id}`, method: "DELETE" }),
    },

    INDUSTRY_QUESTIONS: {
        CREATE: { path: "/master-data/industry-questions", method: "POST" },
        GET_ALL: { path: "/master-data/industry-questions", method: "GET" },
        GET_ONE: (id: string) => ({ path: `/master-data/industry-questions/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/master-data/industry-questions/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/master-data/industry-questions/${id}`, method: "DELETE" }),
        BY_INDUSTRY: (industryId: string) => ({ path: `/master-data/industry-questions/by-industry/${industryId}`, method: "GET" }),
    },
} as const;

export const API_ROLE_DATA_PATHS = {
    ROLES: {
        GET_ALL: { path: "/roles", method: "GET" },
        CREATE: { path: "/roles", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/roles/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/roles/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/roles/${id}`, method: "DELETE" }),
    },

    PERMISSIONS: {
        GET_ALL: { path: "/roles/permissions/all", method: "GET" },
        CREATE: { path: "/roles/permissions", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/roles/permissions/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/roles/permissions/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/roles/permissions/${id}`, method: "DELETE" }),
    },
} as const;

export const API_USER_DATA_PATHS = {
    USERS: {
        GET_ALL: { path: "/users", method: "GET" },
        CREATE: { path: "/users", method: "POST" },
        GET_ONE: (id: string) => ({ path: `/users/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/users/${id}`, method: "PATCH" }),
        DELETE: (id: string) => ({ path: `/users/${id}`, method: "DELETE" }),
    },

    SUB_USERS: {
        // BACKEND: src/users/user.controller.ts -> @Controller('api/users') / 'sub-users'
        // list supports ?search=&isActive=&page=&limit=&sortBy=&sortOrder=
        GET_ALL: { path: "/users/sub-users", method: "GET" },
        CREATE: { path: "/users/sub-users", method: "POST" }, // body: { email, fullName, password, phone?, roleId }
        // NOTE: controller supports :id for update/delete; GET_ONE optional (keep for parity)
        GET_ONE: (id: string) => ({ path: `/users/sub-users/${id}`, method: "GET" }),
        UPDATE: (id: string) => ({ path: `/users/sub-users/${id}`, method: "PATCH" }), // body: { fullName?, email?, metadata?, roleId? }
        DELETE: (id: string) => ({ path: `/users/sub-users/${id}`, method: "DELETE" }),
    },
} as const;
export const API_AI_AGENT_PATHS = {
    CREATE_STEP_ONE: { path: "/template-engine/agents", method: "POST" },
    SET_PERSONA: { path: "/template-engine/agents/set-persona", method: "POST" },
    SET_TEMPLATE: { path: "/template-engine/agents/set-template", method: "POST" },
    // Step 2.1: (add a file‐upload separate endpoint here)
    // Step 3+4: (template/integration patches can go here)
    UPDATE_FINAL: (id: string) => ({ path: `/ai-agent/${id}/final`, method: "PATCH" }),
    PUBLISH: (id: string) => ({ path: `/template-engine/agents/${id}/publish`, method: "PATCH" }),

    // full CRUD
    GET_ALL: { path: "/template-engine/agents", method: "GET" },
    GET_ONE: (id: string) => ({ path: `/template-engine/agents/${id}`, method: "GET" }),
    UPDATE: (id: string) => ({ path: `/template-engine/agents/${id}`, method: "PATCH" }),
    DELETE: (id: string) => ({ path: `/template-engine/agents/${id}`, method: "DELETE" }),

    GET_LOG: (id: string) => ({ path: `/flow-runs/agent/${id}`, method: "GET" }),
} as const;

export const FILE_UPLOAD_PATH = {
    GET_UPLOAD_URL: { path: `/presigned-s3-url`, method: "POST" },
} as const;

export const API_TEMPLATE_PATHS = {
    CREATE: { path: "/template-engine/templates", method: "POST" },
    GET_ALL: { path: "/template-engine/templates", method: "GET" },
    GET_ONE: (id: string) => ({ path: `/template-engine/templates/${id}`, method: "GET" }),
    UPDATE: (id: string) => ({ path: `/template-engine/templates/${id}`, method: "PATCH" }),
    DELETE: (id: string) => ({ path: `/template-engine/templates/${id}`, method: "DELETE" }),
    AGENT_USAGE: { path: "/template-engine/templates/agent-usage", method: "GET" },
} as const;

export const API_CONNECTOR_CHANNELS = {
    GET_ALL: { path: "/template-engine/template-apps", method: "GET" },
    CREATE: { path: "/template-engine/template-apps", method: "POST" },
    GET_ONE: (id: string) => ({ path: `/template-engine/template-apps/${id}`, method: "GET" }),
    UPDATE: (id: string) => ({ path: `/template-engine/template-apps/${id}`, method: "PATCH" }),
    DELETE: (id: string) => ({ path: `/template-engine/template-apps/${id}`, method: "DELETE" }),

    BY_TEMPLATE: (templateId: string) => ({
        path: `/template-engine/template-apps/by-template/${templateId}`,
        method: "GET",
    }),
} as const;

export const API_INTEGRATION_APP_PATHS = {
    GENERATE_CUSTOMER_TOKEN: { path: "/integration-app/customer-token", method: "POST" },
    CRM_SYNC_CALLBACK: { path: "/integration-app/initiate-crm-sync ", method: "POST" },
} as const;

export const API_AGENT_NODE_PATHS = {
    CREATE: { path: "/template-engine/agent-nodes", method: "POST" },
    GET_ALL: { path: "/template-engine/agent-nodes", method: "GET" },
    GET_ONE: (id: string) => ({ path: `/template-engine/agent-nodes/${id}`, method: "GET" }),
    UPDATE: (id: string) => ({ path: `/template-engine/agent-nodes/${id}`, method: "PATCH" }),
    DELETE: (id: string) => ({ path: `/template-engine/agent-nodes/${id}`, method: "DELETE" }),

    GET_ENRICHED_COMPANIES: (agentNodeId: string) => ({ path: `/template-engine/agent-nodes/${agentNodeId}/enriched-companies`, method: "GET" }),
    GET_CRM_SYNC_NODES_BY_AGENT: (agentId: string) => ({ path: `/template-engine/agent-nodes/agent/${agentId}/crm-sync-nodes`, method: "GET" }),

    GET_NODES_BY_AGENT: (agentId: string) => ({ path: `/template-engine/agent-nodes/agent/${agentId}`, method: "GET" }),
    CHECK_NODE_RUN_STATUS: (runId: string) => ({ path: `/template-engine/flow-node-runs/${runId}`, method: "GET" }),
    GET_BY_FLOW_RUN: (flowRunId: string) => ({ path: `/template-engine/flow-node-runs/flow-run/${flowRunId}`, method: "GET" }),
} as const;

export const API_INDUSTRY_DEFAULTS_PATHS = {
    GET_ALL: { path: "/master-data/industry-defaults", method: "GET" },
    GET_ONE: (id: string) => ({ path: `/master-data/industry-defaults/${id}`, method: "GET" }),
    CREATE: { path: "/master-data/industry-defaults", method: "POST" },
    UPDATE: (id: string) => ({ path: `/master-data/industry-defaults/${id}`, method: "PATCH" }),
    DELETE: (id: string) => ({ path: `/master-data/industry-defaults/${id}`, method: "DELETE" }),
    BY_INDUSTRY: (industryId: string) => ({ path: `/master-data/industry-defaults/by-industry/${industryId}`, method: "GET" }),
} as const;

export const API_HELP_CENTER_PATHS = {
    GET_ALL: { path: "/ticket-management", method: "GET" },
    GET_ONE: (id: string) => ({ path: `/ticket-management/${id}`, method: "GET" }),
    CREATE: { path: "/ticket-management/create", method: "POST" },
    SEND_MESSAGE: { path: "/ticket-management/message", method: "POST" },
    UPDATE_STATUS: (id: string) => ({ path: `/ticket-management/${id}/status`, method: "PATCH" }),
    //   DELETE: (id: string) => ({
    //     path: `/help-center/${id}`,
    //     method: "DELETE",
    //   }),
} as const;

export const API_STATS_PATHS = {
    AGENT_PUBLISH_COUNT: { path: "/template-engine/agents/stats/publish-count", method: "GET" as const },
    FLOWRUN_WEEKLY_COMPARE: { path: "/flow-runs/stats/weekly-compare", method: "GET" as const },
    FLOW_RUN_TOTALS: { path: `/template-engine/agents/stats/flow-runs/totals`, method: "GET" as const },
};

export const API_AUDIT_LOG_PATHS = {
    GET_ALL: { path: "/audit-logs", method: "GET" },
} as const;
