import { useGetCurrentSubscriptionQuery } from "@/store/api/subscriptionApi";

export const useAgentCreationAllowance = () => {
	// fetch current subscription; this hook is already used elsewhere
	const { data, isLoading, isError } = useGetCurrentSubscriptionQuery();

	const limit = data?.subscription?.limits?.agentLimit ?? 0;
	const used = data?.subscription?.usage?.agentsUsed ?? 0;

	// if limit is null treat as unlimited; otherwise compare
	const canCreate = used < limit;

	return {
		loading: isLoading,
		error: isError,
		canCreate,
		used,
		limit,
		subscription: data?.subscription ?? null,
	};
};
