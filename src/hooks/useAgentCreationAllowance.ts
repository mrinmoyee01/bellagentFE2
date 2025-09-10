import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";
import { useGetMeQuery } from "@/store/api/authApi";

export const useAgentCreationAllowance = () => {
	// Call useGetMeQuery first to ensure fresh user data
	const { data: meData, isLoading: isMeLoading, isError: isMeError } = useGetMeQuery();

	// fetch current subscription only after useGetMeQuery succeeds
	const { data, isLoading, isError } = useGetCurrentSubscriptionQuery(undefined, {
		skip: isMeLoading || isMeError || !meData,
	});

	const limit = data?.subscription?.limits?.agentLimit ?? 0;
	const used = data?.subscription?.usage?.agentsUsed ?? 0;

	// if limit is null treat as unlimited; otherwise compare
	const canCreate = used < limit;

	return {
		loading: isMeLoading || isLoading,
		error: isMeError || isError,
		canCreate,
		used,
		limit,
		subscription: data?.subscription ?? null,
	};
};
