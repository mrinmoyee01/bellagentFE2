import { useState } from "react";
import { toast } from "react-toastify";
import type { IntegrationAppClient } from "@integration-app/sdk";
import type { Integration } from "@integration-app/sdk";
import type { iAgentNode, iCreateAgentNodeRequest, iUpdateAgentNodeRequest } from "@/types/agentNodeTypes";

interface UseSelectChatMethodProps {
	templateId: string;
	agentId: string;
	integrationApp: IntegrationAppClient;
	allIntegrationChannels: Integration[];
	allAgentNodes: iAgentNode[];
	createAgentNode: (data: iCreateAgentNodeRequest) => Promise<any>;
	updateAgentNode: (data: { id: string; changes: iUpdateAgentNodeRequest }) => Promise<any>;
	getAllNodes: () => Promise<any>;
	setNodeStatus: (key: string, status: boolean) => void;
	onSuccess?: () => void;
}

export const useSelectChatMethod = ({
	templateId,
	agentId,
	integrationApp,
	allIntegrationChannels,
	allAgentNodes,
	createAgentNode,
	updateAgentNode,
	getAllNodes,
	setNodeStatus,
	onSuccess,
}: UseSelectChatMethodProps) => {
	const [loading, setLoading] = useState(false);
	const [requestCustomApiOpen, setRequestCustomApiOpen] = useState(false);
	const [customApiSuccessOpen, setCustomApiSuccessOpen] = useState(false);
	const [selectedMethod, setSelectedMethod] = useState("");

	const checkAndSaveNode = async (
		method: string,
		configData: Record<string, any>,
		nodeCatalogKey: string = "select_channel"
	) => {
		const nodePayload: iCreateAgentNodeRequest = {
			templateId,
			agentId,
			nodeOrder: 0,
			isActive: true,
			nodeCatalogKey,
			config: {
				...configData,
				nodeData: {
					...configData.nodeData,
					completedModal: ["selectChatMethod"],
					completedNodeId: 0,
					selectedChannel: method,
				},
			},
		};

		const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === nodeCatalogKey);
		try {
			if (existing) {
				await updateAgentNode({ id: existing.id, changes: nodePayload });
			} else {
				await createAgentNode(nodePayload);
			}
			await getAllNodes();
			setNodeStatus("selectChatMethod", true);
			onSuccess?.();
			return true;
		} catch (error) {
			console.error("Failed to save agent node:", error);
			toast.error("Failed to save selection.");
			return false;
		}
	};

	const handleChatMethodSelection = async (method: string) => {
		setSelectedMethod(method);

		if (method === "embedded_chatbot") {
			setLoading(true);
			await checkAndSaveNode(method, {
				nodeData: { selectedChannel: method },
			});
			toast.success("Chat method saved successfully");
			setLoading(false);
		} else if (method === "email_conversation") {
			const gmailIntegration = allIntegrationChannels.find((i) => i.key === "gmail");
			if (!gmailIntegration) {
				toast.error("Gmail integration not found.");
				return;
			}

			try {
				await integrationApp.integration(gmailIntegration.id).open({
					onClose: async () => {
						try {
							const conns = await integrationApp.connections.find({
								integrationId: gmailIntegration.id,
							});
							const active = conns.items.find((c) => !c.disconnected);

							if (active) {
								setLoading(true);
								await checkAndSaveNode(method, {
									active,
									nodeData: { selectedChannel: method, active },
								});
								toast.success("Gmail integration connected");
								setLoading(false);
							}
						} catch (err) {
							console.error("Failed to fetch/save Gmail config:", err);
						}
					},
				});
			} catch (error) {
				console.error("Error opening integration:", error);
			}
		} else if (method === "custom_api") {
			setRequestCustomApiOpen(true);
		}
	};

	const handleCustomApiSubmit = async (data: any) => {
		setLoading(true);
		const success = await checkAndSaveNode("custom_api", {
			formData: data,
			nodeData: { selectedChannel: "custom_api", formData: data },
		});
		setLoading(false);

		if (success) {
			setRequestCustomApiOpen(false);
			setCustomApiSuccessOpen(true);
		}
	};

	return {
		loading,
		selectedMethod,
		requestCustomApiOpen,
		setRequestCustomApiOpen,
		customApiSuccessOpen,
		setCustomApiSuccessOpen,
		handleChatMethodSelection,
		handleCustomApiSubmit,
		setSelectedMethod,
	};
};
