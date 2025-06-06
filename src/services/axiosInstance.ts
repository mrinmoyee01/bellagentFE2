// src/services/axiosInstance.ts
import axios, { AxiosError, type AxiosResponse } from 'axios';
import { toast } from 'react-toastify';
import { envConfig } from "@/configs/env.ts";


const axiosInstance = axios.create({
    baseURL: envConfig.API_BASE_URL,
    timeout: 1000 * 60,
});

let isAlreadyLoggedOut = false; // <-- This flag prevents multiple logouts/toasts

// Lazy import store to avoid circular dependency
axiosInstance.interceptors.request.use((config) => {
    return config;
});

axiosInstance.interceptors.response.use(
    (response: AxiosResponse) => {
        if (response.data?.message) toast.success(response.data?.message);
        return response;
    },
    (error: AxiosError) => {

        if (error.response) {
            const status = error.response.status;
            const { message } = error.response.data as any;

            if (status === 401) {
                if (!isAlreadyLoggedOut) {
                    isAlreadyLoggedOut = true;
                    //Reset flag after some time, so future 401s can be handled after a delay
                    setTimeout(() => isAlreadyLoggedOut = false, 3000);
                    if (message) toast.error(message);
                    window.location.replace('/');
                }
            } else if (message) toast.error(message)

        } else if (error.request) {
            toast.error('No response from server. Please check your network.');
        } else {
            toast.error(error.message);
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
