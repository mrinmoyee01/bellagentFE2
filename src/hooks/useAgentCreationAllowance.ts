import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";

export const useAgentCreationAllowance = () => {
	const subscription = useSelector((state: RootState) => state.auth.subscription);

	const limit = subscription?.limits?.agentLimit ?? 0;
	const used = subscription?.usage?.agentsUsed ?? 0;

	// if limit is null treat as unlimited; otherwise compare
	const canCreate = used < limit;

	return {
		canCreate,
		used,
		limit,
		subscription: subscription ?? null,
	};
};
