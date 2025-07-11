import { aiApiSlice } from "@/store/slices/apiSlice";

export interface ExtractCompaniesRequest {
    link?: string;
    ai_persona?: string;
}

export interface Company {
    company_name: string;
    link: string;
}

export interface LeadData {
    key: string;
    value: string;
    label: string;
}

export interface ExtractCompaniesResponse {
    status: "success";
    company_list: LeadData[][];
}

export interface CompaniesLeadRequest {
    message_content: string | Record<string, any>;
    ai_persona?: string;
}

export interface CompaniesLeadResponse {
    status: "success" | "error";
    enriched_companies: any[];
}

export const masterDataApi = aiApiSlice.injectEndpoints({
    endpoints: (builder) => ({

        getGoogleSheetData: builder.mutation<
            ExtractCompaniesResponse,
            ExtractCompaniesRequest
        >({
            query: ({ link, ai_persona }) => {

                const formData = new FormData();
                if (link) formData.append("link", link);
                if (ai_persona) formData.append("ai_persona", ai_persona);

                return {
                    url: "/extract-companies",
                    method: "POST",
                    body: formData,
                    // skipToast: true,
                }
            },
        }),

        analyzeCompaniesLead: builder.mutation<
            CompaniesLeadResponse,
            CompaniesLeadRequest
        >({
            query: (body) => ({
                url: "/multiple-companies-lead",
                method: "POST",
                body,
            }),
        }),

    }),
});

export const {

    useGetGoogleSheetDataMutation,
    useAnalyzeCompaniesLeadMutation,
} = masterDataApi;
