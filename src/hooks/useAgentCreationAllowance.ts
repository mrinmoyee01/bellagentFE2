import { useSelector } from "react-redux";

import type { RootState } from "@/store/store";

export const useAgentCreationAllowance = () => {
	const subscription = useSelector((state: RootState) => state.auth.subscription);

	// 🔥 NEW: detect data ready
	const isReady = subscription !== null;

	const rawLimit = subscription?.limits?.agentLimit; // number | null | undefined
	const used = subscription?.usage?.agentsUsed ?? 0;

	// ❗ important: only calculate when ready
	const canCreate = !isReady
		? true // initial state (ignore)
		: rawLimit == null
			? true
			: used < rawLimit;

	return {
		canCreate,
		used,
		limit: rawLimit ?? 0,
		subscription: subscription ?? null,
		isReady,
	};
};
