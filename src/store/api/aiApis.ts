import { aiApiSlice } from "@/store/slices/apiSlice";

export interface ExtractCompaniesRequest {
    link?: string;
    ai_persona?: string;
}

export interface Company {
    company_name: string;
    link: string;
}

export interface ExtractCompaniesResponse {
    status: "success";
    company_list: Company[];
}

export const masterDataApi = aiApiSlice.injectEndpoints({
    endpoints: (builder) => ({

        getGoogleSheetData: builder.mutation<
            ExtractCompaniesResponse,
            ExtractCompaniesRequest
        >({
            query: ({ link, ai_persona }) => ({
                url: "/extract-companies",
                method: "POST",
                body: { link, ai_persona },
                // skipToast: true,
            }),
        }),

    }),
});

export const {

    useGetGoogleSheetDataMutation,
} = masterDataApi;
