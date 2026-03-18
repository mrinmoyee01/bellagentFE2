import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { applyNodeChanges, ReactFlowProvider } from "@xyflow/react";
import type { Node } from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import "intro.js/introjs.css";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";
import { Avatar } from "@mui/material";

import { PasteLinkModal } from "./components/PasteLinkModal";
import UploadGoogleSheet from "./components/UploadGoogleSheet";
import LoadsProspectsSelectionModal from "./components/LoadsProspectsSelectionModal";

import { MannualEntryModal } from "./components/MannualEntryModal";
import ColumnMappingModal from "@/components/ColumnMappingModal";

import { DagEngineCore } from "@/pages/dashboard/Subscriber/AiAgents/components/DagEngineCore.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import {
	useCreateAgentNodeMutation,
	useGetAllNodesForAgentQuery,
	useUpdateAgentNodeMutation,
} from "@/store/api/agentNodeApi";
import { NODE_STATUS } from "@/helpers/constants";
import { useGetAiAgentQuery } from "@/store/api/aiAgentApi";
import { useGetTemplateQuery } from "@/store/api/templateApi";
import {
	useCheckProfileExtractStatusMutation,
	useCheckScoreStatusMutation,
	type ScoreHeader,
} from "@/store/api/aiApis";

import ProfilePilotStep1 from "@/components/ProfilePilotStep1";
import type { QualificationFactor } from "@/components/ProfilePilotStep3";
import ProfilepilotStep3 from "@/components/ProfilePilotStep3";
import ProfilepilotStep2 from "@/components/ProfilePilotStep2";
import type { IcpData } from "@/store/api/aiApisViaBackend";
import ViewResultsModal from "@/components/ViewResultsModal";
import { pagePaths } from "@/configs/pagePaths";
import GetDataProcessingLoaderModal from "./components/GetDataProcessingLoaderModal";
import { useGenerateCustomerTokenMutation } from "@/store/api/integrationAppApi";
import { Connection, IntegrationAppClient, type Integration } from "@integration-app/sdk";
import { AutomateCrmDialog } from "./components/AutomateCrmDialog";
import MapCrmModal3 from "./components/MapCrmModal3";
import SyncFilterModal, { type SyncFilterValue } from "./components/SyncFilterModal";
import NoDataFoundDialog from "./components/NoDataFoundDialog";
// import MapCrmModal1 from "./components/MapCrmModal1";
// import MapCrmModal1 from "./components/MapCrmModal1";

const NODE_CATELOG1 = "template_3_loads_prospects";
const NODE_CATELOG2 = "template_3_chat_with_ai";
const NODE_CATELOG3 = "template_3_view_results";
const NODE_CATELOG4 = "template_3_sync_to_crm";

const ALL_MODAL_TYPES = {
	LOAD_PROSPECTS_SELECTION: "LOAD_PROSPECTS_SELECTION",
	COLUMN_MAPPING: "COLUMN_MAPPING",

	PASTE_LINK: "PASTE_LINK",
	MANNUAL_ENTRY: "MANNUAL_ENTRY",
	UPLOAD_GOOGLE_SHEET: "UPLOAD_GOOGLE_SHEET",

	VIEW_RESULTS: "VIEW_RESULTS",

	SYNC_CRM: "SYNC_CRM",
	SYNC_FILTER: "SYNC_FILTER",
	MAP_WITH_CRM: "MAP_WITH_CRM",

	PROGRESS_LOADER: "PROGRESS_LOADER",
	NO_DATA_FOUND: "NO_DATA_FOUND",
} as const;

const WORKFLOW_STEPS = ["1. Industry", "2. Customer", "3. Scoring"]; // Define steps

export type ModalTypes = (typeof ALL_MODAL_TYPES)[keyof typeof ALL_MODAL_TYPES];

// -----------------------------
// API Types
// -----------------------------

export type ExtractTaskStatus = "queued" | "processing" | "completed" | "failed";

export interface ExtractedField {
	key: string;
	value: string;
	label: string;
}

export type ExtractedRow = ExtractedField[];
export type ExtractedDataPayload = ExtractedRow[]; // array of rows

export interface ExtractProfilesStatusData {
	status: ExtractTaskStatus;
	progress: number; // 0-100
	processed_batches: number;
	total_batches: number;
	data: ExtractedDataPayload; // IMPORTANT: this is what we will persist into node.config.data
}

export interface ExtractProfilesStatusResponse {
	success: boolean;
	message: string;
	data: ExtractProfilesStatusData;
}

export interface ExtractProfilesStatus {
	raw?: {
		data: ExtractedDataPayload;
		status: string;
		progress: number;
		total_batches?: number;
		processed_batches?: number;
	};
	status: string;
	profiles?: ExtractedDataPayload; // matches "profiles" in root of status response
	progress?: number;
	taskId?: string;
	updatedAt?: string;
	[key: string]: any; // safer handling for extra props
}

export interface NodeData {
	sourceModal?: string;
	completedModal?: string[];
	completedNodeId?: number;
	profiles?: ExtractedDataPayload;
	status?: string;
	taskId?: string;
	progress?: number;
	updatedAt?: string;
	mapping?: Record<string, string>;
	syncFilter?: SyncFilterValue | null;
	selectedCRM?: string;
	active?: any; // Keep specific any if unsure about structure, or refine later
}

export interface AgentNodeConfig {
	link?: string;
	prompt?: string;
	nodeData?: NodeData;
	isRunTimeProcess?: boolean;
	aiExtractProfilesResponse?: {
		message: string;
		task_id: string;
		status_endpoint: string; // e.g. "/extract-profiles/status/..."
		status_endpoint_full?: string; // optional convenience
	};
	// Added data field
	data?: ExtractedDataPayload;

	// New field matching API response
	extractProfilesStatus?: ExtractProfilesStatus;

	// For node 2 (Selection/Criteria) and 3 (Scoring)
	industry_flow_profile?: {
		messages: any[]; // Refine if message structure is known
		final_result: string;
		continue_chat: boolean;
	};
	generate_customer_icp_profile?: {
		final_icp_data: IcpData;
	};
	qualifications_flow_profile?: any; // Refine based on actual data

	// Scoring related
	aiScoreDatasetResponse?: {
		job_id: string;
		headers?: Header[];
		results?: any[];
		progress?: number;
		total?: number;
	};
	nodeRunId?: string;
	flowRunId?: string;

	// CRM related
	crm?: string;
	crmData?: Connection;
	mapping?: Record<string, string>;
	CustomerToken?: string;
	profiles?: any[]; // This might be different from ExtractedDataPayload if transformed
	syncFilter?: SyncFilterValue | null;

	// Manual entry
	manual_entry?: any;

	// Request payloads sometimes present in config
	extractProfilesRequest?: {
		link: string;
		prompt: string;
	};

	[key: string]: any; // Allow other props for flexibility but encourage strictly typed props above
}

interface AgentNode {
	id: string;
	nodeOrder: number;
	nodeCatalog: {
		key: string;
	};
	config: AgentNodeConfig;
}

interface Header {
	key: string;
}

const AddAiAgentWorkFlow3Page = () => {
	const { id } = useParams<{ id: string }>();
	const location = useLocation();
	const navigate = useNavigate();

	const templateId = new URLSearchParams(location.search).get("templateId")!;
	const { data: aiAgentDetail } = useGetAiAgentQuery(id!, { skip: !id });
	const { data: templateData } = useGetTemplateQuery(templateId, { skip: !templateId });

	const [createAgentNode, { isLoading: creatingAgentNode }] = useCreateAgentNodeMutation();
	const [updateAgentNode] = useUpdateAgentNodeMutation();
	const { refetch: getAllNodes, data: allAgentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });

	const [completedModals, setCompletedModals] = useState<{ [K in ModalTypes]?: boolean }>({});

	const [flowRunId, setFlowRunId] = useState("");
	const [nodeRunId, setNodeRunId] = useState("");

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [_taskId, setTaskId] = useState<string | null>(null);
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [jobIdState, setJobIdState] = useState<string | null>(() => localStorage.getItem("template3:jobId"));

	const [taskProgress, setTaskProgress] = useState<number>(0);
	// const [scoreResults, setScoreResults] = useState<any[]>([]);
	// const [scoreJobId, setScoreJobId] = useState<string | null>(null);

	const [modal, setModal] = useState<{ type?: ModalTypes; data?: any }>({});
	const [showCanvasModal, setShowCanvasModal] = useState(true);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const modalStatusRef = useRef(completedModals);
	const flowRunIdRef = useRef(flowRunId);

	const resetType = location.state?.resetType; // "linkedin-reset"
	// const isEdit = location.pathname.includes("/edit");
	const isEdit = location.pathname.includes("/edit");
	const [checkProfileExtractStatus] = useCheckProfileExtractStatusMutation();
	const [checkScoreStatus] = useCheckScoreStatusMutation();

	const [columnMappingData, setColumnMappingData] = useState<ExtractedDataPayload>([]);
	const [reviewListData, setReviewListData] = useState<any[][]>([]);
	const [headersData, setHeadersData] = useState<ScoreHeader[]>([]);

	const [tableHeaders, setTableHeaders] = useState<string[]>([]);
	const [isExtractPolling, setIsExtractPolling] = useState(false);
	const stopExtractPollingRef = useRef(false);
	const extractPollingRef = useRef(false);

	const scorePollingRef = useRef(false);
	// const [isScorePolling, setIsScorePolling] = useState(false);

	const [dialogStates, setDialogStates] = useState({
		deterministicStep1: false,
		deterministicStep2: false,
		deterministicStep3: false,
	});

	const [qualificationContext, setQualificationContext] = useState<{
		industry?: string;
		subIndustry?: string;
		factors?: QualificationFactor[];
		icpData?: IcpData;
		strong_qualified_lead?: { factor_name: string; example: string }[];
		poor_fit_lead?: { factor_name: string; example: string }[];
	}>({});

	// for crm

	const [customerToken, setCustomerToken] = useState("");
	const [selectedCRM, setSelectedCRM] = useState("");
	const [crmData, setCrmData] = useState<Connection | undefined>();
	const [, setMapping] = useState<any>([]);
	const [allIntegrationChannels, setAllIntegrationChannels] = useState<Integration[]>([]);
	const [syncFilterData, setSyncFilterData] = useState<SyncFilterValue | null>(null);
	const columnMappingDataRef = useRef<ExtractedDataPayload>([]);
	const allAgentNodesRef = useRef<AgentNode[]>([]);

	const [generateToken] = useGenerateCustomerTokenMutation();

	const fetchToken = async () => {
		const { token } = await generateToken({ customerId: id! }).unwrap();
		setCustomerToken(token);
		return token;
	};

	const integrationApp = new IntegrationAppClient({ fetchToken });

	// 🔥 1️⃣ Route change  polling stop
	useEffect(() => {
		extractPollingRef.current = false;
		stopExtractPollingRef.current = true;
		setIsExtractPolling(false);
	}, [location.pathname]);

	// 🔥 2️⃣ Component unmount  polling stop
	useEffect(() => {
		return () => {
			extractPollingRef.current = false;
			stopExtractPollingRef.current = true;
		};
	}, []);

	useEffect(() => {
		if (allAgentNodes) {
			allAgentNodesRef.current = allAgentNodes;
		}
	}, [allAgentNodes]);

	useEffect(() => {
		modalStatusRef.current = completedModals;
	}, [completedModals]);

	useEffect(() => {
		flowRunIdRef.current = flowRunId;
	}, [flowRunId]);

	// Update node statuses from backend nodes (keeps node visuals in-sync)
	useEffect(() => {
		if (!allAgentNodes?.length) return;

		const completedSteps = new Set<number>(
			allAgentNodes.map((n) => Number(n.config?.nodeData?.completedNodeId)).filter(Boolean)
		);

		// Re-hydrate completed modals from backend response
		const completedFromApi = allAgentNodes.flatMap((n) => n.config?.nodeData?.completedModal || []);
		setCompletedModals((prev) => {
			const next = { ...prev };
			completedFromApi.forEach((modalType) => {
				next[modalType as keyof typeof next] = true;
			});
			return next;
		});

		// Restore columnMappingData / profile data from Node 1 (Loads Prospects)
		const node1 = allAgentNodes.find((n) => n.nodeOrder === 1 || n.nodeCatalog.key === NODE_CATELOG1);
		if (node1) {
			// Check various places where data might be stored
			// 1. config.data (set in some flows)
			// 2. config.nodeData.profiles (from API response status)
			// 3. config.extractProfilesStatus.profiles (correct path from API)
			// 4. config.extractProfilesStatus.data (legacy/fallback)

			const profiles =
				node1.config?.data ||
				node1.config?.nodeData?.profiles ||
				node1.config?.extractProfilesStatus?.profiles ||
				(node1.config?.extractProfilesStatus as any)?.data;

			if (profiles && Array.isArray(profiles) && profiles.length > 0) {
				setColumnMappingData(profiles as ExtractedDataPayload);
				columnMappingDataRef.current = profiles as ExtractedDataPayload;
			}
		}

		setNodes((prev) =>
			prev.map((node) => {
				const step = Number(node.id);

				return {
					...node,
					data: {
						...node.data,
						status: completedSteps.has(step) ? NODE_STATUS.COMPLETED : NODE_STATUS.PENDING,
					},
				};
			})
		);
		// NOTE: intentionally do NOT auto-open source modal on reload.
		// That behavior caused modals to re-open after page reloads.
	}, [allAgentNodes, resetType]);

	// Restore reviewListData from nodes if available
	useEffect(() => {
		if (allAgentNodes && (!reviewListData || (Array.isArray(reviewListData) && reviewListData.length === 0))) {
			// Find the node that contains the score results (usually NODE_CATELOG3 or with nodeOrder 2)
			const scoreNode = allAgentNodes.find((n) => n.nodeCatalog.key === NODE_CATELOG3 || n.nodeOrder === 3);
			const savedResponse = scoreNode?.config?.aiScoreDatasetResponse;
			if (savedResponse?.merged_results) {
				setReviewListData(savedResponse.merged_results);
			}
			if (savedResponse?.headers) {
				setHeadersData(savedResponse.headers);
			}
			if (savedResponse?.progress) {
				setTaskProgress(savedResponse.progress);
			}
		}
	}, [allAgentNodes, reviewListData]);

	useEffect(() => {
		if (columnMappingData.length > 0) {
			const newHeaders = extractHeadersFromRows(columnMappingData);
			setTableHeaders(newHeaders);
		}
	}, [columnMappingData]);

	// Nodes definition (kept same as requested)
	const [nodes, setNodes] = useState<Node[]>([
		{
			id: "1",
			type: "textNode",
			position: { x: 0, y: 200 },
			data: {
				label: "Loads Prospects",
				subtitle: "Upload or paste your lead list to clean, standardize, and preview your data.",
				text: "",
				disabled: false,
				onThreeDots: () => {
					if (isEdit) {
						toast.warning("Editable only at creation time");
						return;
					}
					const node1 = allAgentNodesRef.current?.find((n) => n.nodeOrder === 1);

					const isNode1Completed = node1?.config?.nodeData?.completedNodeId === 1;

					// 🔄 1️⃣ If polling is still running → open Column Mapping
					if (extractPollingRef.current || isExtractPolling) {
						setModal({ type: ALL_MODAL_TYPES.COLUMN_MAPPING });
						return;
					}

					// 🟢 2️⃣ If extraction is completed → behave like original flow
					if (isNode1Completed) {
						setModal({ type: ALL_MODAL_TYPES.LOAD_PROSPECTS_SELECTION });
						return;
					}

					// 🆕 3️⃣ If not started yet
					setModal({ type: ALL_MODAL_TYPES.LOAD_PROSPECTS_SELECTION });
				},
				status: NODE_STATUS.PENDING,
			},
		},
		{
			id: "2",
			type: "textNode",
			position: { x: 280, y: 200 },
			data: {
				label: "Build Your Criteria",
				subtitle: "Define your ICP and scoring rules so we can prioritize the best-fit prospects.",
				text: "",

				onThreeDots: () => {
					if (isEdit) {
						toast.warning("Editable only at creation time");
						return;
					}

					const node1 = allAgentNodesRef.current?.find((n) => n.nodeOrder === 1);

					// 1️⃣ Node1 never created
					if (!node1) {
						toast.warning("Please complete previous steps before proceeding.");
						return;
					}

					const isNode1Completed = Number(node1?.config?.nodeData?.completedNodeId) === 1;

					// 🔥 2️⃣ If polling still running
					if (extractPollingRef.current) {
						toast.info("Lead extraction is still in progress. Please wait until processing completes.");
						return;
					}

					// 🔥 3️⃣ If not completed yet
					if (!isNode1Completed) {
						toast.warning("Please complete Load Prospects step first.");
						return;
					}

					// ✅ 4️⃣ Safe to open step 2
					setDialogStates((d) => ({ ...d, deterministicStep1: true }));

					// if (columnMappingDataRef.current.length > 0) {
					// 	// instead of toast → open DeterministicStep1
					// 	setDialogStates((d) => ({ ...d, deterministicStep1: true }));
					// } else {
					// 	toast.warning("Please complete previous steps before proceeding.");
					// 	// toast.warning("Please complete Column Mapping or Upload first.");
					// }
				},
				status: NODE_STATUS.PENDING,
			},
		},
		{
			id: "3",
			type: "textNode",
			position: { x: 560, y: 200 },
			data: {
				label: "View Results",
				subtitle: "Review scores, Ideal Customer Status, and summaries—then download the cleaned list",
				text: "",
				onThreeDots: () => {
					if (isEdit) {
						toast.warning("Editable only at creation time");
						return;
					}
					const nodes = allAgentNodesRef.current;
					if (!nodes || nodes.length === 0) {
						toast.warning("Please complete previous steps before proceeding.");
						return;
					}
					const isNode2Completed = nodes.some(
						(n) => n.nodeOrder === 2 && n.nodeCatalog.key === NODE_CATELOG2
					);

					if (isNode2Completed) {
						setModal({ type: ALL_MODAL_TYPES.VIEW_RESULTS });
					} else {
						toast.warning("Please complete previous steps before proceeding.");
					}
				},
				status: NODE_STATUS.PENDING,
			},
		},
		{
			id: "4",
			type: "textNode",
			position: { x: 840, y: 200 },
			data: {
				label: "Sync to CRM",
				subtitle: "Map fields and sync selected qualified leads directly into your CRM.",
				text: "",
				onThreeDots: () => {
					//  If scoring polling still running
					if (scorePollingRef.current) {
						toast.info("AI scoring is still processing. Please wait until processing completes.");
						return;
					}

					const { VIEW_RESULTS } = modalStatusRef.current;
					const nodes = allAgentNodesRef.current;
					const isNode3Completed = nodes?.some(
						(n) => n.nodeOrder === 3 && Number(n.config?.nodeData?.completedNodeId) === 3
					);
					if (VIEW_RESULTS || isNode3Completed) {
						setModal({ type: ALL_MODAL_TYPES.SYNC_CRM });
					} else {
						toast.warning("Please complete previous steps before proceeding.");
					}
				},
				status: NODE_STATUS.PENDING,
			},
		},
	]);

	const onNodesChange = useCallback((changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)), [isEdit]);

	const getInitials = (name?: string): string => {
		if (!name || typeof name !== "string") return "M";
		const parts = name.trim().split(" ").filter(Boolean);
		return parts.map((p) => p[0].toUpperCase()).join("");
	};

	// const dummyProfileList = [
	// 	[
	// 		{ key: "company_name", label: "Company Name", value: "Google" },
	// 		{ key: "website", label: "Website", value: "https://google.com" },
	// 		{ key: "location", label: "Location", value: "California" },
	// 	],
	// 	[
	// 		{ key: "company_name", label: "Company Name", value: "Microsoft" },
	// 		{ key: "website", label: "Website", value: "https://microsoft.com" },
	// 		{ key: "location", label: "Location", value: "Washington" },
	// 	],
	// 	[
	// 		{ key: "company_name", label: "Company Name", value: "Amazon" },
	// 		{ key: "website", label: "Website", value: "https://amazon.com" },
	// 		{ key: "location", label: "Location", value: "Seattle" },
	// 	],
	// ];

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

	// function transformRows(rows: any[][]) {
	// 	return rows.map((row, index) => ({
	// 		row_id: String(index + 1),
	// 		data: row.reduce((acc, item) => {
	// 			acc[item.label] = item.value; // label → key
	// 			return acc;
	// 		}, {}),
	// 	}));
	// }

	const convertProfilePilotData = (rows: any[], headers: ScoreHeader[]) => {
		if (!rows?.length || !headers?.length) return [];

		// 1️⃣ remove duplicate headers
		const uniqueHeaders = Array.from(
			new Map(
				headers.map((h) => [
					h.key.replace(/_/g, " ").toLowerCase(),
					{
						...h,
						normalizedKey: h.key.replace(/_/g, " ").toLowerCase(),
					},
				])
			).values()
		);

		// 2️⃣ alphabetic sort
		uniqueHeaders.sort((a: any, b: any) => a.label.localeCompare(b.label));

		return rows.map((item) => {
			// merge profile_data + root fields
			const mergedData = {
				...(item.profile_data || {}),
				score: item.score,
				status: item.status,
				summary: item.summary,
				ideal_customer_status: item.ideal_customer_status,
			};

			const normalizedMerged: Record<string, any> = {};

			Object.keys(mergedData).forEach((k) => {
				const normalized = k.replace(/_/g, " ").toLowerCase();
				normalizedMerged[normalized] = mergedData[k];
			});

			return uniqueHeaders.map((header: any) => {
				const value = normalizedMerged[header.normalizedKey];

				return {
					key: header.normalizedKey,
					label: header.label,
					value: value ?? "",
				};
			});
		});
	};

	// async function saveSyncCrmNode({ mapping, module }: { mapping: Record<string, string>; module: string }) {
	async function saveSyncCrmNode(mapping: Record<string, string>) {
		const nodePayload = {
			templateId,
			agentId: id!,
			nodeOrder: 4,
			isActive: true,
			nodeCatalogKey: NODE_CATELOG4,
			config: {
				isRunTimeProcess: true,
				crm: selectedCRM,
				crmData,
				mapping,
				CustomerToken: customerToken,
				// profiles: reviewListData,
				flowRunId: flowRunId || localStorage.getItem("template3:flowRunId"),
				nodeData: {
					completedModal: ["SYNC_CRM", "MAP_WITH_CRM"],
					// module,
					mapping,
					completedNodeId: 4,
					syncFilter: syncFilterData, // Include sync filter data
				},
				syncFilter: syncFilterData, // Include sync filter data in config root as well if needed
			},
		};

		const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_sync_to_crm");

		if (existing) {
			await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
		} else {
			await createAgentNode(nodePayload).unwrap();
		}

		await getAllNodes().unwrap();
	}

	const loadChannels = useCallback(async () => {
		try {
			const { items } = await integrationApp.integrations.find({ limit: 50 });
			setAllIntegrationChannels(items);
		} catch (err) {
			console.error("Couldn’t load integrations", err);
		} finally {
		}
	}, [integrationApp]);

	useEffect(() => {
		loadChannels();
	}, []);

	const handleViewresultNodePersist = async () => {
		/* const nodePayload = {
			templateId,
			agentId: id!,
			nodeOrder: 3,
			isActive: true,
			nodeCatalogKey: "template_3_view_results",
			config: {
				isRunTimeProcess: true,
				nodeData: {
					completedModal: [ALL_MODAL_TYPES.VIEW_RESULTS],
					reviewListData: convertProfilePilotData(reviewListData),
					completedNodeId: 3,
					sourceModal: ALL_MODAL_TYPES.VIEW_RESULTS,
				},
			},
		};

		const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_view_results");

		if (existing) {
			await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
		} else {
			await createAgentNode(nodePayload).unwrap();
		}

		// mark node 3 completed
		setNodes((prev) =>
			prev.map((n) => (n.id === "3" ? { ...n, data: { ...n.data, status: NODE_STATUS.COMPLETED } } : n))
		); */
	};

	function extractHeadersFromRows(rows: ExtractedDataPayload): string[] {
		const headerSet = new Set<string>();

		rows.forEach((row) => {
			row.forEach((field) => {
				if (field.label) {
					headerSet.add(field.label);
				}
			});
		});

		return Array.from(headerSet);
	}

	function groupFlatChunk(chunk: any[]): ExtractedDataPayload {
		if (!Array.isArray(chunk) || chunk.length === 0) return [];

		const rows: ExtractedDataPayload = [];
		let currentRow: ExtractedField[] = [];

		const seenLabels = new Set<string>();

		chunk.forEach((item) => {
			const label = item.label || item.key;

			// If label already seen → new row
			if (seenLabels.has(label) && currentRow.length > 0) {
				rows.push(currentRow);
				currentRow = [];
				seenLabels.clear();
			}

			currentRow.push(item);
			seenLabels.add(label);
		});

		if (currentRow.length > 0) {
			rows.push(currentRow);
		}

		return rows;
	}
	return (
		<ReactFlowProvider>
			<div className="agentCreate-steps">
				{["1. Select Your Agent", "2. Select Framework", "3. Configure & Review", "4. Success"].map(
					(step, index) => (
						<div key={index} className="step-btnset">
							<span className={`step-btn ${index === 2 ? "active" : ""}`}>
								{index < 2 && (
									<img src="/images/icons/check-circle.svg" alt="" className="step-check" />
								)}
								{step}
							</span>
							{index < 3 && <img src="/images/icons/arrow-right.svg" alt="" className="step-arrow" />}
						</div>
					)
				)}
			</div>

			{creatingAgentNode ? (
				<div className="min-h-[400px] flex items-center justify-center">
					<SectionLazyLoader />
				</div>
			) : (
				<div className="min-h-full w-full bg-[#F5F5F5] dark:bg-[#1e1e1e] relative">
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
													<span className="site-btn border-btn gray v2 view-only">
														<img src="/images/icons/help-circle.svg" alt="" />
														Tour Guide
													</span>
												</div>
												<div className="instruct-box-row before:!top-14">
													<div className="instruct-box-colm">
														<div className="instruct-box !min-h-23.5">
															<h2 className="mb-4">Loads Prospects</h2>
															<span className="site-btn border-btn gray v2 view-only mt-auto">
																Configure
															</span>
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
														<div className="instruct-box !min-h-23.5">
															<h2 className="mb-4">Column Mapping</h2>
															<span className="site-btn border-btn gray v2 view-only mt-auto">
																Preview
															</span>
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

					<div className="absolute top-3 left-3 sm:top-4 sm:left-4 md:top-8 md:left-8 z-10 hidden sm:flex flex-col space-y-2">
						<span className="text-[12px] leading-[16px] text-gray-900 dark:text-white font-medium">
							Currently customizing the automation for:
						</span>
						<div className="bg-white border border-gray-300 dark:bg-gray-800 dark:border-gray-500 rounded-[8px] p-4 flex items-center">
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

					<div className="absolute top-3 right-3 sm:top-4 sm:right-4 md:top-8 md:right-8 z-10 flex flex-col items-end space-y-2">
						<button
							type="button"
							className="site-btn border-btn gray v2"
							onClick={() => setShowCanvasModal(true)}
						>
							<img src="/images/icons/help-circle.svg" alt="" />
							Canvas Guide
						</button>
						<AutoCloseModal
							open={!!errorMessage}
							message={errorMessage || ""}
							type={"error"}
							onClose={() => setErrorMessage(null)}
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
				</div>
			)}

			{modal.type === ALL_MODAL_TYPES.LOAD_PROSPECTS_SELECTION && (
				<LoadsProspectsSelectionModal
					open={true}
					onClose={() => setModal({})}
					onSelect={(key) => {
						if (key === "UPLOAD") setModal({ type: ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET });
						if (key === "PASTE") setModal({ type: ALL_MODAL_TYPES.PASTE_LINK });
						if (key === "MANUAL") setModal({ type: ALL_MODAL_TYPES.MANNUAL_ENTRY });
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET && (
				<UploadGoogleSheet
					open={modal.type === ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET}
					onClose={() => setModal({})}
					onSubmit={async (response) => {
						setTaskProgress(0);

						// 🔥 IMPORTANT RESET
						setColumnMappingData([]);
						columnMappingDataRef.current = [];
						setTableHeaders([]);
						setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
						setIsExtractPolling(true);
						extractPollingRef.current = true;
						setCompletedModals((prev) => ({ ...prev, UPLOAD_GOOGLE_SHEET: true }));

						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 1,
							isActive: true,
							nodeCatalogKey: NODE_CATELOG1,
							config: {
								isRunTimeProcess: true,
								link: response.s3Url,
								prompt: response.prompt,
								nodeData: {
									completedModal: [
										ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET,
										ALL_MODAL_TYPES.LOAD_PROSPECTS_SELECTION,
									],
									// completedNodeId: 1, // Fix: Don't mark complete until validation passes
									sourceModal: ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET,
								},
							},
						};

						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATELOG1);
						let finalTaskId = "";
						let finalNodeRunId = "";

						try {
							if (existing) {
								const resp = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
								setFlowRunId(resp.flowRunId);
								localStorage.setItem("template3:flowRunId", resp.flowRunId);
								setNodeRunId(resp.nodeRunId);
								// Fix: For PATCH, the aiResponse is inside the nested config, not at top level
								finalTaskId =
									resp.aiResponse?.task_id ||
									(resp as any).agentNode?.config?.aiExtractProfilesResponse?.task_id;
								finalNodeRunId = resp.nodeRunId;
								setTaskId(finalTaskId);
							} else {
								const resp = await createAgentNode(nodePayload).unwrap();
								setFlowRunId(resp.flowRunId);
								localStorage.setItem("template3:flowRunId", resp.flowRunId);
								setNodeRunId(resp.nodeRunId);
								finalTaskId = resp.aiResponse?.task_id;
								finalNodeRunId = resp.nodeRunId;
								setTaskId(finalTaskId);
							}
						} catch (err: any) {
							console.error("Create/Update node failed:", err);

							// 🧠 stop everything
							extractPollingRef.current = false;
							setIsExtractPolling(false);
							setTaskProgress(0);

							setModal({}); // better UX

							return;
						}

						// If no task id → close modal
						if (!finalTaskId) {
							extractPollingRef.current = false;
							setIsExtractPolling(false);
							setModal({});
							return;
						}

						// Start loader modal (already started above)
						setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });

						// 2️⃣ Poll API until done
						let offset = 0;
						let accumulatedProfiles: ExtractedDataPayload = [];
						let isCompleted = false;
						let hasSwitchedModal = false;

						while (extractPollingRef.current && !isCompleted) {
							try {
								const result = await checkProfileExtractStatus({
									taskId: finalTaskId,
									nodeRunId: finalNodeRunId,
									offset,
								}).unwrap();

								// 🔹 Always update progress while no chunk
								if (typeof result.progress === "number") {
									setTaskProgress(result.progress);
								}

								const chunkData = result.chunk?.data || [];
								// ✅ After FIRST TIME chunk coming then modal switch
								if (chunkData.length > 0) {
									// 🔥 Only first time switch
									if (!hasSwitchedModal) {
										setModal({ type: ALL_MODAL_TYPES.COLUMN_MAPPING });
										hasSwitchedModal = true;
									}

									const groupedRows = groupFlatChunk(chunkData);

									accumulatedProfiles = [...accumulatedProfiles, ...groupedRows];
									// console.log(accumulatedProfiles, "===>accumulatedProfiles")

									setColumnMappingData([...accumulatedProfiles]);
									columnMappingDataRef.current = accumulatedProfiles;
								}

								offset = result.newOffset ?? offset;

								// completion check
								if (result.status === "completed") {
									isCompleted = true;
									break;
								}
								if (result.status === "failed") {
									extractPollingRef.current = false;
									setIsExtractPolling(false);
									break;
								}
								await new Promise((res) => setTimeout(res, 2000));
							} catch (err) {
								console.error("Polling failed", err);
								extractPollingRef.current = false;
								setIsExtractPolling(false);
								break;
							}
						}
						// 🔥 STOP LOADER HERE
						extractPollingRef.current = false;
						setIsExtractPolling(false);

						/* ============================
							✅ HERE IS THE VALIDATION
							============================ */
						if (!accumulatedProfiles || accumulatedProfiles.length === 0) {
							setTaskProgress(0);

							setModal({ type: ALL_MODAL_TYPES.NO_DATA_FOUND });

							return;
						}

						if (isCompleted) {
							// 3️⃣ Fetch latest nodes to get the one we need to update
							const { data: nodesResponse } = await getAllNodes();
							const nodesList = Array.isArray(nodesResponse)
								? nodesResponse
								: (nodesResponse as any).data;

							const node1 = nodesList?.find((n: any) => n.nodeOrder === 1);

							if (node1) {
								// const restConfig = { ...(node1.config || {}) };

								// // ✅ Remove unwanted heavy runtime fields
								// delete restConfig.extractProfilesStatus;
								// delete restConfig.mergedFlat;

								// const updatedConfig = {
								// 	...restConfig,
								// 	// data: columnMappingDataRef.current, // final extracted data
								// 	nodeData: {
								// 		...restConfig.nodeData,
								// 		completedNodeId: 1,
								// 		completedModal: [
								// 			ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET,
								// 			ALL_MODAL_TYPES.LOAD_PROSPECTS_SELECTION,
								// 		],
								// 	},
								// };

								// await updateAgentNode({
								// 	id: node1.id,
								// 	changes: {
								// 		config: updatedConfig,
								// 	},
								// }).unwrap();

								// 5️⃣ Fetch nodes again to refresh UI/state
								await getAllNodes();
							}

							setNodes((prev) =>
								prev.map((n) =>
									n.id === "1"
										? {
												...n,
												data: {
													...n.data,
													status: NODE_STATUS.COMPLETED,
													// disabled: true, // ⭐ disable the node
													// onThreeDots: () => {}, // ⭐ clicking does nothing
												},
											}
										: n
								)
							);
						}
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.PASTE_LINK && (
				<PasteLinkModal
					open={modal.type === ALL_MODAL_TYPES.PASTE_LINK}
					onClose={() => setModal({})}
					onSubmit={async (response) => {
						setTaskProgress(0);
						stopExtractPollingRef.current = false;
						//  IMPORTANT RESET
						setColumnMappingData([]);
						columnMappingDataRef.current = [];
						setTableHeaders([]);
						setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
						setIsExtractPolling(true);
						extractPollingRef.current = true;
						setCompletedModals((prev) => ({ ...prev, PASTE_LINK: true }));

						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 1,
							isActive: true,
							nodeCatalogKey: NODE_CATELOG1,
							config: {
								isRunTimeProcess: true,
								link: response.link,
								prompt: response.prompt,
								nodeData: {
									completedModal: [
										ALL_MODAL_TYPES.PASTE_LINK,
										ALL_MODAL_TYPES.LOAD_PROSPECTS_SELECTION,
									],
									// completedNodeId: 1, // Fix: Check validation first
									sourceModal: ALL_MODAL_TYPES.PASTE_LINK,
								},
							},
						};

						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATELOG1);
						let finalTaskId = "";
						let finalNodeRunId = "";
						try {
							if (existing) {
								const resp = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
								setFlowRunId(resp.flowRunId);
								localStorage.setItem("template3:flowRunId", resp.flowRunId);
								setNodeRunId(resp.nodeRunId);

								finalTaskId =
									resp.aiResponse?.task_id ||
									(resp as any).agentNode?.config?.aiExtractProfilesResponse?.task_id;

								finalNodeRunId = resp.nodeRunId;
								setTaskId(finalTaskId);
							} else {
								const resp = await createAgentNode(nodePayload).unwrap();
								setFlowRunId(resp.flowRunId);
								localStorage.setItem("template3:flowRunId", resp.flowRunId);
								setNodeRunId(resp.nodeRunId);

								finalTaskId = resp.aiResponse?.task_id;

								finalNodeRunId = resp.nodeRunId;
								setTaskId(finalTaskId);
							}
						} catch (err: any) {
							console.error("Create/Update node failed:", err);

							// 🧠 stop everything
							extractPollingRef.current = false;
							setIsExtractPolling(false);
							setTaskProgress(0);

							setModal({}); // better UX

							return;
						}

						// If no task id → close modal
						if (!finalTaskId) {
							extractPollingRef.current = false;
							setIsExtractPolling(false);
							setModal({});
							return;
						}

						// Start loader modal (already started above)
						setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });

						// 2️⃣ Poll API until done
						let offset = 0;
						let accumulatedProfiles: ExtractedDataPayload = [];
						let isCompleted = false;
						let hasSwitchedModal = false;

						while (extractPollingRef.current && !isCompleted) {
							try {
								const result = await checkProfileExtractStatus({
									taskId: finalTaskId,
									nodeRunId: finalNodeRunId,
									offset,
								}).unwrap();

								// 🔹 Always update progress while no chunk
								if (typeof result.progress === "number") {
									setTaskProgress(result.progress);
								}

								const chunkData = result.chunk?.data || [];
								// ✅ After FIRST TIME chunk coming then modal switch
								if (chunkData.length > 0) {
									//  Only first time switch
									if (!hasSwitchedModal) {
										setModal({ type: ALL_MODAL_TYPES.COLUMN_MAPPING });
										hasSwitchedModal = true;
									}

									const groupedRows = groupFlatChunk(chunkData);

									accumulatedProfiles = [...accumulatedProfiles, ...groupedRows];
									// console.log(accumulatedProfiles, "===>accumulatedProfiles")

									setColumnMappingData([...accumulatedProfiles]);
									columnMappingDataRef.current = accumulatedProfiles;
								}

								offset = result.newOffset ?? offset;

								// completion check
								if (result.status === "completed") {
									isCompleted = true;
									break;
								}
								if (result.status === "failed") {
									extractPollingRef.current = false;
									setIsExtractPolling(false);
									break;
								}
								await new Promise((res) => setTimeout(res, 2000));
							} catch (err) {
								console.error("Polling failed", err);
								extractPollingRef.current = false;
								setIsExtractPolling(false);
								break;
							}
						}
						//  STOP LOADER HERE
						extractPollingRef.current = false;
						setIsExtractPolling(false);

						/* ============================
							✅ HERE IS THE VALIDATION
							============================ */
						if (!accumulatedProfiles || accumulatedProfiles.length === 0) {
							setTaskProgress(0);

							setModal({ type: ALL_MODAL_TYPES.NO_DATA_FOUND });

							return;
						}

						if (isCompleted) {
							// 3️⃣ Fetch latest nodes to get the one we need to update
							const { data: nodesResponse } = await getAllNodes();
							const nodesList = Array.isArray(nodesResponse)
								? nodesResponse
								: (nodesResponse as any).data;

							const node1 = nodesList?.find((n: any) => n.nodeOrder === 1);

							if (node1) {
								// const restConfig = { ...(node1.config || {}) };
								// // ✅ Remove unwanted heavy runtime fields
								// delete restConfig.extractProfilesStatus;
								// delete restConfig.mergedFlat;
								// const updatedConfig = {
								// 	...restConfig,
								// 	// data: columnMappingDataRef.current, // final extracted data
								// 	nodeData: {
								// 		...restConfig.nodeData,
								// 		completedNodeId: 1,
								// 		completedModal: [
								// 			ALL_MODAL_TYPES.PASTE_LINK,
								// 			ALL_MODAL_TYPES.LOAD_PROSPECTS_SELECTION,
								// 		],
								// 	},
								// };
								// await updateAgentNode({
								// 	id: node1.id,
								// 	changes: {
								// 		config: updatedConfig,
								// 	},
								// }).unwrap();
								// // 5️⃣ Fetch nodes again to refresh UI/state
								await getAllNodes();
							}

							setNodes((prev) =>
								prev.map((n) =>
									n.id === "1"
										? {
												...n,
												data: {
													...n.data,
													status: NODE_STATUS.COMPLETED,
													// disabled: true, // ⭐ disable the node
													// onThreeDots: () => {}, // ⭐ clicking does nothing
												},
											}
										: n
								)
							);
						}
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.MANNUAL_ENTRY && (
				<MannualEntryModal
					open={modal.type === ALL_MODAL_TYPES.MANNUAL_ENTRY}
					onClose={() => setModal({})}
					onSubmit={async (previewLeadDataList: any) => {
						setTaskProgress(0);
						stopExtractPollingRef.current = false;
						// 🔥 IMPORTANT RESET
						setColumnMappingData([]);
						columnMappingDataRef.current = [];
						setTableHeaders([]);
						setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
						setIsExtractPolling(true);
						extractPollingRef.current = true;
						setCompletedModals((prev) => ({ ...prev, MANNUAL_ENTRY: true }));

						const nodePayload = {
							templateId,
							agentId: id!,
							nodeOrder: 1,
							isActive: true,
							nodeCatalogKey: NODE_CATELOG1,
							config: {
								isRunTimeProcess: true,
								manual_entry: previewLeadDataList,
								nodeData: {
									completedModal: [ALL_MODAL_TYPES.MANNUAL_ENTRY],
									// previewLeadData: previewLeadDataList,
									// completedNodeId: 1, // Fix: Check validation first
									sourceModal: ALL_MODAL_TYPES.MANNUAL_ENTRY,
								},
							},
						};

						const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATELOG1);
						let finalTaskId = "";
						let finalNodeRunId = "";
						try {
							if (existing) {
								const resp = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
								setFlowRunId(resp.flowRunId);
								localStorage.setItem("template3:flowRunId", resp.flowRunId);
								setNodeRunId(resp.nodeRunId);

								finalTaskId =
									resp.aiResponse?.task_id ||
									(resp as any).agentNode?.config?.aiExtractProfilesResponse?.task_id;

								finalNodeRunId = resp.nodeRunId;
								setTaskId(finalTaskId);
							} else {
								const resp = await createAgentNode(nodePayload).unwrap();
								setFlowRunId(resp.flowRunId);
								localStorage.setItem("template3:flowRunId", resp.flowRunId);
								setNodeRunId(resp.nodeRunId);

								finalTaskId = resp.aiResponse?.task_id;

								finalNodeRunId = resp.nodeRunId;
								setTaskId(finalTaskId);
							}
						} catch (err: any) {
							console.error("Create/Update node failed:", err);

							// 🧠 stop everything
							extractPollingRef.current = false;
							setIsExtractPolling(false);
							setTaskProgress(0);

							setModal({}); // better UX

							return;
						}

						// If no task id → close modal
						if (!finalTaskId) {
							extractPollingRef.current = false;
							setIsExtractPolling(false);
							setModal({});
							return;
						}

						// Start loader modal (already started above)
						setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });

						// 2️⃣ Poll API until done
						let offset = 0;
						let accumulatedProfiles: ExtractedDataPayload = [];
						let isCompleted = false;
						let hasSwitchedModal = false;

						while (extractPollingRef.current && !isCompleted) {
							try {
								const result = await checkProfileExtractStatus({
									taskId: finalTaskId,
									nodeRunId: finalNodeRunId,
									offset,
								}).unwrap();

								// 🔹 Always update progress while no chunk
								if (typeof result.progress === "number") {
									setTaskProgress(result.progress);
								}

								const chunkData = result.chunk?.data || [];
								// ✅ After FIRST TIME chunk coming then modal switch
								if (chunkData.length > 0) {
									// 🔥 Only first time switch
									if (!hasSwitchedModal) {
										setModal({ type: ALL_MODAL_TYPES.COLUMN_MAPPING });
										hasSwitchedModal = true;
									}

									const groupedRows = groupFlatChunk(chunkData);

									accumulatedProfiles = [...accumulatedProfiles, ...groupedRows];
									// console.log(accumulatedProfiles, "===>accumulatedProfiles")

									setColumnMappingData([...accumulatedProfiles]);
									columnMappingDataRef.current = accumulatedProfiles;
								}

								offset = result.newOffset ?? offset;

								// completion check
								if (result.status === "completed") {
									isCompleted = true;
									break;
								}
								if (result.status === "failed") {
									extractPollingRef.current = false;
									setIsExtractPolling(false);
									break;
								}
								await new Promise((res) => setTimeout(res, 2000));
							} catch (err) {
								console.error("Polling failed", err);
								extractPollingRef.current = false;
								setIsExtractPolling(false);
								break;
							}
						}
						// 🔥 STOP LOADER HERE
						extractPollingRef.current = false;
						setIsExtractPolling(false);

						/* ============================
							✅ HERE IS THE VALIDATION
							============================ */
						if (!accumulatedProfiles || accumulatedProfiles.length === 0) {
							setTaskProgress(0);

							setModal({ type: ALL_MODAL_TYPES.NO_DATA_FOUND });

							return;
						}

						if (isCompleted) {
							// 3️⃣ Fetch latest nodes to get the one we need to update
							const { data: nodesResponse } = await getAllNodes();
							const nodesList = Array.isArray(nodesResponse)
								? nodesResponse
								: (nodesResponse as any).data;

							const node1 = nodesList?.find((n: any) => n.nodeOrder === 1);

							if (node1) {
								// const restConfig = { ...(node1.config || {}) };

								// ✅ Remove unwanted heavy runtime fields
								// delete restConfig.extractProfilesStatus;
								// delete restConfig.mergedFlat;

								// const updatedConfig = {
								// 	...restConfig,
								// 	// data: columnMappingDataRef.current, // final extracted data
								// 	nodeData: {
								// 		...restConfig.nodeData,
								// 		completedNodeId: 1,
								// 		completedModal: [
								// 			ALL_MODAL_TYPES.MANNUAL_ENTRY,
								// 			ALL_MODAL_TYPES.LOAD_PROSPECTS_SELECTION,
								// 		],
								// 	},
								// };

								// await updateAgentNode({
								// 	id: node1.id,
								// 	changes: {
								// 		config: updatedConfig,
								// 	},
								// }).unwrap();

								// 5️⃣ Fetch nodes again to refresh UI/state
								await getAllNodes();
							}

							setNodes((prev) =>
								prev.map((n) =>
									n.id === "1"
										? {
												...n,
												data: {
													...n.data,
													status: NODE_STATUS.COMPLETED,
													// disabled: true, // ⭐ disable the node
													// onThreeDots: () => {}, // ⭐ clicking does nothing
												},
											}
										: n
								)
							);
						}
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.COLUMN_MAPPING && (
				<ColumnMappingModal
					open={modal.type === ALL_MODAL_TYPES.COLUMN_MAPPING}
					tableData={columnMappingData}
					headers={tableHeaders}
					loading={isExtractPolling}
					onClose={async () => {
						setModal({}); // close modal

						await new Promise((resolve) => {
							setCompletedModals((prev) => {
								resolve(true);
								return { ...prev, COLUMN_MAPPING: true };
							});
							// setNodes((prev) =>
							// 	prev.map((n) =>
							// 		n.id === "1" ? { ...n, data: { ...n.data, status: NODE_STATUS.COMPLETED } } : n
							// 	)
							// );
						});

						// auto-open next node modal
						// const nextNode = nodes.find((n) => n.id === "2");
						// const handler = (nextNode?.data as any)?.onThreeDots;

						// if (typeof handler === "function") {
						// 	handler();
						// }
					}}
				/>
			)}

			{dialogStates?.deterministicStep1 && (
				<ProfilePilotStep1
					open={dialogStates?.deterministicStep1}
					onClose={() => setDialogStates((d) => ({ ...d, deterministicStep1: false }))}
					onNext={() => openOnly(setDialogStates, "deterministicStep2")}
					// No onBack for the first step
					// onBack={() => {}}
					stepLabels={WORKFLOW_STEPS}
					currentStepIndex={0}
					onIndustryResolved={(industry, subIndustry) => setQualificationContext({ industry, subIndustry })}
					flowRunId={flowRunId || localStorage.getItem("template3:flowRunId") || ""}
					initialMessages={(() => {
						// Fallback: Look for any node containing the profile data if the specific key isn't found
						const node = allAgentNodes?.find(
							(n) => n.nodeCatalog.key === NODE_CATELOG2 || n.config?.industry_flow_profile
						);
						return node?.config?.industry_flow_profile?.messages;
					})()}
					initialFinalResult={(() => {
						const node = allAgentNodes?.find(
							(n) => n.nodeCatalog.key === NODE_CATELOG2 || n.config?.industry_flow_profile
						);
						return node?.config?.industry_flow_profile?.final_result;
					})()}
					initialContinueChat={(() => {
						const node = allAgentNodes?.find(
							(n) => n.nodeCatalog.key === NODE_CATELOG2 || n.config?.industry_flow_profile
						);
						return node?.config?.industry_flow_profile?.continue_chat;
					})()}
				/>
			)}

			{dialogStates?.deterministicStep2 && (
				<ProfilepilotStep2
					open={dialogStates?.deterministicStep2}
					onClose={() => setDialogStates((d) => ({ ...d, deterministicStep2: false }))}
					// onNextStep={() => openOnly(setDialogStates, "deterministicStep3")}
					onNextStep={(finalIcpData) => {
						setQualificationContext((prev) => ({
							...prev,
							icpData: finalIcpData, // ⭐ SAVE FINAL ICP DATA IN PARENT
						}));

						openOnly(setDialogStates, "deterministicStep3");
					}}
					onBack={() => openOnly(setDialogStates, "deterministicStep1")}
					stepLabels={WORKFLOW_STEPS}
					currentStepIndex={1}
					industry={qualificationContext.industry}
					subIndustry={qualificationContext.subIndustry}
					flowRunId={flowRunId || localStorage.getItem("template3:flowRunId") || ""}
					initialIcpData={
						allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATELOG2)?.config
							?.generate_customer_icp_profile?.final_icp_data
					}
				/>
			)}

			{dialogStates?.deterministicStep3 && (
				<ProfilepilotStep3
					open={dialogStates?.deterministicStep3}
					onClose={() => setDialogStates((d) => ({ ...d, deterministicStep3: false }))}
					onBack={() => openOnly(setDialogStates, "deterministicStep2")} // added
					stepLabels={WORKFLOW_STEPS} // added
					currentStepIndex={2} // added
					industry={qualificationContext.industry}
					subIndustry={qualificationContext.subIndustry}
					initialQualificationData={
						allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATELOG2)?.config
							?.qualifications_flow_profile
					}
					onFactorsResolved={(factors) => {
						setQualificationContext((prev) => ({ ...prev, factors }));
					}}
					onExamplesResolved={(strong, poor) => {
						setQualificationContext((prev) => ({
							...prev,
							strong_qualified_lead: strong,
							poor_fit_lead: poor,
						}));
					}}
					initialScoringData={allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATELOG2)?.config}
					flowRunId={flowRunId || localStorage.getItem("template3:flowRunId") || ""}
					onNextStep={async () => {
						setModal({});
						setTaskProgress(0);
						setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });

						scorePollingRef.current = true;
						//  setIsScorePolling(true);

						try {
							const nodePayload = {
								templateId,
								agentId: id!,
								nodeCatalogKey: NODE_CATELOG3,
								nodeOrder: 3,
								isActive: true,
								config: {
									isRunTimeProcess: true,
									flowRunId: flowRunId || localStorage.getItem("template3:flowRunId"),
									nodeRunId,
									industry: qualificationContext.industry,
									sub_industry: qualificationContext.subIndustry,
									icp_data: qualificationContext.icpData,
									factors: qualificationContext.factors ?? [],
									strong_qualified_lead: qualificationContext.strong_qualified_lead ?? [],
									poor_fit_lead: qualificationContext.poor_fit_lead ?? [],
									// profiles: transformRows(columnMappingData) ?? [],
									nodeData: {
										completedModal: [],
										completedNodeId: 3,
									},
								},
							};

							const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === NODE_CATELOG3);
							let jobId = "";
							let activeNodeRunId = nodeRunId;

							// Check if we can resume an existing job
							const savedJobId = existing?.config?.aiScoreDatasetResponse?.job_id || jobIdState;
							const savedNodeRunId = existing?.config?.nodeRunId;

							if (existing && savedJobId) {
								// RESUME: Use saved details, skip create/update
								jobId = savedJobId;
								if (savedNodeRunId) activeNodeRunId = savedNodeRunId;
								setJobIdState(jobId);
								localStorage.setItem("template3:jobId", jobId);
								setNodeRunId(activeNodeRunId);
							} else {
								// NEW / UPDATE: Call API
								if (existing) {
									const resp = await updateAgentNode({
										id: existing.id,
										changes: nodePayload,
									}).unwrap();
									// Some backends return job_id directly or nested.
									// Adjust based on observation of creaetAgentNode response below
									// Assuming update returns similar structure if job restarts
									jobId = resp?.aiResponse?.job_id || existing.config?.aiScoreDatasetResponse?.job_id;
								} else {
									const resp = await createAgentNode(nodePayload).unwrap();
									jobId = resp.aiResponse.job_id;
									setJobIdState(jobId);
									localStorage.setItem("template3:jobId", jobId);
									// Update local nodeRunId if returned
									if (resp.nodeRunId) {
										activeNodeRunId = resp.nodeRunId;
										setNodeRunId(resp.nodeRunId);
									}
								}
							}

							setDialogStates((d) => ({ ...d, deterministicStep3: false }));

							// 2️⃣ Poll API until done
							let isCompleted = false;
							let offset = 0;
							let accumulatedResults: any[] = [];
							let hasOpenedModal = false;

							while (!isCompleted) {
								try {
									const result = await checkScoreStatus({
										jobId,
										agentId: id!,
										nodeRunId: activeNodeRunId,
										offset,
									}).unwrap();

									setHeadersData(result.headers);

									// offset update
									if (result.newOffset !== undefined) {
										offset = result.newOffset;
									}

									// chunk data append
									if (result.chunk?.results?.length) {
										accumulatedResults = [...accumulatedResults, ...result.chunk.results];

										setReviewListData([...accumulatedResults]);

										// first chunk → open modal
										if (!hasOpenedModal) {
											setModal({ type: ALL_MODAL_TYPES.VIEW_RESULTS });
											hasOpenedModal = true;
										}
									}

									// progress
									if (result.progress !== undefined) {
										setTaskProgress(result.progress);
									}

									// completion check
									if (result.status === "completed") {
										isCompleted = true;
										await getAllNodes().unwrap();
										break;
									}
									if (result.status === "failed") {
										break;
									}

									await new Promise((res) => setTimeout(res, 2000));
								} catch (err) {
									console.error("Polling failed", err);
									break;
								}
							}

							scorePollingRef.current = false;
							// setIsScorePolling(false);

							setReviewListData(accumulatedResults);
							setModal({ type: ALL_MODAL_TYPES.VIEW_RESULTS });

							// mark node #3 COMPLETE
							setNodes((prev) =>
								prev.map((n) =>
									n.id === "2"
										? {
												...n,
												data: {
													...n.data,
													status: NODE_STATUS.COMPLETED,
												},
											}
										: n
								)
							);
						} catch (err: any) {
							console.log(err);
							// toast.error(err?.message || "Failed to save AI scoring results.");
						}
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.VIEW_RESULTS && (
				<ViewResultsModal
					open={true}
					loading={taskProgress < 100}
					tableData={convertProfilePilotData(reviewListData, headersData)}
					onClose={async () => {
						await handleViewresultNodePersist();
						setModal({});

						/* const target = pagePaths.aiAgent.deploy("add", 3, id!);
						navigate(target); */
					}}
					onNext={async () => {
						// 🔥 BLOCK while scoring polling running
						if (scorePollingRef.current) {
							toast.info("AI scoring is still processing. Please wait until processing completes.");
							return;
						}

						await handleViewresultNodePersist();
						// open node 4 or sync srm modal
						setModal({ type: ALL_MODAL_TYPES.SYNC_CRM });
					}}
				/>
			)}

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
				open={modal.type === ALL_MODAL_TYPES.SYNC_CRM}
				onClose={() => setModal({})}
				onSubmit={async (crmId) => {
					if (crmId === "no-crm") {
						try {
							const nodePayload = {
								templateId,
								agentId: id!,
								nodeOrder: 4,
								isActive: true,
								nodeCatalogKey: NODE_CATELOG4,
								config: {
									active: undefined as any,
									selectedCRM: "no-crm",
									nodeData: {
										selectedCRM: "no-crm",
										completedModal: ["mapCrmData"],
										completedNodeId: 4,
										active: undefined as any,
									},
								},
							};
							const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_sync_to_crm");
							if (existing) {
								await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
							} else {
								await createAgentNode(nodePayload).unwrap();
							}
							await getAllNodes().unwrap();
							setSelectedCRM("no-crm");

							// ⭐ FIX: Mark Node #4 as Completed locally
							setNodes((prev) =>
								prev.map((n) =>
									n.id === "4"
										? {
												...n,
												data: { ...n.data, status: NODE_STATUS.COMPLETED },
											}
										: n
								)
							);

							setModal({});
							navigate(pagePaths.aiAgent.deploy("add", 3, id!));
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
								// setModal({ type: ALL_MODAL_TYPES.MAP_WITH_CRM });
								setModal({ type: ALL_MODAL_TYPES.SYNC_FILTER });
							}
						},
					});
				}}
			/>

			{modal.type === ALL_MODAL_TYPES.SYNC_FILTER && (
				<SyncFilterModal
					open={true}
					onClose={() => setModal({})}
					onApply={(val) => {
						setSyncFilterData(val);
						setModal({ type: ALL_MODAL_TYPES.MAP_WITH_CRM });
					}}
				/>
			)}

			{modal.type === ALL_MODAL_TYPES.MAP_WITH_CRM && (
				<MapCrmModal3
					open={true}
					data={headersData || []}
					rowExample={reviewListData?.[0] || null}
					selectedCRM={selectedCRM}
					// selectionType="Business Profile"
					selectionType="Person Profile"
					customerToken={customerToken}
					headers={
						allAgentNodes?.find((n) => n.nodeOrder === 2)?.config?.aiScoreDatasetResponse?.headers || []
					}
					onClose={() => setModal({})}
					onSubmit={async (mapping) => {
						// onSubmit={async ({ mapping, module }) => {
						setMapping(mapping);
						await saveSyncCrmNode(mapping);
						// await saveSyncCrmNode({
						// 	mapping,
						// 	module,
						// });

						// ⭐ FIX: Mark Node #4 as Completed locally
						setNodes((prev) =>
							prev.map((n) =>
								n.id === "4"
									? {
											...n,
											data: { ...n.data, status: NODE_STATUS.COMPLETED },
										}
									: n
							)
						);

						setModal({});
						navigate(pagePaths.aiAgent.deploy("add", 3, id!));
					}}
				/>
			)}

			<GetDataProcessingLoaderModal
				open={modal.type === ALL_MODAL_TYPES.PROGRESS_LOADER}
				onClose={() => {}}
				progress={taskProgress}
			/>

			{modal.type === ALL_MODAL_TYPES.NO_DATA_FOUND && (
				<NoDataFoundDialog
					open={true}
					onClose={() => {
						setModal({});
						setTaskProgress(0);
					}}
				/>
			)}
		</ReactFlowProvider>
	);
};

export default AddAiAgentWorkFlow3Page;
