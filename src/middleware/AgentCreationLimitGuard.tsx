import { type ReactNode, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { pagePaths } from "@/configs/pagePaths";
import { useAgentCreationAllowance } from "@/hooks/useAgentCreationAllowance";

export const AgentCreationLimitGuard = ({ children }: { children: ReactNode }) => {
	const navigate = useNavigate();
	const { canCreate, used, limit } = useAgentCreationAllowance();

	useEffect(() => {
		if (!canCreate) {
			navigate(pagePaths.aiAgent.list, {
				replace: true,
				state: {
					reason: "agent_limit",
					used,
					limit,
				},
			});
		}
	}, [canCreate, used, limit, navigate]);

	if (!canCreate) return null;

	return <>{children}</>;
};
