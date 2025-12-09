import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";

export const useAgentCreationAllowance = () => {
	const subscription = useSelector((state: RootState) => state.auth.subscription);

	const rawLimit = subscription?.limits?.agentLimit; // number | null | undefined
	const used = subscription?.usage?.agentsUsed ?? 0;

	const canCreate = rawLimit == null ? true : used < rawLimit;

	return {
		canCreate,
		used,
		limit: rawLimit ?? 0,
		subscription: subscription ?? null,
	};
};
