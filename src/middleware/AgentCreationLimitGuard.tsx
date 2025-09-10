import { type ReactNode, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import PageLoader from "@/components/PageLoader";
import { pagePaths } from "@/configs/pagePaths";
import { useAgentCreationAllowance } from "@/hooks/useAgentCreationAllowance";

export const AgentCreationLimitGuard = ({ children }: { children: ReactNode }) => {
	const navigate = useNavigate();
	// const location = useLocation();
	const { loading, canCreate, used, limit } = useAgentCreationAllowance();

	useEffect(() => {
		if (!loading && !canCreate) {
			// show a friendly toast and kick back to the list
			toast.warning(`Agent limit reached (${used}/${limit}). Please upgrade your subscription plan.`);
			navigate(pagePaths.aiAgent.list, { replace: true, state: { reason: "agent_limit" } });
		}
	}, [loading, canCreate, used, limit, navigate]);

	if (loading) return <PageLoader />;
	if (!canCreate) return null; // navigate happened

	return <>{children}</>;
};
