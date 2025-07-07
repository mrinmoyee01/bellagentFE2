import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithToast, aiQueryWithToast } from "./baseQueryWithToast";

export const apiSlice = createApi({
    reducerPath: "api",
    baseQuery: baseQueryWithToast,
    tagTypes: ["Auth", "JobCategory", "JobRole", 'AiTask', 'Industry', 'UserProfile', "User", 'AiAgent', 'ConnectorChannel', "Role", "Permission", 'Template', 'TemplateApp', 'AgentNode', 'IndustryQuestion', 'TemplateQuestion'],
    endpoints: () => ({}),
});


export const aiApiSlice = createApi({
    reducerPath: "ai-api",
    baseQuery: aiQueryWithToast,
    tagTypes: [],
    endpoints: () => ({}),
});