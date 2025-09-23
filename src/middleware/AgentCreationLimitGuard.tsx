import { type ReactNode, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import PageLoader from "@/components/PageLoader";
import { pagePaths } from "@/configs/pagePaths";
import { useAgentCreationAllowance } from "@/hooks/useAgentCreationAllowance";

export const AgentCreationLimitGuard = ({ children }: { children: ReactNode }) => {
	const navigate = useNavigate();
	const { loading, canCreate, used, limit } = useAgentCreationAllowance();

	useEffect(() => {
		if (!loading && !canCreate) {
			navigate(pagePaths.aiAgent.list, {
				replace: true,
				state: {
					reason: "agent_limit",
					used,
					limit,
				},
			});
		}
	}, [loading, canCreate, used, limit, navigate]);

	if (loading) return <PageLoader />;
	if (!canCreate) return null;

	return <>{children}</>;
};
