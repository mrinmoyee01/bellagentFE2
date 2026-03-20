import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { matchPath, useLocation, useNavigate, useParams } from "react-router-dom";
import { applyNodeChanges, ReactFlowProvider } from "@xyflow/react";
import type { Node } from "@xyflow/react";
import { Avatar } from "@mui/material";

import ApiTesterModal from "./components/ApiTesterModal";

import "@xyflow/react/dist/style.css";
import "intro.js/introjs.css";
// import introJs from "intro.js";
import { toast } from "react-toastify";

import DataProcessingLoaderModal from "./components/DataProcessingLoaderModal";
import CreateKnowledgeBase from "./components/CreateKnowledgeBase";
import InstructAgentModal, { type Threshold } from "./components/InstructAgentModal";
import SlackOrEmailSetup, { type SlackOrEmailPayload } from "./components/SlackOrEmailSetup";
import CustomizeChatModal from "@/components/CustomizeChatModal";

import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import { DagEngineCore } from "@/pages/dashboard/Subscriber/AiAgents/components/DagEngineCore.tsx";
import { NODE_STATUS } from "@/helpers/constants";
import {
	useCreateAgentNodeMutation,
	useDeleteKnowledgeBaseFileMutation,
	useGetAllNodesForAgentQuery,
	useUpdateAgentNodeMutation,
} from "@/store/api/agentNodeApi";
import { pagePaths } from "@/configs/pagePaths";
import { envConfig } from "@/configs/env";
import { useCheckDocumentStatusQuery } from "@/store/api/aiApisViaBackend";
import { useGetTemplateQuery } from "@/store/api/templateApi";
import { useGetAiAgentQuery } from "@/store/api/aiAgentApi";

import { Connection, IntegrationAppClient, type Integration } from "@integration-app/sdk";
import MapCrmModal3 from "@/pages/dashboard/Subscriber/AiAgents/components/MapCrmModal3";
import { useGenerateCustomerTokenMutation } from "@/store/api/integrationAppApi";
import { AutomateCrmDialog } from "./components/AutomateCrmDialog";

// New Imports
import { SelectChatMethodDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/SelectChatMethodDialog";
import { RequestCustomApiDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/RequestCustomApiDialog";
import { CustomApiSuccessDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/CustomApiSuccessDialog";
import { useSelectChatMethod } from "@/pages/dashboard/Subscriber/AiAgents/hooks/useSelectChatMethod";

const NODE_CATALOG = {
	SELECT_CHAT_METHOD: "select_channel",
	CREATE_KNOWLEDGE_BASE: "template_5_create_knowledge_base",
	INSTRUCT_AGENT: "template_5_instruct_your_ai_agent",
	SET_UP_EMAIL_SLACK: "template_5_set_up_email_slack",
	SYNC_CRM: "template_5_sync_to_crm",
	CUSTOMIZE_CHAT: "inbound_lead_qualifier_customize_chat",
	API_TESTER: "template_5_api_tester",
} as const;

const ALL_MODAL_TYPES = {
	SELECT_CHAT_METHOD: "SELECT_CHAT_METHOD",
	CREATE_KNOWLWDGE_BASE: "CREATE_KNOWLWDGE_BASE",
	INSTRUCT_AGENT: "INSTRUCT_AGENT",
	SET_UP_EMAIL_SLACK: "SET_UP_EMAIL_SLACK",
	SYNC_CRM: "SYNC_CRM",
	MAP_WITH_CRM: "MAP_WITH_CRM",
	CUSTOMIZE_CHAT: "CUSTOMIZE_CHAT",
	API_TESTER: "API_TESTER",
} as const;

export type ModalTypes = (typeof ALL_MODAL_TYPES)[keyof typeof ALL_MODAL_TYPES];

// Helper to coerce unknown payloads into the strict union type
const toInitialData = (d: any): { threshold: Threshold; level1?: string; level2?: string; level3?: string } => {
	const t = d?.threshold;
	const threshold: Threshold = t === "0.26" || t === "0.52" || t === "0.78" ? t : "0.52";
	return {
		threshold,
		level1: d?.level1,
		level2: d?.level2,
		level3: d?.level3,
	};
};

const AddAiAgentWorkFlow5Page = () => {
	const { id } = useParams<{ id: string }>();
	const location = useLocation();
	const navigate = useNavigate();
	const templateId = new URLSearchParams(location.search).get("templateId")!;
	const { data: aiAgentDetail } = useGetAiAgentQuery(id!, { skip: !id });
	const { data: templateData } = useGetTemplateQuery(templateId, { skip: !templateId });
	const [createAgentNode, { isLoading: creatingAgentNode }] = useCreateAgentNodeMutation();
	const [response1, setResponse1] = useState<any>();
	const [emailOrSlackConfig, setEmailOrSlackConfig] = useState<SlackOrEmailPayload | null>(null);
	const [formDataNode1, setFormDataNode1] = useState<any>(null);
	const [loaderOpen, setLoaderOpen] = useState(false);
	const [showSuccess, setShowSuccess] = useState(false);
	const [isProcessingDocuments, setIsProcessingDocuments] = useState(false);
	const [formDataNode3, setFormDataNode3] = useState<{
		threshold: Threshold;
		level1?: string;
		level2?: string;
		level3?: string;
	} | null>(null);
	const [formDataNodeCustomizeChat, setFormDataNodeCustomizeChat] = useState<string | null>(null);
	const { refetch: getAllNodes, data: allAgentNodes } = useGetAllNodesForAgentQuery(id!, {
		skip: !id,
	});
	const [updateAgentNode] = useUpdateAgentNodeMutation();
	const { data: docStatus } = useCheckDocumentStatusQuery(id!, {
		skip: !loaderOpen,
		pollingInterval: isProcessingDocuments ? 5000 : 0,
	});

	const [deleteKnowledgeBase] = useDeleteKnowledgeBaseFileMutation();

	const [channelError, setChannelError] = useState<string | null>(null);
	const [completedModals, setCompletedModals] = useState<{ [K in ModalTypes]: boolean }>({
		SELECT_CHAT_METHOD: false,
		INSTRUCT_AGENT: false,
		CREATE_KNOWLWDGE_BASE: false,
		API_TESTER: false,
		SET_UP_EMAIL_SLACK: false,
		SYNC_CRM: false,
		MAP_WITH_CRM: false,
		CUSTOMIZE_CHAT: false,
	});

	const [modal, setModal] = useState<{ type?: ModalTypes; data?: any }>({});
	const [isKbSaving, setIsKbSaving] = useState(false);
	const [progress, setProgress] = useState(0);
	// const hasRunIntro = useRef<boolean>(false);

	const modalStatusRef = useRef(completedModals);
	const [showCanvasModal, setShowCanvasModal] = useState(true);

	const apiTestDefaults = {
		method: "POST",
		url: `${envConfig.API_BASE_URL}incoming-message-reply`,
		body: {
			/* example payload or derive from previous step */
		},
	};

	const editWorkflow5Path = pagePaths.aiAgent.workflow("edit", 5, ":id");
	const isEditWorkflow = Boolean(matchPath({ path: editWorkflow5Path, end: true }, location.pathname));
	const [wasUploading, setWasUploading] = useState(false);

	// for sync to crm start

	const [customerToken, setCustomerToken] = useState("");
	const [selectedCRM, setSelectedCRM] = useState("");
	const [crmData, setCrmData] = useState<Connection | undefined>();
	const [allIntegrationChannels, setAllIntegrationChannels] = useState<Integration[]>([]);
	const [, setMapping] = useState<any>([]);

	// Hook for Select Chat Method logic
	const [customApiFormData, setCustomApiFormData] = useState<any>(null);
	const [selectedChannel, setSelectedChannel] = useState<string>("");
	const selectedChannelRef = useRef(selectedChannel);

	const [generateToken] = useGenerateCustomerTokenMutation();

	const fetchToken = async () => {
		const { token } = await generateToken({ customerId: id! }).unwrap();
		setCustomerToken(token);
		return token;
	};

	const integrationApp = new IntegrationAppClient({ fetchToken });

	useEffect(() => {
		(async () => {
			try {
				const { items } = await integrationApp.integrations.find({ limit: 50 });
				setAllIntegrationChannels(items);
			} catch (e) {
				console.error("Failed to load CRM integrations", e);
			}
		})();
	}, []);

	const {
		requestCustomApiOpen,
		setRequestCustomApiOpen,
		customApiSuccessOpen,
		setCustomApiSuccessOpen,
		handleChatMethodSelection,
		handleCustomApiSubmit,
		setSelectedMethod,
		loading,
	} = useSelectChatMethod({
		templateId,
		agentId: id!,
		integrationApp,
		allIntegrationChannels,
		allAgentNodes: allAgentNodes || [],
		createAgentNode,
		updateAgentNode,
		getAllNodes: getAllNodes as any,
		setNodeStatus: (key, status) => {
			// Map specific key to modal type if different, or just use key if it matches
			if (key === "selectChatMethod") {
				setCompletedModals((prev) => ({ ...prev, SELECT_CHAT_METHOD: status }));
			}
		},
		onSuccess: () => {
			setShowSuccess(true);
			setModal({});
		},
	});

	// const dummyCrmHeaders = [
	// 	{ key: "name", type: "string", value: "John Doe" },
	// 	{ key: "email", type: "string", value: "john.doe@example.com" },
	// 	{ key: "phone", type: "string", value: "+1 987 654 3210" },
	// 	// { key: "summary", type: "string", value: "Interested in AI automation for sales follow-up" },
	// ];

	const dummyRowExample = {
		profile_data: {
			name: "John Doe",
			email: "john.doe@example.com",
			phone: "+1 987 654 3210",
		},
	};

	const dummyCrmData = [
		{
			key: "name",
			// value: "John Doe",
			label: "name",
			type: "string",
			// summary: "Interested in AI automation for sales follow-up",
		},
		{
			key: "email",
			// value: "john.doe@example.com",
			label: "email",
			type: "string",
			// summary: "Interested in AI automation for sales follow-up",
		},
		{
			key: "phone",
			// value: "+1 987 654 3210",
			label: "phone",
			type: "string",
			// summary: "Interested in AI automation for sales follow-up",
		},
	];

	// end sync crm

	const [nodes, setNodes] = useState<Node[]>([
		{
			id: "0",
			type: "textNode",
			position: { x: 0, y: 200 },
			data: {
				label: "Select Chat Method",
				subtitle: "Choose communication channel.",
				text: "",
				onThreeDots: () => {
					setModal({ type: ALL_MODAL_TYPES.SELECT_CHAT_METHOD });
				},
				status: NODE_STATUS.PENDING,
			},
			className: "select-channel-node",
		},
		{
			id: "1",
			type: "textNode",
			position: { x: 280, y: 200 },
			data: {
				label: "Create knowledge base",
				subtitle: "Teach your agent key info and FAQs.",
				text: "",
				dropdownOptions: [],
				onThreeDots: () => {
					const { SELECT_CHAT_METHOD } = modalStatusRef.current;
					if (SELECT_CHAT_METHOD) {
						setModal({ type: ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE });
					} else {
						toast.warning("Please complete the previous step before proceeding.");
					}
				},
				status: NODE_STATUS.PENDING,
			},
			className: "select-channel-node",
		},
		{
			id: "2",
			type: "textNode",
			position: { x: 560, y: 200 },
			data: {
				label: "Instruct your AI Agent",
				subtitle: "Define how your agent responds.",
				text: "",
				onThreeDots: () => {
					const { CREATE_KNOWLWDGE_BASE } = modalStatusRef.current;
					// For edit flow, we allow opening if previous steps are effectively 'done'
					// But usually in edit flow, nodes are already completed.
					// Keeping logic: must complete prev step.
					if (CREATE_KNOWLWDGE_BASE) {
						setModal({ type: ALL_MODAL_TYPES.INSTRUCT_AGENT });
					} else {
						toast.warning("Please complete the previous step before proceeding.");
					}
				},
				status: NODE_STATUS.PENDING,
			},
			className: "instruct-your-ai-agent",
		},
		{
			id: "3",
			type: "textNode",
			position: { x: 840, y: 200 },
			data: {
				label: "Connect Email/Slack",
				subtitle: "Configure your email or slack.",
				text: "",
				onThreeDots: () => {
					const { INSTRUCT_AGENT } = modalStatusRef.current;
					if (INSTRUCT_AGENT) {
						setModal({ type: ALL_MODAL_TYPES.SET_UP_EMAIL_SLACK });
					} else {
						toast.warning("Please complete the previous step before proceeding.");
					}
				},
				status: NODE_STATUS.PENDING,
			},
			className: "instruct-your-ai-agent",
		},
		{
			id: "4",
			type: "textNode",
			position: { x: 1120, y: 200 },
			data: {
				label: "Sync CRM",
				subtitle: "Connect & map your CRM data",
				onThreeDots: () => {
					const { INSTRUCT_AGENT, SET_UP_EMAIL_SLACK } = modalStatusRef.current;
					if (INSTRUCT_AGENT && SET_UP_EMAIL_SLACK) {
						setModal({ type: ALL_MODAL_TYPES.SYNC_CRM });
					} else {
						toast.warning("Please complete the previous step before proceeding.");
					}
				},
				status: NODE_STATUS.PENDING,
			},
		},
		// Node 5 (Customize Chat) is handled dynamically in useEffect
		{
			id: "6",
			type: "textNode",
			position: { x: 1400, y: 200 }, // Initial position assuming Node 5 is hidden
			className: "api-test",
			data: {
				label: "Preview and test",
				subtitle: "Try your setup before launch",
				text: "",
				onThreeDots: () => {
					// Logic will be updated in useEffect
				},
				status: NODE_STATUS.PENDING,
			},
		},
		{
			id: "7",
			type: "textNode",
			position: { x: 1680, y: 200 }, // Initial position assuming Node 5 is hidden
			className: "deploy",
			data: {
				label: "Launch",
				buttonLabel: "Launch",
				subtitle: "Deploy your agent and go live",
				text: "",
				onThreeDots: async () => {
					// Logic will be updated in useEffect
				},
			},
		},
	]);

	const onNodesChange = useCallback((changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)), []);

	useEffect(() => {
		modalStatusRef.current = completedModals;
	}, [completedModals]);

	useEffect(() => {
		if (!allAgentNodes?.length) return;

		//marking completed modals as completed
		const completedFromApi = allAgentNodes.flatMap((n) => n.config?.nodeData?.completedModal || []);
		setCompletedModals((prev) => {
			const next = { ...prev };
			completedFromApi.forEach((modalType) => {
				// Handle both new and legacy key names if needed
				if (modalType === "selectChatMethod") {
					next.SELECT_CHAT_METHOD = true;
				} else if (modalType in next) {
					next[modalType as keyof typeof next] = true;
				}
			});
			return next;
		});

		const completedSteps = new Set<number>(allAgentNodes.map((n) => n.config?.nodeData?.completedNodeId));

		// Base nodes that are always present
		const baseNodes = [
			{
				id: "0",
				type: "textNode",
				position: { x: 0, y: 200 },
				data: {
					label: "Select Chat Method",
					subtitle: "Choose communication channel.",
					text: "",
					onThreeDots: () => {
						setModal({ type: ALL_MODAL_TYPES.SELECT_CHAT_METHOD });
					},
					status: NODE_STATUS.PENDING,
				},
				className: "select-channel-node",
			},
			{
				id: "1",
				type: "textNode",
				position: { x: 280, y: 200 },
				data: {
					label: "Create knowledge base",
					subtitle: "Teach your agent key info and FAQs.",
					text: "",
					dropdownOptions: [],
					onThreeDots: () => {
						const { SELECT_CHAT_METHOD } = modalStatusRef.current;
						if (SELECT_CHAT_METHOD) {
							setModal({ type: ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE });
						} else {
							toast.warning("Please complete the previous step before proceeding.");
						}
					},
					status: NODE_STATUS.PENDING,
				},
				className: "select-channel-node",
			},
			{
				id: "2",
				type: "textNode",
				position: { x: 560, y: 200 },
				data: {
					label: "Instruct your AI Agent",
					subtitle: "Define how your agent responds.",
					text: "",
					onThreeDots: () => {
						const { CREATE_KNOWLWDGE_BASE } = modalStatusRef.current;
						if (CREATE_KNOWLWDGE_BASE) {
							setModal({ type: ALL_MODAL_TYPES.INSTRUCT_AGENT });
						} else {
							toast.warning("Please complete the previous step before proceeding.");
						}
					},
					status: NODE_STATUS.PENDING,
				},
				className: "instruct-your-ai-agent",
			},
			{
				id: "3",
				type: "textNode",
				position: { x: 840, y: 200 },
				data: {
					label: "Connect Email/Slack",
					subtitle: "Configure your email or slack.",
					text: "",
					onThreeDots: () => {
						const { INSTRUCT_AGENT } = modalStatusRef.current;
						if (INSTRUCT_AGENT) {
							setModal({ type: ALL_MODAL_TYPES.SET_UP_EMAIL_SLACK });
						} else {
							toast.warning("Please complete the previous step before proceeding.");
						}
					},
					status: NODE_STATUS.PENDING,
				},
				className: "instruct-your-ai-agent",
			},
			{
				id: "4",
				type: "textNode",
				position: { x: 1120, y: 200 },
				data: {
					label: "Sync CRM",
					subtitle: "Connect & map your CRM data",
					onThreeDots: () => {
						const { INSTRUCT_AGENT, SET_UP_EMAIL_SLACK } = modalStatusRef.current;
						if (INSTRUCT_AGENT && SET_UP_EMAIL_SLACK) {
							setModal({ type: ALL_MODAL_TYPES.SYNC_CRM });
						} else {
							toast.warning("Please complete the previous step before proceeding.");
						}
					},
					status: NODE_STATUS.PENDING,
				},
			},
		];

		const customizeChatNode = {
			id: "5",
			type: "textNode",
			position: { x: 1400, y: 200 },
			data: {
				label: "Customize Chat",
				subtitle: "Personalize to visual look of your agent.",
				text: "",
				onThreeDots: () => {
					const { SYNC_CRM } = modalStatusRef.current;
					if (SYNC_CRM) {
						setModal({ type: ALL_MODAL_TYPES.CUSTOMIZE_CHAT });
					} else {
						toast.warning("Please complete the previous step before proceeding.");
					}
				},
				status: NODE_STATUS.PENDING,
			},
		};

		const getNodes6And7 = (offsetX: number, hasCustomizeChat: boolean) => [
			{
				id: "6",
				type: "textNode",
				position: { x: 1400 + offsetX, y: 200 },
				className: "api-test",
				data: {
					label: "Preview and test",
					subtitle: "Try your setup before launch",
					text: "",
					onThreeDots: () => {
						const { INSTRUCT_AGENT, SET_UP_EMAIL_SLACK, SYNC_CRM, CUSTOMIZE_CHAT } = modalStatusRef.current;
						const required =
							INSTRUCT_AGENT &&
							SET_UP_EMAIL_SLACK &&
							SYNC_CRM &&
							(hasCustomizeChat ? CUSTOMIZE_CHAT : true);

						if (required) {
							setModal({
								type: ALL_MODAL_TYPES.API_TESTER,
								data: { request: apiTestDefaults },
							});
						} else {
							toast.warning("Please complete the previous step before proceeding.");
						}
					},
					status: NODE_STATUS.PENDING,
				},
			},
			{
				id: "7",
				type: "textNode",
				position: { x: 1680 + offsetX, y: 200 },
				className: "deploy",
				data: {
					label: "Launch",
					buttonLabel: "Launch",
					subtitle: "Deploy your agent and go live",
					text: "",
					onThreeDots: async () => {
						const { API_TESTER, CUSTOMIZE_CHAT } = modalStatusRef.current;
						const isEmbedded = selectedChannelRef.current === "embedded_chatbot"; // Use Ref for fresh value

						const canLaunch = API_TESTER && (!isEmbedded || (isEmbedded && CUSTOMIZE_CHAT));

						if (isEditWorkflow && canLaunch) {
							toast.info("Deployment already exists. Redirecting to the Agents page.");
							navigate(pagePaths.aiAgent.list);
							return;
						}

						if (canLaunch) {
							navigate(pagePaths.aiAgent.deploy("add", 3, id!));
						} else {
							toast.warning("Please complete the previous step before proceeding.");
						}
					},
				},
			},
		];

		let newNodes: any[] = [];

		if (selectedChannel === "embedded_chatbot") {
			// Include Node 5, keep offsets 0
			newNodes = [...baseNodes, customizeChatNode, ...getNodes6And7(280, true)];
		} else {
			// Skip Node 5, shift 6 & 7 left (effectively x positions become 1400 and 1680)
			// Offset relative to base 1400/1680 if we assume they were at +280?
			// Wait, the function uses 1400 + offsetX.
			// If we want Node 6 at 1400, offsetX should be 0.
			// In "embedded_chatbot" case: Node 5 is at 1400. Node 6 at 1680 (1400+280).
			// So getNodes6And7(280) is correct for chatbot.
			// For non-chatbot: Node 6 at 1400. getNodes6And7(0).
			newNodes = [...baseNodes, ...getNodes6And7(0, false)];
		}

		setNodes(
			newNodes.map((node) => {
				const step = Number(node.id);
				return {
					...node,
					data: {
						...node.data,
						status: completedSteps.has(step)
							? NODE_STATUS.COMPLETED
							: step < 7 // adjusted for 8 nodes (0-7) // This logic might need refinement if node count changes
								? NODE_STATUS.PENDING
								: undefined,
					},
				};
			})
		);

		allAgentNodes.forEach((apiNode) => {
			const nd = apiNode.config?.nodeData;
			const config = apiNode.config;

			if (!nd || !config) return;

			switch (apiNode.nodeCatalog.key) {
				case NODE_CATALOG.SELECT_CHAT_METHOD:
					if (nd.formData) {
						setCustomApiFormData(nd.formData);
					}
					if (nd.selectedChannel) {
						setSelectedMethod(nd.selectedChannel);
						setSelectedChannel(nd.selectedChannel);
					}
					break;

				case NODE_CATALOG.CREATE_KNOWLEDGE_BASE:
					if (nd.formData) setFormDataNode1(nd.formData);
					break;

				case NODE_CATALOG.SET_UP_EMAIL_SLACK:
					if (nd.formData) setEmailOrSlackConfig(nd.formData as SlackOrEmailPayload);
					break;

				case NODE_CATALOG.INSTRUCT_AGENT:
					// Normalize incoming payload so it satisfies the literal-union type
					if (nd.formData) setFormDataNode3(toInitialData(nd.formData));
					break;
				case NODE_CATALOG.SYNC_CRM:
					if (config?.selectedCRM) {
						setSelectedCRM(config?.selectedCRM);
					}

					break;

				case NODE_CATALOG.CUSTOMIZE_CHAT:
					// Normalize if needed, or just set raw
					if (nd.chatBotConfig) {
						setFormDataNodeCustomizeChat(nd.chatBotConfig);
					}
					break;

				default:
					break;
			}
		});
	}, [allAgentNodes, selectedChannel]);

	useEffect(() => {
		selectedChannelRef.current = selectedChannel;
	}, [selectedChannel]);

	// useEffect(() => {
	// 	if (docStatus?.status === "completed") {
	// 		setLoaderOpen(false);
	// 	}
	// }, [docStatus]);
	useEffect(() => {
		if (!docStatus) return;

		// update dynamic progress
		if (typeof docStatus.progress === "number") {
			setProgress(docStatus.progress);
		}

		// close loader only when 100% and status completed
		if (docStatus.progress === 100 && docStatus.status === "completed") {
			setLoaderOpen(false);
			setIsProcessingDocuments(false); // 🛑 stop polling
		}
	}, [docStatus]);
	useEffect(() => {
		if (wasUploading && !loaderOpen) {
			if (!showSuccess) {
				setShowSuccess(true);
				setWasUploading(false);
			}
		}
	}, [loaderOpen]);

	const isInstructCompleted = useMemo(() => {
		return allAgentNodes?.some((n) => n.config?.nodeData?.completedNodeId === 2);
	}, [allAgentNodes]);

	const getInitials = (name?: string): string => {
		if (!name || typeof name !== "string") return "M";
		const parts = name.trim().split(" ").filter(Boolean);
		return parts.map((p) => p[0].toUpperCase()).join("");
	};

	return (
		<ReactFlowProvider>
			{/* --- Stepper Navigation --- */}
			<div className="agentCreate-steps">
				{["1. Framework", "2. Setup", "3. Configure", "4. Review", "5. Launch"].map((step, index) => (
					<div key={index} className="step-btnset">
						<span className={`step-btn ${index === 2 ? "active" : ""}`}>
							{index < 2 && <img src="/images/icons/check-circle.svg" alt="" className="step-check" />}
							{step}
						</span>
						{index < 4 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
					</div>
				))}
			</div>

			{creatingAgentNode ? (
				<div className="min-h-[400px] flex items-center justify-center">
					<SectionLazyLoader />
				</div>
			) : (
				<div className="min-h-full w-full bg-[#F5F5F5] dark:bg-[#1e1e1e] relative">
					{/* MODAL START */}
					{showCanvasModal && (
						<div className="canvas-modal">
							<div className="canvas-modal-box">
								<div className="flex flex-wrap">
									<div className="w-full lg:w-[49%] lg:pr-8">
										<div className="welcome-modal-left">
											<h2>Welcome to the Bellagent Studio</h2>
											<p>This is where you’ll configure your AI Agent’s workflow.</p>
											<p>Here’s how to get started:</p>
											<ul className="list-disc pl-5">
												<li>Click on any node to configure it.</li>
												<li>Adjust settings as needed.</li>
												<li>Preview your agent before going live.</li>
												<li>Click “Tour Guide” to see these tips again.</li>
											</ul>
										</div>
									</div>
									<div className="w-full lg:w-[51%] pt-8 lg:pt-0">
										<div className="welcome-modal-right">
											<div className="flex flex-col relative z-1">
												<div className="flex flex-wrap justify-end gap-4">
													<span className="tl-guide">
														See this screen anytime
														<span className="arrow">
															<img src="/images/icons/arrow-block.svg" alt="" />
														</span>
													</span>
													<button
														type="button"
														className="site-btn border-btn gray v2"
														style={{ cursor: "default" }}
													>
														<img src="/images/icons/help-circle.svg" alt="" />
														Tour Guide
													</button>
												</div>
												<div className="instruct-box-row">
													<div className="instruct-box-colm">
														<div className="instruct-box">
															<h2>Instruct AI Agent</h2>
															<span className="sm-txt">
																Define how your agent responds.
															</span>
															<button
																className="site-btn border-btn gray v2 mt-auto"
																style={{ cursor: "default" }}
															>
																Configure
															</button>
														</div>
														<div className="flex flex-wrap justify-center gap-4">
															<span className="tl-guide">
																<span className="arrow">
																	<img
																		src="/images/icons/arrow-block.svg"
																		alt=""
																		className="transform -rotate-90"
																	/>
																</span>
																Configure node
															</span>
														</div>
													</div>
													<div className="instruct-box-colm">
														<div className="instruct-box">
															<h2>Preview &amp; Test</h2>
															<span className="sm-txt">
																Try your setup before launch.
															</span>
															<button
																className="site-btn border-btn gray v2 mt-auto"
																style={{ cursor: "default" }}
															>
																Preview
															</button>
														</div>
														<div className="flex flex-wrap justify-center gap-4">
															<span className="tl-guide">
																<span className="arrow">
																	<img
																		src="/images/icons/arrow-block.svg"
																		alt=""
																		className="transform -rotate-90"
																	/>
																</span>
																Preview before launch
															</span>
														</div>
													</div>
												</div>
											</div>
										</div>
									</div>
									<div className="flex w-full justify-center sm:justify-start mt-4">
										<button
											className="site-btn border-btn gray v2"
											onClick={() => setShowCanvasModal(false)}
										>
											I’m ready to build
										</button>
									</div>
								</div>
							</div>
						</div>
					)}

					<div className="canvas-modal !hidden">
						<div className="canvas-modal-box text-gray-900">
							<h2 className="canvas-modal-tl">
								Set Your Agent's Response Style
								{/* <span className="step-text">Steps 1/6</span> */}
							</h2>
							<span>
								Choose how your AI Agent should interact with leads, either respond freely in a natural,
								conversational way or stick to specific questions you define.
							</span>
							<div className="n-border-box">
								<h3>Let's Set Up Your Agent</h3>
								<span className="mt-4">
									Start with a quick guided setup, or jump straight to a specific style if you already
									know your approach.
								</span>
								<button className="site-btn mt-4">Get Started</button>
							</div>
							<h3 className="w-full my-8 text-center">Or choose your specific style</h3>
							<div className="flex flex-wrap -mx-2.5">
								<div className="flex flex-col p-2.5 w-full sm:w-1/2 md:w-full lg:w-1/2">
									<div className="n-border-box min-h-full">
										<h4>Agentic</h4>
										<span className="text-gray-600 dark:text-gray-300 text-[16px] leading-[22px] mt-4">
											An adaptive, context-aware approach that lets your agent adjust naturally to
											each lead.
										</span>
										<span className="inline-flex flex-wrap items-center text-gray-700 dark:text-gray-200 text-[12px] leading-[16px] font-medium bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-[16px] px-4 py-2 min-h-[42px] mt-3">
											Ideal for exploratory or open-ended conversations
										</span>
										<div className="mt-auto">
											<button className="site-btn border-btn gray v2 mt-2">Set as Agentic</button>
										</div>
									</div>
								</div>
								<div className="flex flex-col p-2.5 w-full sm:w-1/2 md:w-full lg:w-1/2">
									<div className="n-border-box min-h-full">
										<h4>Deterministic</h4>
										<span className="text-gray-600 dark:text-gray-300 text-[16px] leading-[22px] mt-4">
											A structured, rule-based approach for predictable conversations.
										</span>
										<span className="inline-flex flex-wrap items-center text-gray-700 dark:text-gray-200 text-[12px] leading-[16px] font-medium bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-[16px] px-4 py-2 min-h-[42px] mt-3">
											Ideal for regulated or compliance-sensitive workflows
										</span>
										<div className="mt-auto">
											<button className="site-btn border-btn gray v2 mt-2">
												Set as Deterministic
											</button>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
					{/* MODAL END */}

					<div className="absolute top-3 left-3 sm:top-4 sm:left-4 md:top-8 md:left-8 z-10 hidden sm:flex flex-col space-y-2">
						<span className="text-[12px] leading-[16px] text-gray-900 dark:text-white font-medium">
							Currently customizing the automation for:
						</span>
						<div className="bg-white border border-gray-300 dark:bg-gray-800 dark:border-gray-500 rounded-[8px] p-4 flex items-center">
							{/* <Avatar
								alt="M"
								src="/"
								sx={{ width: 46, height: 46 }}
								className="!bg-[#FEDF89] !text-[16px] font-bold !text-gray-900 border border-gray-200"
							/> */}
							<Avatar
								alt={aiAgentDetail?.name || "AI"}
								src={aiAgentDetail?.profilePic || undefined}
								sx={{
									width: 46,
									height: 46,
									bgcolor: aiAgentDetail?.colorCode || "#FEDF89",
									color: "#1e1e1e",
									fontSize: "16px",
									fontWeight: "bold",
								}}
							>
								{!aiAgentDetail?.profilePic && getInitials(aiAgentDetail?.name)}
							</Avatar>
							<div className="flex flex-col w-[calc(100%-46px)] pl-4">
								<span className="text-gray-900 dark:text-white text-[16px] leading-[18px] font-medium">
									{aiAgentDetail?.name}
								</span>
								<span className="text-gray-600 dark:text-gray-200 text-[12px] leading-[14px] mt-1.5">
									{templateData?.name}
								</span>
							</div>
						</div>
					</div>
					{/* Absolute positioned top-right button + error */}
					<div className="absolute top-3 right-3 sm:top-4 sm:right-4 md:top-8 md:right-8 z-10 flex flex-col items-end space-y-2">
						{/* <button onClick={handleStart} type="button" className="site-btn border-btn gray v2">  */}
						<button
							onClick={() => setShowCanvasModal(true)}
							type="button"
							className="site-btn border-btn gray v2"
						>
							<img src="/images/icons/help-circle.svg" alt="" />
							Tour Guide
						</button>
						<AutoCloseModal
							open={!!channelError}
							message={channelError}
							type={"error"}
							onClose={() => setChannelError(null)}
						/>
					</div>
					<div className="flex flex-col h-full justify-center flex-1 items-center relative z-1">
						<div className="w-full relative">
							<DagEngineCore
								nodes={nodes}
								setNodes={setNodes}
								onNodesChange={onNodesChange}
								onNodeClick={(node) => {
									if (node.data.onThreeDots) {
										node.data.onThreeDots();
									}
								}}
							/>
						</div>
					</div>
					{showSuccess && (
						<div className="canvas-success">
							Update successfully saved
							<button className="icon-btn" onClick={() => setShowSuccess(false)}>
								<img src="/images/icons/cross-icon-2.svg" alt="" />
							</button>
						</div>
					)}
				</div>
			)}

			<SelectChatMethodDialog
				open={modal.type === ALL_MODAL_TYPES.SELECT_CHAT_METHOD}
				onClose={() => setModal({})}
				initialValue={selectedChannel}
				onSubmit={(method) => {
					handleChatMethodSelection(method);
					setModal({}); // Close the main modal after selection, hook handles the rest
				}}
				isLoading={loading}
			/>

			<RequestCustomApiDialog
				open={requestCustomApiOpen}
				onClose={() => setRequestCustomApiOpen(false)}
				initialValues={customApiFormData}
				onBack={() => {
					setRequestCustomApiOpen(false);
					setModal({ type: ALL_MODAL_TYPES.SELECT_CHAT_METHOD });
				}}
				onSubmit={handleCustomApiSubmit}
				agentId={id!}
			/>

			<CustomApiSuccessDialog
				open={customApiSuccessOpen}
				onClose={() => setCustomApiSuccessOpen(false)}
				onContinue={() => setCustomApiSuccessOpen(false)}
			/>

			{modal.type === ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE && (
				<CreateKnowledgeBase
					open={modal.type === ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE}
					onClose={() => setModal({})}
					initialData={formDataNode1}
					canModifyFiles={true} //canModifyKnowledgeBaseFiles
					readOnly={false} //isEditWorkflow
					onSubmit={async (data) => {
						try {
							setIsKbSaving(true);

							const existing = allAgentNodes?.find(
								(n) => n.nodeCatalog.key === NODE_CATALOG.CREATE_KNOWLEDGE_BASE
							);

							// 🔴 1️⃣ HARD DELETE FIRST
							if (existing && data.deletedLinks?.length) {
								await Promise.all(
									data.deletedLinks.map((link) =>
										deleteKnowledgeBase({
											nodeId: existing.id,
											publicUrl: link,
										}).unwrap()
									)
								);
							}

							const nodePayload = {
								templateId,
								agentId: id!,
								nodeOrder: 1,
								isActive: true,
								nodeCatalogKey: NODE_CATALOG.CREATE_KNOWLEDGE_BASE,
								config: {
									formData: data,
									nodeData: {
										completedModal: [ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE],
										completedNodeId: 1,
										formData: data,
									},
								},
							};

							if (existing) {
								const resp = await updateAgentNode({
									id: existing.id,
									changes: nodePayload,
								}).unwrap();
								setResponse1(resp);
							} else {
								const resp = await createAgentNode(nodePayload).unwrap();
								setResponse1(resp);
							}
							await getAllNodes().unwrap();
							// if (!showSuccess) {
							// 	setShowSuccess(true);
							// }
							const hasNewFiles = data.link?.length !== existing?.config?.formData?.link?.length;
							const hasDeletedFiles = (data.deletedLinks?.length ?? 0) > 0;
							setModal({});
							if (hasNewFiles || hasDeletedFiles) {
								setIsProcessingDocuments(true);
								setLoaderOpen(true);
								setWasUploading(true);
							}
							setCompletedModals((prev) => ({ ...prev, CREATE_KNOWLWDGE_BASE: true }));
						} finally {
							setIsKbSaving(false); // 🔴 end global saving
						}
					}}
					onDelete={async (link) => {
						const existing = allAgentNodes?.find(
							(n) => n.nodeCatalog.key === NODE_CATALOG.CREATE_KNOWLEDGE_BASE
						);
						if (existing) {
							await deleteKnowledgeBase({
								nodeId: existing.id,
								publicUrl: link,
							}).unwrap();
						}
					}}
					isParentSaving={isKbSaving}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.INSTRUCT_AGENT && (
				<InstructAgentModal
					open={modal.type === ALL_MODAL_TYPES.INSTRUCT_AGENT}
					onClose={() => setModal({})}
					initialData={formDataNode3}
					// readOnly={isEditWorkflow}
					readOnly={!!isInstructCompleted}
					onSubmit={async (formData: any, prompt: string) => {
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 2,
							isActive: true,
							nodeCatalogKey: NODE_CATALOG.INSTRUCT_AGENT,
							config: {
								formData: formData,
								response: response1,
								prompt,
								nodeData: {
									completedModal: [ALL_MODAL_TYPES.INSTRUCT_AGENT],
									completedNodeId: 2,
									response: response1,
									formData: formData,
									prompt,
								},
							},
						};
						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATALOG.INSTRUCT_AGENT);
						if (existing) {
							await updateAgentNode({
								id: existing.id,
								changes: nodePayload,
							}).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}
						await getAllNodes().unwrap();
						if (!showSuccess) {
							setShowSuccess(true);
						}
						setCompletedModals((prev) => ({ ...prev, INSTRUCT_AGENT: true }));
						setModal({});
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.SET_UP_EMAIL_SLACK && (
				<SlackOrEmailSetup
					open={modal.type === ALL_MODAL_TYPES.SET_UP_EMAIL_SLACK}
					onClose={() => setModal({})}
					initialEmail={emailOrSlackConfig?.type === "email" ? emailOrSlackConfig.email : undefined}
					initialSlack={
						emailOrSlackConfig?.type === "slack"
							? {
									mode: emailOrSlackConfig.mode,
									webhookUrl: emailOrSlackConfig.webhookUrl,
									botToken: emailOrSlackConfig.botToken,
									channelId: emailOrSlackConfig.channelId,
								}
							: undefined
					}
					onSubmit={async (formData) => {
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 3,
							isActive: true,
							nodeCatalogKey: NODE_CATALOG.SET_UP_EMAIL_SLACK,
							config: {
								formData,
								nodeData: {
									completedModal: [ALL_MODAL_TYPES.SET_UP_EMAIL_SLACK],
									completedNodeId: 3,
									formData,
								},
							},
						};
						const existing = allAgentNodes?.find(
							(n) => n.nodeCatalog.key === NODE_CATALOG.SET_UP_EMAIL_SLACK
						);
						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}
						setModal({});
						setEmailOrSlackConfig(formData);
						await getAllNodes().unwrap();
						if (!showSuccess) {
							setShowSuccess(true);
						}
						setCompletedModals((prev) => ({ ...prev, SET_UP_EMAIL_SLACK: true }));
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.API_TESTER && (
				<ApiTesterModal
					open={modal.type === ALL_MODAL_TYPES.API_TESTER}
					onClose={() => setModal({})}
					agentId={id!}
					agentName={aiAgentDetail?.name || ""}
					initialRequest={{ method: "POST", url: `${envConfig.API_BASE_URL}hooks/inbound/${id}` }}
					onSubmit={async () => {
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 6,
							isActive: true,
							nodeCatalogKey: NODE_CATALOG.API_TESTER,
							config: {
								nodeData: {
									completedModal: [ALL_MODAL_TYPES.API_TESTER],
									completedNodeId: 6,
								},
							},
						};
						const existing = allAgentNodes?.find((n) => n.nodeCatalog?.key === NODE_CATALOG.API_TESTER);
						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}
						await getAllNodes().unwrap();
						if (!showSuccess) {
							setShowSuccess(true);
						}
						setModal({});
						setNodes((nds) =>
							nds.map((n) =>
								n.id === "6" ? { ...n, data: { ...n.data, status: NODE_STATUS.COMPLETED } } : n
							)
						);
					}}
				/>
			)}

			<AutomateCrmDialog
				open={modal.type === ALL_MODAL_TYPES.SYNC_CRM}
				options={[
					...allIntegrationChannels
						.filter((c) => ["hubspot", "salesforce", "zoho-crm", "pipedrive"].includes(c.key))
						.map((c) => ({
							id: c.id,
							value: c.key,
							label: c.name,
							img: typeof c.logoUri === "string" ? c.logoUri : "",
						})),
				]}
				onClose={() => setModal({})}
				onSubmit={async (crmId: string) => {
					if (crmId === "no-crm") {
						try {
							const nodePayload = {
								templateId,
								agentId: id!,
								nodeOrder: 4,
								isActive: true,
								nodeCatalogKey: NODE_CATALOG.SYNC_CRM,
								config: {
									active: undefined as any,
									selectedCRM: "no-crm",
									nodeData: {
										selectedCRM: "no-crm",
										completedModal: [ALL_MODAL_TYPES.SYNC_CRM],
										completedNodeId: 4,
										active: undefined as any,
									},
								},
							};
							const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATALOG.SYNC_CRM);
							if (existing) {
								await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
							} else {
								await createAgentNode(nodePayload).unwrap();
							}
							await getAllNodes().unwrap();
							if (!showSuccess) {
								setShowSuccess(true);
							}
							setSelectedCRM("no-crm");

							// ⭐ FIX: Mark Node #4 as Completed locally
							setNodes((nds) =>
								nds.map((n) =>
									n.id === "4" ? { ...n, data: { ...n.data, status: NODE_STATUS.COMPLETED } } : n
								)
							);

							setModal({});
						} catch (err) {
							console.error("Failed to proceed with No CRM:", err);
						}
						return;
					}

					await integrationApp.integration(crmId).open({
						onClose: async () => {
							const conns = await integrationApp.connections.find({ integrationId: crmId });
							const active = conns.items.find((c) => !c.disconnected);

							if (active) {
								setCrmData(active);
								setSelectedCRM(active.integration?.key || "");
								setModal({ type: ALL_MODAL_TYPES.MAP_WITH_CRM });
							}
						},
					});
				}}
			/>

			{modal.type === ALL_MODAL_TYPES.MAP_WITH_CRM && (
				<MapCrmModal3
					open={true}
					selectedCRM={selectedCRM}
					customerToken={customerToken}
					selectionType="Person Profile"
					data={dummyCrmData}
					rowExample={dummyRowExample}
					// headers={dummyCrmHeaders}
					onClose={() => setModal({})}
					onSubmit={async (mapping) => {
						setMapping(mapping);

						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 4,
							isActive: true,
							nodeCatalogKey: NODE_CATALOG.SYNC_CRM,
							config: {
								selectedCRM,
								crmData,
								mapping,
								customerToken,
								nodeData: {
									completedModal: [ALL_MODAL_TYPES.SYNC_CRM],
									completedNodeId: 4,
								},
							},
						};

						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATALOG.SYNC_CRM);

						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}

						await getAllNodes().unwrap();
						if (!showSuccess) {
							setShowSuccess(true);
						}

						setNodes((nds) =>
							nds.map((n) =>
								n.id === "4" ? { ...n, data: { ...n.data, status: NODE_STATUS.COMPLETED } } : n
							)
						);

						setCompletedModals((p) => ({ ...p, SYNC_CRM: true }));
						setModal({});
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.CUSTOMIZE_CHAT && (
				<CustomizeChatModal
					iAiAgent={aiAgentDetail}
					open={modal.type === ALL_MODAL_TYPES.CUSTOMIZE_CHAT}
					onClose={() => setModal({})}
					previousData={
						formDataNodeCustomizeChat
							? {
									chatBotConfig: formDataNodeCustomizeChat,
									completedModal: [ALL_MODAL_TYPES.CUSTOMIZE_CHAT],
									completedNodeId: 5,
								}
							: undefined
					}
					onSubmit={async (chatBotConfig) => {
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 5,
							isActive: true,
							nodeCatalogKey: NODE_CATALOG.CUSTOMIZE_CHAT,
							config: {
								chatBotConfig,
								nodeData: {
									chatBotConfig,
									completedModal: [ALL_MODAL_TYPES.CUSTOMIZE_CHAT],
									completedNodeId: 5,
								},
							},
						};

						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATALOG.CUSTOMIZE_CHAT);
						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}

						await getAllNodes().unwrap();
						if (!showSuccess) {
							setShowSuccess(true);
						}
						setCompletedModals((p) => ({ ...p, CUSTOMIZE_CHAT: true }));
						setFormDataNodeCustomizeChat(chatBotConfig);
						setModal({});
					}}
				/>
			)}

			{loaderOpen && <DataProcessingLoaderModal open={loaderOpen} onClose={() => {}} progress={progress} />}
		</ReactFlowProvider>
	);
};

export default AddAiAgentWorkFlow5Page;
