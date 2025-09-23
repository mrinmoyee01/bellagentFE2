import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { pagePaths } from "@/configs/pagePaths";
import { useAgentCreationAllowance } from "@/hooks/useAgentCreationAllowance";

type AgentLimitLocationState = {
	reason?: "agent_limit";
	used?: number;
	limit?: number;
};

type AgentUsage = {
	used: number;
	limit: number;
};

type AsyncOrSync<T> = () => Promise<T> | T;

export const useAgentLimitModal = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const { loading, canCreate, used, limit } = useAgentCreationAllowance();
	const [open, setOpen] = useState(false);
	const [usage, setUsage] = useState<AgentUsage>({ used: 0, limit: 0 });

	const resolvedUsage = useMemo<AgentUsage>(() => {
		return {
			used: usage.used ?? used ?? 0,
			limit: usage.limit ?? limit ?? 0,
		};
	}, [usage, used, limit]);

	const showModal = useCallback(
		(overrides?: Partial<AgentUsage>) => {
			setUsage({
				used: overrides?.used ?? used ?? 0,
				limit: overrides?.limit ?? limit ?? 0,
			});
			setOpen(true);
		},
		[used, limit]
	);

	useEffect(() => {
		const state = location.state as AgentLimitLocationState | null;

		if (state?.reason === "agent_limit") {
			showModal({ used: state.used, limit: state.limit });
			navigate(
				{ pathname: location.pathname, search: location.search, hash: location.hash },
				{ replace: true, state: null }
			);
		}
	}, [location, navigate, showModal]);

	const closeModal = useCallback(() => setOpen(false), []);

	const goToUpgrade = useCallback(() => {
		setOpen(false);
		navigate(`${pagePaths.dashboard.root}/subscription-plans`);
	}, [navigate]);

	const ensureAgentAccess = useCallback(
		async <T>(action: AsyncOrSync<T>) => {
			if (loading) {
				return await action();
			}

			if (canCreate) {
				return await action();
			}

			showModal();
			return undefined;
		},
		[loading, canCreate, showModal]
	);

	return {
		open,
		usage: resolvedUsage,
		closeModal,
		goToUpgrade,
		ensureAgentAccess,
		showModal,
		allowanceLoading: loading,
		canCreate,
	};
};
