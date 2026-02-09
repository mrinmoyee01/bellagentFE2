import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "@xyflow/react/dist/style.css";
import "intro.js/introjs.css";
import type { Integration } from "@integration-app/sdk";
import { IntegrationAppClient } from "@integration-app/sdk";
import { toast } from "react-toastify";
import { Avatar, Dialog } from "@mui/material";

import MapCrmModal1 from "./components/MapCrmModal1";

// import { useIntegrationApp } from '@integration-app/react';

import { SimpleDagCanvas, type SimpleFlowNode, type SimpleEdge } from "./components/SimpleDagCanvas";
import { SimpleDropdownNode } from "./components/SimpleDropdownNode";
import { SimpleTextNode } from "./components/SimpleTextNode";

import { pagePaths } from "@/configs/pagePaths";
import { WhatsAppLoginDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/WhatsAppLoginDialog.tsx";
import { AutomateCrmDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/AutomateCrmDialog";
import { QualifiedDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/QualifiedDialog.tsx";
import ConfigureAnalyzerDialog from "@/pages/dashboard/Subscriber/AiAgents/components/ConfigureAnalyzerDialog.tsx";
import { AutomateRecordDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/AutomateRecordDialog.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
// import { useGetConnectorChannelsQuery } from '@/store/api/connectorChannelApi';
// import { useGetTemplateAppsByTemplateQuery } from '@/store/api/templateAppApi';
import { useGenerateCustomerTokenMutation } from "@/store/api/integrationAppApi";
import {
	useCreateAgentNodeMutation,
	useGetAllNodesForAgentQuery,
	useUpdateAgentNodeMutation,
} from "@/store/api/agentNodeApi";
// import MapCrmModal from './components/MapCrmModal';
import { NODE_STATUS } from "@/helpers/constants";
import {
	useEvaluateLeadMutation,
	useGenerateCustomerIcpV2Mutation,
	useIndustryFlowV2Mutation,
	useKnowledgeFlowV2Mutation,
	useQualificationsFlowV2Mutation,
	type IcpData,
} from "@/store/api/aiApisViaBackend";
import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
// import WelcomeCanvasModal from "@/components/WelcomeCanvasModal";

// import InstructAgentForAgenticConversation from "@/components/InstructAgentForAgenticConversation";
import DeterministicStep2 from "@/components/DeterministicStep2";
import DeterministicStep3, { type QualificationFactor } from "@/components/DeterministicStep3";
import { DeterministicStep4 } from "@/components/DeterministicStep4";
import CustomizeChatModal from "@/components/CustomizeChatModal";
import WelcomeCanvasModal from "@/components/WelcomeCanvasModal";
import { SelectChatMethodDialog } from "./components/SelectChatMethodDialog";
import { RequestCustomApiDialog } from "./components/RequestCustomApiDialog";
import { useGetAiAgentQuery } from "@/store/api/aiAgentApi";
import { useGetTemplateQuery } from "@/store/api/templateApi";
import DeterministicStep1 from "@/components/DeterministicStep1";

const selectionType = "Person Profile";
// const selectionType = "Business Profile";

const WORKFLOW_STEPS = ["1. Market Definition", "2. Ideal Buyer", "3. Qualification Signals", "4. AI Engine"];

const AddAiAgentWorkFlow4Page = () => {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const templateId = new URLSearchParams(location.search).get("templateId")!;
	const { data: aiAgentDetail } = useGetAiAgentQuery(id!, { skip: !id });
	const { data: templateData } = useGetTemplateQuery(templateId, { skip: !templateId });
	const [generateToken, { isLoading: loadingToken }] = useGenerateCustomerTokenMutation();
	const [createAgentNode, { isLoading: creatingAgentNode }] = useCreateAgentNodeMutation();
	const [updateAgentNode] = useUpdateAgentNodeMutation();
	const [allIntegrationChannels, setAllIntegrationChannels] = useState<Integration[]>([]);
	const { refetch: getAllNodes, data: allAgentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });
	// const [modal, setModal] = useState<{ type?: ModalTypes; data?: any }>({});
	const [updatedPrompt, setUpdatedPrompt] = useState("");
	const [evaluateLead, { data: leadEvaluation, isLoading: evaluatingLead }] = useEvaluateLeadMutation();
	const [getUploadUrl] = useGetPresignedS3UrlMutation();

	// V2 Mutations
	const [industryFlowV2] = useIndustryFlowV2Mutation();
	const [generateCustomerIcpV2] = useGenerateCustomerIcpV2Mutation();
	const [qualificationsFlowV2] = useQualificationsFlowV2Mutation();
	const [knowledgeFlowV2] = useKnowledgeFlowV2Mutation();

	const [customerToken, setCustomerToken] = useState("");
	const [selectedCRM, setSelectedCRM] = useState("");
	const [crmActiveConnection, setCrmActiveConnection] = useState<any>(null);
	const [formDataNode2, setFormDataNode2] = useState<any>(null);
	const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(true);
	const [qualifiedData, setQualifiedData] = useState<{ link: string; note: string } | null>(null);
	const [showSuccess, setShowSuccess] = useState(false);
	const [qualificationContext, setQualificationContext] = useState<{
		industry?: string;
		subIndustry?: string;
		factors?: QualificationFactor[];
		icpData?: IcpData;
	}>({});

	const [selectedChannel, setSelectedChannel] = useState<string>("");
	const [channelError, setChannelError] = useState<string | null>(null);
	const [dialogStates, setDialogStates] = useState({
		// instructAgentForAgenticConversation: false,
		inputChannel: false,
		configure: false,
		crm: false,
		record: false,
		qualified: false,
		deployment: false,
		mapCrmData: false,
		deterministicStep1: false,
		deterministicStep2: false,
		deterministicStep3: false,
		deterministicStep4: false,
		deterministicStep5: false,
		customizeChatModal: false,
		selectChatMethod: false,
		requestCustomApi: false,
		customApiSuccess: false,
	});
	const [nodeStatus, setNodeStatus] = useState({
		// instructAgentForAgenticConversation: false,
		inputChannel: false,
		configure: false,
		crm: false,
		qualified: false,
		deployment: false,
		mapCrmData: false,
		deterministicStep1: false,
		deterministicStep2: false,
		deterministicStep3: false,
		deterministicStep4: false,
		deterministicStep5: false,
		customizeChatModal: false,
		selectChatMethod: false,
	});
	const nodeStatusRef = useRef(nodeStatus);
	const selectedChannelRef = useRef(selectedChannel);

	const fetchToken = useCallback(async (): Promise<string> => {
		const { token } = await generateToken({ customerId: id! }).unwrap();
		setCustomerToken(token);
		return token;
	}, [id]);

	const integrationApp = new IntegrationAppClient({ fetchToken });

	const [, setLoading] = useState<boolean>(true);

	const [nodes, setNodes] = useState<SimpleFlowNode[]>([
		{
			id: "0",
			type: "text",
			data: {
				label: "Select Chat Method",
				subLabel: "Choose communication channel.",
				status: NODE_STATUS.PENDING,
			},
		},
		{
			id: "1",
			type: "text",
			data: {
				label: "Instruct AI agent",
				subLabel: "Define how your agent responds.",
				status: NODE_STATUS.PENDING,
			},
		},
		{
			id: "2",
			type: "text",
			data: {
				label: "Connect Database",
				subLabel: "Link your customer database or use ours.",
				status: NODE_STATUS.PENDING,
			},
		},
		{
			id: "3",
			type: "text",
			data: {
				label: "Customize Chat",
				subLabel: "Personalize to visual look of your agent.",
				status: NODE_STATUS.PENDING,
			},
		},
		{
			id: "4",
			type: "text",
			data: {
				label: "Preview & Test",
				subLabel: "Try your setup before launch.",
				status: NODE_STATUS.PENDING,
			},
		},
		/* {
			id: "5",
			type: "text",
			data: { label: "Launch", status: NODE_STATUS.PENDING },
		}, */
	]);

	const edges: SimpleEdge[] = useMemo(
		() => [
			{ id: "e0-1", source: "0", target: "1" },
			{ id: "e1-2", source: "1", target: "2" },
			{ id: "e2-3", source: "2", target: "3" },
			{ id: "e3-4", source: "3", target: "4" },
			{ id: "e4-5", source: "4", target: "5" },
		],
		[]
	);

	function openOnly<T extends Record<string, boolean>>(
		setter: React.Dispatch<React.SetStateAction<T>>,
		key: keyof T
	) {
		setter((prev) =>
			Object.keys(prev).reduce((acc, k) => {
				(acc as any)[k] = k === (key as string);
				return acc;
			}, {} as T)
		);
	}

	const loadChannels = async () => {
		try {
			const { items } = await integrationApp.integrations.find({ limit: 50 });
			setAllIntegrationChannels(items);
		} catch (err) {
			console.error("Couldn’t load integrations", err);
		} finally {
			setLoading(false);
		}
	};

	const showSuccessMessage = () => {
		if (!showSuccess) {
			setShowSuccess(true);
		}
	};

	useEffect(() => {
		nodeStatusRef.current = nodeStatus;
	}, [nodeStatus]);

	useEffect(() => {
		selectedChannelRef.current = selectedChannel;
	}, [selectedChannel]);

	useEffect(() => {
		loadChannels();
	}, []);

	useEffect(() => {
		if (!allAgentNodes?.length) return;

		// marking completed modals as completed
		const completedModalFromApi = allAgentNodes.flatMap((n) => n.config?.nodeData?.completedModal || []);
		completedModalFromApi.forEach((modalType) => {
			if (modalType in nodeStatus) {
				handleDialogSubmit(modalType as keyof typeof nodeStatus);
			}
			// Fix: Map backward-compatible or different key names
			if (modalType === "instructAgentForAgenticConversation") {
				handleDialogSubmit("deterministicStep1");
			}
			if (modalType === "selectChatMethod") {
				handleDialogSubmit("selectChatMethod");
			}
		});

		const completedSteps = new Set<number>(allAgentNodes.map((n) => n.config?.nodeData?.completedNodeId));

		setNodes((nodes) =>
			nodes.map((node) => {
				const step = Number(node.id);
				return {
					...node,
					data: {
						...node.data,
						status: completedSteps.has(step)
							? NODE_STATUS.COMPLETED
							: step < 5 // logic might need adjustment if step 0 is not completed
								? NODE_STATUS.PENDING
								: undefined,
					},
				};
			})
		);

		allAgentNodes.forEach((apiNode) => {
			const nd = apiNode.config?.nodeData;
			if (!nd) return;

			switch (apiNode.nodeCatalog.key) {
				case "ai_qualify":
					if (nd.updatedPrompt) setUpdatedPrompt(nd.updatedPrompt);
					if (nd.formData) {
						setFormDataNode2({
							...nd.formData,
							knowledgeSourceFile:
								nd.formData.knowledgeSourceFile ?? (apiNode.config as any)?.knowledgeSourceFile,
						});
					}
					break;

				case "calendly_booking":
					if (nd.formData) setQualifiedData(nd.formData);
					break;

				default:
					break;
			}
		});
	}, [allAgentNodes]);

	// ---------- Helpers ----------
	const handleDialogSubmit = (key: keyof typeof nodeStatus) => {
		setNodeStatus((prev) => ({ ...prev, [key]: true }));
		setDialogStates((prev) => ({ ...prev, [key]: false }));
	};

	useEffect(() => {
		nodeStatusRef.current = nodeStatus;
	}, [nodeStatus]);

	useEffect(() => {
		selectedChannelRef.current = selectedChannel;
	}, [selectedChannel]);

	useEffect(() => {
		loadChannels();
	}, []);

	const openModalForNode = (node: SimpleFlowNode) => {
		const status = nodeStatusRef.current; // latest status

		switch (node.id) {
			case "0":
				setDialogStates((d) => ({ ...d, selectChatMethod: true }));
				break;

			case "1":
				if (!status.selectChatMethod) {
					toast.warning("Please complete the previous step before proceeding.");
					return;
				}
				setDialogStates((d) => ({ ...d, deterministicStep1: true }));
				break;

			case "2":
				if (!status.deterministicStep1) {
					toast.warning("Please complete the previous step before proceeding.");
					return;
				}
				setDialogStates((d) => ({ ...d, crm: true }));
				break;

			case "3":
				if (!status.crm) {
					toast.warning("Please complete the previous step before proceeding.");
					return;
				}
				setDialogStates((d) => ({ ...d, customizeChatModal: true }));
				break;

			case "4":
				if (!status.customizeChatModal) {
					toast.warning("Please complete the previous step before proceeding.");
					return;
				}
				navigate(pagePaths.aiAgent.deploy("add", 1, id!), { state: { useV2: true } });
				break;

			case "5":
				if (!status.qualified) {
					toast.warning("Please complete the previous step before proceeding.");
					return;
				}
				setDialogStates((d) => ({ ...d, deployment: true }));
				break;

			default:
				break;
		}
	};

	const getInitials = (name?: string): string => {
		if (!name || typeof name !== "string") return "M";
		const parts = name.trim().split(" ").filter(Boolean);
		return parts.map((p) => p[0].toUpperCase()).join("");
	};

	// console.log(dialogStates);

	return (
		<>
			{/* <div className="flex items-center pb-5">
				<h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4"> LeadLens </h2> */}
			{/* <div className="ml-auto">
					<button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
						<img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
					</button>
				</div> */}
			{/* </div> */}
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

			{loadingToken || creatingAgentNode || evaluatingLead ? (
				<div className="min-h-[400px] flex items-center justify-center">
					<SectionLazyLoader />
				</div>
			) : (
				<div className="canvas-area">
					<div className="absolute top-3 left-3 sm:top-4 sm:left-4 md:top-8 md:left-8 z-10 hidden sm:flex flex-col space-y-2">
						<span className="text-[12px] leading-[16px] text-gray-900 dark:text-white font-medium">
							Currently customizing the automation for:
						</span>
						<div className="bg-white border border-gray-300 dark:bg-gray-800 dark:border-gray-500 rounded-[8px] p-4 flex items-center">
							{/* <Avatar
								alt="Inbound Lead Qualifier"
								src="/"
								sx={{ width: 46, height: 46 }}
								className="!bg-[#7CD4FD] !text-[16px] font-bold !text-gray-900 border border-gray-200"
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
						<button
							onClick={() => setShowWelcomeModal(true)}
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

					{/* <div className="flex flex-col h-full justify-center flex-1 items-center relative z-1">
						<div className="w-full relative"> */}
					<SimpleDagCanvas
						nodes={nodes}
						edges={edges}
						onNodeClick={openModalForNode}
						renderNode={(n) =>
							n.type === "dropdown" ? (
								<SimpleDropdownNode
									label={n.data.label}
									value={n.data.value}
									channelOptions={n.data.channelOptions}
									onChange={n.data.onChange}
									status={n.data.status}
								/>
							) : (
								<SimpleTextNode
									label={n.data.label}
									subLabel={n.data.subLabel}
									status={n.data.status}
									showGuide={n.id === "1"}
								/>
							)
						}
					/>

					{showWelcomeModal && (
						<WelcomeCanvasModal
							open={showWelcomeModal}
							onClose={() => setShowWelcomeModal(false)}
							onPrimary={() => setShowWelcomeModal(false)}
						/>
					)}

					{showSuccess && (
						<div className="canvas-success">
							Update sucessfully saved
							<button className="icon-btn" onClick={() => setShowSuccess(false)}>
								<img src="/images/icons/cross-icon-2.svg" alt="" />
							</button>
						</div>
					)}
				</div>
			)}

			{/* DIALOGS */}
			<WhatsAppLoginDialog
				open={dialogStates.inputChannel}
				onClose={() => setDialogStates((d) => ({ ...d, inputChannel: false }))}
				onSubmit={() => handleDialogSubmit("inputChannel")}
			/>

			<ConfigureAnalyzerDialog
				open={dialogStates.configure}
				initialData={formDataNode2}
				onClose={() => setDialogStates((d) => ({ ...d, configure: false }))}
				onSubmit={async (prompt, formData) => {
					try {
						let fileUrl: string | undefined = formData.knowledgeSourceFile;
						if (formData.upload?.length) {
							const file: File | undefined = formData.upload?.[0];
							if (file) {
								const baseName = file.name.replace(/\.[^.]+$/, "");
								const ext = file.name.split(".").pop()!;

								const {
									data: { presignedUrl, publicUrl },
								} = await getUploadUrl({
									filename_frontend: baseName,
									extension: ext,
								}).unwrap();

								const uploadRes = await fetch(presignedUrl, {
									method: "PUT",
									headers: { "Content-Type": file.type },
									body: file,
								});
								if (!uploadRes.ok) throw new Error("File upload failed");

								fileUrl = publicUrl; // S3 public URL
							}
						}
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeCatalogKey: "ai_qualify",
							nodeOrder: 2,
							isActive: true,
							config: {
								prompt,
								formData,
								knowledgeSourceFile: fileUrl,
								nodeData: {
									completedModal: ["configure"],
									completedNodeId: 2,
									updatedPrompt: prompt,
									formData: {
										...formData,
										knowledgeSourceFile: fileUrl,
									},
								},
							},
						};
						setUpdatedPrompt(prompt);
						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "ai_qualify");
						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}
						await getAllNodes().unwrap();
						handleDialogSubmit("configure");
						showSuccessMessage();
					} catch (error) {
						console.error("❌ Error on submit:", error);
					}
				}}
			/>

			<AutomateCrmDialog
				options={[
					...allIntegrationChannels
						.filter((ac) => !!["hubspot", "salesforce", "zoho-crm", "pipedrive"].includes(ac.key))
						.map((ch) => ({
							id: ch.id,
							value: ch.key,
							label: ch.name,
							img: typeof ch.logoUri === "string" ? ch.logoUri : "",
						})),
				]}
				open={dialogStates.crm}
				onClose={() => setDialogStates((d) => ({ ...d, crm: false }))}
				onSubmit={async (crmId) => {
					if (crmId === "no-crm") {
						try {
							const nodePayload = {
								templateId,
								agentId: id!,
								nodeOrder: 2,
								isActive: true,
								nodeCatalogKey: "inbound_lead_qualifier_connect_database",
								config: {
									active: undefined as any,
									selectedCRM: "no-crm",
									nodeData: {
										selectedCRM: "no-crm",
										completedModal: ["crm"],
										completedNodeId: 2,
										active: undefined as any,
									},
								},
							};
							const existing = allAgentNodes?.find(
								(n) => n.nodeCatalog.key === "inbound_lead_qualifier_connect_database"
							);
							if (existing) {
								await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
							} else {
								await createAgentNode(nodePayload).unwrap();
							}
							await getAllNodes().unwrap();
							setSelectedCRM("no-crm");
							handleDialogSubmit("crm");
							showSuccessMessage();
							handleDialogSubmit("mapCrmData");
						} catch (err) {
							console.error("Failed to proceed with No CRM:", err);
						}
						return;
					}

					handleDialogSubmit("crm");
					await integrationApp.integration(crmId).open({
						onClose: async () => {
							console.log("Integration UI closed");
							try {
								const conns = await integrationApp.connections.find({ integrationId: crmId });
								const active = conns.items.find((c) => !c.disconnected);
								if (active) {
									try {
										const nodePayload = {
											templateId,
											agentId: id!,
											nodeOrder: 2,
											isActive: true,
											nodeCatalogKey: "inbound_lead_qualifier_connect_database", //"key": "inbound_lead_qualifier_connect_database",
											config: {
												active,
												selectedCRM: active.integration?.key || "",
												nodeData: {
													selectedCRM: active.integration?.key || "",
													completedModal: ["mapCrmData"],
													completedNodeId: 2,
													active,
												},
											},
										};
										const existing = allAgentNodes?.find(
											(n) => n.nodeCatalog.key === "inbound_lead_qualifier_connect_database"
										);
										if (existing) {
											await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
										} else {
											await createAgentNode(nodePayload).unwrap();
										}
										await getAllNodes().unwrap();
										showSuccessMessage();
										setCrmActiveConnection(active);
										await evaluateLead({ prompt: updatedPrompt }).unwrap();
										setSelectedCRM(active.integration?.key || "");
										const { token } = await generateToken({ customerId: id! }).unwrap();
										setCustomerToken(token);
										setDialogStates((d) => ({ ...d, mapCrmData: true }));
									} catch (err) {
										console.error("❌ Failed to create agent node:", err);
									}
								}
								console.log("{ active, conns }:", { active, conns });
							} catch (err) {
								console.error("Failed to fetch Gmail config:", err);
							}
						},
					});
				}}
			/>

			<QualifiedDialog
				open={dialogStates.qualified}
				onClose={() => setDialogStates((d) => ({ ...d, qualified: false }))}
				initialData={qualifiedData}
				onSubmit={async (formData) => {
					try {
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 4,
							isActive: true,
							nodeCatalogKey: "calendly_booking",
							config: {
								calendlyLink: formData.link,
								tailorNoteForICP: formData.note,
								formData,
								nodeData: {
									completedModal: ["qualified"],
									completedNodeId: 4,
									formData,
								},
							},
						};

						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "calendly_booking");
						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}
						setQualifiedData(formData);
						await getAllNodes().unwrap();
						handleDialogSubmit("qualified");
						showSuccessMessage();
					} catch (err) {
						console.error("❌ Failed to create qualified‐node:", err);
					}
				}}
			/>

			<AutomateRecordDialog
				open={dialogStates.record}
				onClose={() => setDialogStates((d) => ({ ...d, record: false }))}
				onSubmit={() => setDialogStates((d) => ({ ...d, record: false }))}
				lead={{
					name: "John Doe",
					sourceChannel: "WhatsApp",
					qualificationScore: 30,
					identifier: "+1 888 222 9999",
					summary: "",
				}}
			/>

			{dialogStates.mapCrmData && leadEvaluation?.lead_data && (
				<MapCrmModal1
					customerToken={customerToken}
					selectedCRM={selectedCRM}
					open={dialogStates.mapCrmData}
					onClose={() => {}}
					onSubmit={async (mapping) => {
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 2,
							isActive: true,
							nodeCatalogKey: "inbound_lead_qualifier_connect_database", //"key": "inbound_lead_qualifier_connect_database",
							config: {
								active: crmActiveConnection,
								mapping,
								selectedCRM,
								selectionType,
								nodeData: {
									completedModal: ["mapCrmData", "crm"],
									completedNodeId: 2,
									mapping,
									active: crmActiveConnection,
									selectionType,
								},
							},
						};
						const existing = allAgentNodes?.find(
							(n) => n.nodeCatalog.key === "inbound_lead_qualifier_connect_database"
						);
						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
							await getAllNodes().unwrap();
							showSuccessMessage();
						}
						handleDialogSubmit("mapCrmData");
					}}
					selectionType={selectionType}
					data={leadEvaluation.lead_data}
				/>
			)}
			{/* <WelcomeCanvasModal
				open={showWelcomeModal}
				onClose={() => setShowWelcomeModal(false)}
				onPrimary={() => setShowWelcomeModal(false)}
			/> */}

			{/* <InstructAgentForAgenticConversation
				open={dialogStates?.instructAgentForAgenticConversation}
				onClose={() => setDialogStates((d) => ({ ...d, instructAgentForAgenticConversation: false }))}
				onNext={() => openOnly(setDialogStates, "deterministicStep1")}
				previousConversation={
					allAgentNodes?.find((n) => n.nodeCatalog?.key === "inbound_lead_qualifier_ai_instruction")?.config
						?.conversation_flow ?? undefined
				}
				stepLabels={WORKFLOW_STEPS}
				currentStepIndex={0}
			/> */}

			<DeterministicStep1
				customMutationFn={industryFlowV2}
				open={dialogStates?.deterministicStep1}
				onClose={() => setDialogStates((d) => ({ ...d, deterministicStep1: false }))}
				onNext={() => openOnly(setDialogStates, "deterministicStep2")}
				onIndustryResolved={(ind, subInd) => setQualificationContext({ industry: ind, subIndustry: subInd })}
				previousIndustry={
					allAgentNodes?.find((n) => n.nodeCatalog?.key === "inbound_lead_qualifier_ai_instruction")?.config
						?.industry_flow ?? undefined
				}
				stepLabels={WORKFLOW_STEPS}
				currentStepIndex={0}
			/>

			<SelectChatMethodDialog
				open={dialogStates.selectChatMethod}
				onClose={() => setDialogStates((d) => ({ ...d, selectChatMethod: false }))}
				initialValue={selectedChannel}
				onSubmit={async (method) => {
					if (method === "embedded_chatbot") {
						// Logic for embedded chatbot: Just mark as complete and save
						try {
							const nodePayload = {
								templateId,
								agentId: id!,
								nodeOrder: 0,
								isActive: true,
								nodeCatalogKey: "select_channel",
								config: {
									nodeData: {
										completedModal: ["selectChatMethod"],
										completedNodeId: 0,
										selectedChannel: method,
									},
								},
							};

							const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "select_channel");
							if (existing) {
								await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
							} else {
								await createAgentNode(nodePayload).unwrap();
							}

							setSelectedChannel(method);
							handleDialogSubmit("selectChatMethod");
							showSuccessMessage();
							await getAllNodes().unwrap();
						} catch (error) {
							console.error("Failed to save channel selection:", error);
							toast.error("Failed to save selection.");
						}
					} else if (method === "email_conversation") {
						// Logic for Email/Gmail
						try {
							// Close the selection dialog first
							setDialogStates((d) => ({ ...d, selectChatMethod: false }));

							// Find 'gmail' integration
							const gmailIntegration = allIntegrationChannels.find((i) => i.key === "gmail");
							if (!gmailIntegration) {
								toast.error("Gmail integration not found.");
								return;
							}

							// Open integration-app modal
							await integrationApp.integration(gmailIntegration.id).open({
								onClose: async () => {
									console.log("Integration UI closed");
									try {
										const conns = await integrationApp.connections.find({
											integrationId: gmailIntegration.id,
										});
										const active = conns.items.find((c) => !c.disconnected);

										if (active) {
											// Save the node state
											const nodePayload = {
												templateId,
												agentId: id!,
												nodeOrder: 0,
												isActive: true,
												nodeCatalogKey: "select_channel",
												config: {
													active, // Store active connection details
													nodeData: {
														completedModal: ["selectChatMethod"],
														completedNodeId: 0,
														selectedChannel: method,
														active,
													},
												},
											};

											const existing = allAgentNodes?.find(
												(n) => n.nodeCatalog.key === "select_channel"
											);
											if (existing) {
												await updateAgentNode({
													id: existing.id,
													changes: nodePayload,
												}).unwrap();
											} else {
												await createAgentNode(nodePayload).unwrap();
											}

											setSelectedChannel(method);
											// Update local state to reflect completion
											setNodeStatus((prev) => ({ ...prev, selectChatMethod: true }));
											showSuccessMessage();
											await getAllNodes().unwrap();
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
						setDialogStates((d) => ({ ...d, selectChatMethod: false, requestCustomApi: true }));
					}
				}}
			/>

			<RequestCustomApiDialog
				open={dialogStates.requestCustomApi}
				onClose={() => setDialogStates((d) => ({ ...d, requestCustomApi: false }))}
				onBack={() => setDialogStates((d) => ({ ...d, requestCustomApi: false, selectChatMethod: true }))}
				onSubmit={async (data) => {
					// Save using the same nodePayload structure
					try {
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 0,
							isActive: true,
							nodeCatalogKey: "select_channel",
							config: {
								formData: data,
								nodeData: {
									completedModal: ["selectChatMethod"],
									completedNodeId: 0,
									selectedChannel: "custom_api",
									formData: data,
								},
							},
						};

						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "select_channel");
						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}

						setSelectedChannel("custom_api");
						setNodeStatus((prev) => ({ ...prev, selectChatMethod: true }));
						await getAllNodes().unwrap();

						setDialogStates((d) => ({ ...d, requestCustomApi: false, customApiSuccess: true }));
					} catch (error) {
						console.error("Failed to save custom request:", error);
						toast.error("Failed to submit request.");
					}
				}}
			/>

			<Dialog
				open={dialogStates.customApiSuccess}
				onClose={() => setDialogStates((d) => ({ ...d, customApiSuccess: false }))}
				PaperProps={{
					sx: { borderRadius: "12px", padding: "24px", maxWidth: "400px", textAlign: "center" },
				}}
			>
				<div className="flex flex-col items-center">
					<div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center mb-4 border-2 border-purple-100">
						<img
							src="/images/icons/check-circle.svg"
							alt="Success"
							className="w-8 h-8 text-purple-600"
							style={{
								filter: "brightness(0) saturate(100%) invert(31%) sepia(94%) saturate(1354%) hue-rotate(245deg) brightness(89%) contrast(92%)",
							}}
						/>
					</div>
					<h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Request Sent Successfully</h3>
					<p className="text-gray-500 text-sm mb-6">
						We’ve received your request and our team will be in touch soon. You’re welcome to create a new
						agent and keep building while you wait.
					</p>
					<div className="flex gap-3 w-full">
						<button
							className="flex-1 py-2 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
							onClick={() => setDialogStates((d) => ({ ...d, customApiSuccess: false }))}
						>
							Cancel
						</button>
						<button
							className="flex-1 py-2 px-4 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
							onClick={() => setDialogStates((d) => ({ ...d, customApiSuccess: false }))}
						>
							Continue
						</button>
					</div>
				</div>
			</Dialog>

			<DeterministicStep2
				customMutationFn={generateCustomerIcpV2}
				open={dialogStates?.deterministicStep2}
				onClose={() => setDialogStates((d) => ({ ...d, deterministicStep2: false }))}
				onNextStep={(icpData) => {
					setQualificationContext((prev) => ({ ...prev, icpData }));
					openOnly(setDialogStates, "deterministicStep3");
				}}
				onBack={() => openOnly(setDialogStates, "deterministicStep1")}
				industry={qualificationContext.industry}
				subIndustry={qualificationContext.subIndustry}
				previousData={
					allAgentNodes?.find((n) => n.nodeCatalog?.key === "inbound_lead_qualifier_ai_instruction")?.config
						?.generate_customer_icp?.final_icp_data ?? undefined
				}
				stepLabels={WORKFLOW_STEPS}
				currentStepIndex={1}
			/>

			<DeterministicStep3
				skipFinalSubmission={true}
				hideAdjustRegenerate={true}
				customMutationFn={qualificationsFlowV2}
				open={dialogStates?.deterministicStep3}
				// open={true}
				onClose={() => setDialogStates((d) => ({ ...d, deterministicStep3: false }))}
				onNextStep={() => openOnly(setDialogStates, "deterministicStep4")}
				onBack={() => openOnly(setDialogStates, "deterministicStep2")}
				industry={qualificationContext.industry}
				subIndustry={qualificationContext.subIndustry}
				icpData={qualificationContext.icpData}
				onFactorsResolved={(factors) => setQualificationContext((prev) => ({ ...prev, factors }))}
				previousData={
					allAgentNodes?.find((n) => n.nodeCatalog?.key === "inbound_lead_qualifier_ai_instruction")?.config
						?.qualifications_flow ?? undefined
				}
				stepLabels={WORKFLOW_STEPS}
				currentStepIndex={2}
			/>

			<DeterministicStep4
				customMutationFn={knowledgeFlowV2}
				// open={true}
				// open={dialogStates?.deterministicStep5}
				open={dialogStates?.deterministicStep4}
				// onClose={() => setDialogStates((d) => ({ ...d, deterministicStep5: false }))}
				onClose={() => setDialogStates((d) => ({ ...d, deterministicStep4: false }))}
				onBack={() => openOnly(setDialogStates, "deterministicStep3")}
				industry={qualificationContext.industry}
				subIndustry={qualificationContext.subIndustry}
				stepLabels={WORKFLOW_STEPS}
				currentStepIndex={3}
				onNextStep={async () => {
					const FLOW_CATALOG_KEY = "inbound_lead_qualifier_ai_instruction";
					// setDialogStates((d) => ({ ...d, deterministicStep5: false }));
					setDialogStates((d) => ({ ...d, deterministicStep4: false }));
					const refetched = await getAllNodes().unwrap();
					showSuccessMessage();
					const node1 = refetched?.find((n) => n.nodeOrder == 1);
					if (node1?.config?.knowledge_flow?.continue_chat) {
						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 1,
							isActive: true,
							nodeCatalogKey: FLOW_CATALOG_KEY,
							config: {
								...node1?.config,
								nodeData: {
									completedModal: ["instructAgentForAgenticConversation"],
									completedNodeId: 1,
								},
							},
						};
						const existing = refetched?.find((n) => n.nodeCatalog.key === FLOW_CATALOG_KEY);
						if (existing) {
							await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
						} else {
							await createAgentNode(nodePayload).unwrap();
						}
						await getAllNodes().unwrap();
						showSuccessMessage();
					}
				}}
				previousData={
					allAgentNodes?.find((n) => n.nodeCatalog?.key === "inbound_lead_qualifier_ai_instruction")?.config
						?.knowledge_flow ?? undefined
				}
			/>

			<CustomizeChatModal
				open={dialogStates?.customizeChatModal}
				onClose={() => setDialogStates((d) => ({ ...d, customizeChatModal: false }))}
				onSubmit={async (chatBotConfig) => {
					const CUSTOMIZE_CHAT_NODE_KEY = "inbound_lead_qualifier_customize_chat";
					const CUSTOMIZE_CHAT_NODE_ORDER = 3;
					// is there an existing node?
					const existing = (allAgentNodes ?? []).find(
						(n) =>
							n?.nodeCatalog?.key === CUSTOMIZE_CHAT_NODE_KEY &&
							n?.nodeOrder === CUSTOMIZE_CHAT_NODE_ORDER
					);

					const base = {
						templateId,
						agentId: id!,
						nodeOrder: CUSTOMIZE_CHAT_NODE_ORDER,
						isActive: true,
						nodeCatalogKey: CUSTOMIZE_CHAT_NODE_KEY,
						config: {
							chatBotConfig,
							nodeData: {
								chatBotConfig,
								completedModal: ["customizeChatModal"],
								completedNodeId: CUSTOMIZE_CHAT_NODE_ORDER,
							},
						},
					};

					if (existing) {
						await updateAgentNode({ id: existing.id, changes: base }).unwrap(); // iUpdateAgentNodeRequest
					} else {
						await createAgentNode(base).unwrap(); // iCreateAgentNodeRequest
					}

					await getAllNodes(); // refresh UI state
					showSuccessMessage();
					// close modal & mark status in your local UI
					setDialogStates((s) => ({ ...s, customizeChatModal: false }));
					// optionally mark some step as completed in your local UI
					setNodeStatus((s) => ({ ...s, deterministicStep5: true }));
				}}
			/>
		</>
	);
};

export default AddAiAgentWorkFlow4Page;
