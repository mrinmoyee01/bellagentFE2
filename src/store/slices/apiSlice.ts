// src/store/slices/apiSlice.ts
import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithToast } from "./baseQueryWithToast";

export const apiSlice = createApi({
    reducerPath: "api",
    baseQuery: baseQueryWithToast,
    tagTypes: ["Auth"],
    endpoints: () => ({}),
});
