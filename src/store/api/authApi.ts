import { apiSlice } from "@/store/slices/apiSlice.ts";
import type {
    iLoginRequest, iLoginResponse
} from "@/types/authTypes.ts";
import { API_AUTH_PATHS } from "@/configs/endpoints.ts";

export const authApi = apiSlice.injectEndpoints?.({
    endpoints: (builder) => ({
        login: builder.mutation<iLoginResponse, iLoginRequest>({
            query: (data) => ({
                url: API_AUTH_PATHS.LOGIN.path,
                method: API_AUTH_PATHS.LOGIN.method,
                body: data,
            }),
            invalidatesTags: ["Auth"],
            transformErrorResponse: (response) => {
                if (response.status === 401) {
                    return { message: "Invalid credentials. Please try again." };
                } else {
                    return { message: "An error occurred. Please try again later." };
                }
            },
        }),
    }),
});

export const { useLoginMutation } = authApi;
