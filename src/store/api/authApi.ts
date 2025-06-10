import { apiSlice } from "@/store/slices/apiSlice.ts";
import type { LoginRequest, /*LoginResponse */ } from "@/types/authTypes.ts";
import { API_AUTH_PATHS } from "@/configs/endpoints.ts";

export const authApi = apiSlice.injectEndpoints?.({
    endpoints: (builder) => ({
        login: builder.mutation<any, LoginRequest>({
            query: (data) => ({
                url: API_AUTH_PATHS.LOGIN.path,
                method: API_AUTH_PATHS.LOGIN.method,
                body: data,
            }),
            invalidatesTags: ["Auth"],
            transformResponse: (response: any) => {
                console.log("response success:", response);
                // toast.success(response?.message);
                if (!response?.success) {
                    throw new Error(response?.message);
                }
                return response?.data || {}
            },
            transformErrorResponse: (response: any) => {
                console.log("response err:", response.data);
                if (!response?.data?.success) {
                    //toast.error(response.data.message);
                    throw new Error(response?.data?.message);
                }
            },
        }),
    }),
});

export const { useLoginMutation } = authApi;
