import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";

import { subscriptionApi, useGetUsageQuery } from "@/store/api/subscriptionApi";
import { clearStoredIntentParams } from "@/utils/intentIdStorage";

export default function CheckoutSuccessPage() {
    const dispatch = useDispatch();
    const { data: usage, refetch, isFetching } = useGetUsageQuery();

    useEffect(() => {
        // Invalidate & refetch usage so header shows fresh numbers
        dispatch(subscriptionApi.util.invalidateTags(["SubscriptionUsage"]));
        refetch();
        
        // Clear intentId from localStorage and URL
        clearStoredIntentParams();
    }, [dispatch, refetch]);

    const used = usage?.credits?.used ?? 0;
    const limit = usage?.credits?.max ?? 0;

    return (
        <div className="max-w-3xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-2">Payment successful 🎉</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
                Your add-on purchase was completed. We’ve refreshed your credit usage.
            </p>

            <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div className="text-sm text-gray-500 dark:text-gray-400">Credits</div>
                <div className="text-lg font-semibold">
                    {isFetching ? "Updating…" : `${used.toLocaleString()} / ${limit.toLocaleString()}`}
                </div>
            </div>

            <div className="mt-8">
                <Link
                    to="/dashboard"
                    className="inline-flex items-center px-4 py-2 rounded-md bg-[#5FC859] text-white font-medium"
                >
                    Go to Dashboard
                </Link>
            </div>
        </div>
    );
}