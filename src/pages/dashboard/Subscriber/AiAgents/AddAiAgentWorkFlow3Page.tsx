import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { applyNodeChanges, ReactFlowProvider } from "@xyflow/react";
import type { Node } from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import "intro.js/introjs.css";
import type { Connection, Integration } from "@integration-app/sdk";
import { IntegrationAppClient } from "@integration-app/sdk";
import introJs from "intro.js";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";

import { EnrichWithLinkedInInsightTableModal } from "./components/EnrichWithLinkedInInsightTableModal";
import { LeadPreviewModal } from "./components/LeadPreviewModal";
import { MannualEntryModal } from "./components/MannualEntryModal";
import { PasteLinkModal } from "./components/PasteLinkModal";
import UploadGoogleSheet from "./components/UploadGoogleSheet";
import CandidateLinkedInProfileFieldSelection, { type FieldOption } from "./components/CandidateLinkedInProfileFieldSelection";
import CompanyLinkedInProfileFieldSelection from "./components/CompanyLinkedInProfileFieldSelection";
import DataProcessingLoaderModal from "./components/DataProcessingLoaderModal";
import UseCaseModal from "./components/UseCaseModal";
import GeneratePromptModal from "./components/GeneratePromptModal";
import MapCrmModal3 from "./components/MapCrmModal3";

import { pagePaths } from "@/configs/pagePaths";
import { AutomateCrmDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/AutomateCrmDialog.tsx";
import { DagEngineCore } from "@/pages/dashboard/Subscriber/AiAgents/components/DagEngineCore.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import { useGenerateCustomerTokenMutation, useInitiateCrmSyncMutation, useGetCrmSyncResultQuery } from "@/store/api/integrationAppApi";
import {
    useCreateAgentNodeMutation,
    useCheckFlowNodeRunStatusQuery,
    useGetAllNodesForAgentQuery,
    useUpdateAgentNodeMutation,
} from "@/store/api/agentNodeApi";
import { NODE_STATUS } from "@/helpers/constants";
import { useCheckAnalyzeCompaniesLeadStatusQuery, type LeadData } from "@/store/api/aiApis";
import { useGetAiAgentQuery } from "@/store/api/aiAgentApi";


const ALL_MODAL_TYPES = {
    USE_CASE: "USE_CASE",
    PASTE_LINK: "PASTE_LINK",
    MANNUAL_ENTRY: "MANNUAL_ENTRY",
    UPLOAD_GOOGLE_SHEET: "UPLOAD_GOOGLE_SHEET",
    CONNECT_CRM: "CONNECT_CRM",

    PREVIEW_LEADS: "PREVIEW_LEADS",
    CANDIDATE_PROFILE_FIELDS: "CANDIDATE_PROFILE_FIELDS",
    COMPANY_PROFILE_FIELDS: "COMPANY_PROFILE_FIELDS",

    COMPANY_LIST_TABLE_WITH_DETAILS: "COMPANY_LIST_TABLE_WITH_DETAILS",
    GENERATE_PROMPT: "GENERATE_PROMPT",
    SCORING_WITH_AI: "SCORING_WITH_AI",

    SYNC_CRM: "SYNC_CRM",
    MAP_WITH_CRM: "MAP_WITH_CRM",

    PROGRESS_LOADER: "PROGRESS_LOADER",
} as const;

export type ModalTypes = (typeof ALL_MODAL_TYPES)[keyof typeof ALL_MODAL_TYPES];

const AddAiAgentWorkFlow3Page = () => {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const navigate = useNavigate();
    const templateId = new URLSearchParams(location.search).get("templateId")!;
    const [generateToken, { isLoading: loadingToken }] = useGenerateCustomerTokenMutation();
    const [initiateCrmSync] = useInitiateCrmSyncMutation();
    const [connectCRMJobId, setConnectCRMJobId] = useState<string | null>(null);
    const [flowRunId, setFlowRunId] = useState("");
    const [nodeRunId, setNodeRunId] = useState("");
    const [aiDataSyncRunId, setAiDataSyncRunId] = useState("");
    const [, setGeneratedPrompt] = useState("");
    const isEdit = location.pathname.includes("/edit");
    const crmSyncTimer = useRef<number>(0);
    const resetType = location.state?.resetType; // "linkedin-reset"

    const { data: AgentData } = useGetAiAgentQuery(id!, { skip: !id });
    const { data: syncResult } = useGetCrmSyncResultQuery(connectCRMJobId!, {
        skip: !connectCRMJobId,
        pollingInterval: 5000,
    });

    const [createAgentNode, { isLoading: creatingAgentNode }] = useCreateAgentNodeMutation();
    const [updateAgentNode] = useUpdateAgentNodeMutation();

    const { refetch: checkFlowNodeRunStatus } = useCheckFlowNodeRunStatusQuery(nodeRunId, { skip: !nodeRunId });
    const { refetch: checkAiDataFetchStatus } = useCheckFlowNodeRunStatusQuery(aiDataSyncRunId, { skip: !aiDataSyncRunId });
    const { refetch: getAllNodes, data: allAgentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });

    const [allIntegrationChannels, setAllIntegrationChannels] = useState<Integration[]>([]);
    const [dataType, setDataType] = useState("Person Profile");
    const [customerToken, setCustomerToken] = useState("");
    const [crmData, setCrmData] = useState<Connection | undefined>();
    const [selectedCRM, setSelectedCRM] = useState("");
    const [selectedProfileFields, setSelectedProfileFields] = useState<Record<string, { enabled: boolean; selected: FieldOption[] }>>({});
    const [selectedUseCase, setSelectedUseCase] = useState<{ businessFunction?: string; useCaseType?: string }>({});

    const [channelError, setChannelError] = useState<string | null>(null);
    const [completedModals, setCompletedModals] = useState<{ [K in ModalTypes]: boolean }>({
        PASTE_LINK: false,
        MANNUAL_ENTRY: false,
        UPLOAD_GOOGLE_SHEET: false,
        CONNECT_CRM: false,
        USE_CASE: false,

        PREVIEW_LEADS: false,
        COMPANY_PROFILE_FIELDS: false,
        CANDIDATE_PROFILE_FIELDS: false,

        COMPANY_LIST_TABLE_WITH_DETAILS: false,
        GENERATE_PROMPT: false,
        SCORING_WITH_AI: false,

        SYNC_CRM: false,
        MAP_WITH_CRM: false,
        PROGRESS_LOADER: false,
    });

    const [previewLeadData, setPreviewLeadData] = useState<LeadData[][]>([]);
    const [enrichedDataList, setEnrichedDataList] = useState<any>([]);
    const [, setMapping] = useState<any>([]);
    const [enrichedCompaniesFromAi, setEnrichedCompaniesFromAi] = useState<any>({ enriched_companies: [], examples: {} });
    const [taskId, setTaskId] = useState<string | null>(null);
    const [syncLoading, setSyncLoading] = useState<boolean>(false);

    const { refetch: checkStatus } = useCheckAnalyzeCompaniesLeadStatusQuery(taskId!, { skip: !taskId });

    const [taskProgress, setTaskProgress] = useState<number>(0);

    const [modal, setModal] = useState<{ type?: ModalTypes; data?: any }>({});
    const hasRunIntro = useRef<boolean>(false);

    const modalStatusRef = useRef(completedModals);
    const dataTypeRef = useRef(dataType);

    const lastProgressRef = useRef<number | null>(null);
    const sameProgressCountRef = useRef(0);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const fetchToken = useCallback(async (): Promise<string> => {
        const { token } = await generateToken({ customerId: id! }).unwrap();
        setCustomerToken(token);
        return token;
    }, [id, generateToken]);

    const integrationApp = new IntegrationAppClient({ fetchToken });
    const [loading, setLoading] = useState<boolean>(true);

    const ALL_DROPDOWN_OPTIONS = [
        { key: ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET, label: "Upload a file", onClick: () => setModal({ type: ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET }) },
        { key: ALL_MODAL_TYPES.PASTE_LINK, label: "Paste a link", onClick: () => setModal({ type: ALL_MODAL_TYPES.PASTE_LINK }) },
        { key: ALL_MODAL_TYPES.CONNECT_CRM, label: "Connect a CRM", onClick: () => setModal({ type: ALL_MODAL_TYPES.CONNECT_CRM }) },
        { key: ALL_MODAL_TYPES.MANNUAL_ENTRY, label: "Manual Entry", onClick: () => setModal({ type: ALL_MODAL_TYPES.MANNUAL_ENTRY }) },
    ];

    const [nodes, setNodes] = useState<Node[]>([
        {
            id: "1",
            type: "textNode",
            position: { x: 0, y: 200 },
            data: {
                label: "Loads Prospects",
                text: "",
                dropdownOptions: [],
                onThreeDots: () => {
                    setModal({ type: ALL_MODAL_TYPES.USE_CASE });
                },
                status: NODE_STATUS.PENDING,
            },
            className: "select-channel-node",
        },
        {
            id: "2",
            type: "textNode",
            position: { x: 280, y: 200 },
            data: {
                label: "Enrich With LinkedIn Insights",
                text: "",
                onThreeDots: () => {
                    const { UPLOAD_GOOGLE_SHEET, MANNUAL_ENTRY, PASTE_LINK, PREVIEW_LEADS } = modalStatusRef.current;
                    if ((UPLOAD_GOOGLE_SHEET || MANNUAL_ENTRY || PASTE_LINK) && PREVIEW_LEADS) {
                        if (dataTypeRef.current === "Person Profile") setModal({ type: ALL_MODAL_TYPES.CANDIDATE_PROFILE_FIELDS });
                        else if (dataTypeRef.current === "Business Profile") setModal({ type: ALL_MODAL_TYPES.COMPANY_PROFILE_FIELDS });
                    } else {
                        toast.warning("Please complete the previous step before proceeding.");
                    }
                },
                status: NODE_STATUS.PENDING,
            },
            className: "configure-your-ai-analyzer",
        },
        {
            id: "3",
            type: "textNode",
            position: { x: 560, y: 200 },
            data: {
                label: "Let Ai Summarize & Score Company",
                text: "",
                onThreeDots: () => {
                    const { CANDIDATE_PROFILE_FIELDS, COMPANY_PROFILE_FIELDS } = modalStatusRef.current;
                    if (COMPANY_PROFILE_FIELDS || CANDIDATE_PROFILE_FIELDS) {
                        setModal({ type: ALL_MODAL_TYPES.GENERATE_PROMPT });
                    } else {
                        toast.warning("Please complete the previous step before proceeding.");
                    }
                },
                status: NODE_STATUS.PENDING,
            },
            className: "automate-crm-record",
        },
        {
            id: "4",
            type: "textNode",
            position: { x: 840, y: 200 },
            data: {
                text: "",
                label: "Sync to CRM",
                onThreeDots: () => {
                    const { GENERATE_PROMPT } = modalStatusRef.current;
                    if (GENERATE_PROMPT) {
                        setModal({ type: ALL_MODAL_TYPES.SYNC_CRM });
                    } else {
                        toast.warning("Please complete the previous step before proceeding.");
                    }
                },
                status: NODE_STATUS.PENDING,
            },
            className: "qualified-lead-conversion",
        },
        {
            id: "5",
            type: "textNode",
            position: { x: 1120, y: 200 },
            data: {
                text: "",
                label: "Deploy",
                onThreeDots: async () => {
                    const { SYNC_CRM } = modalStatusRef.current;
                    if (SYNC_CRM) {
                        navigate(pagePaths.aiAgent.addDeployment3(id!));
                    } else {
                        toast.warning("Please complete the previous step before proceeding.");
                    }
                },
            },
            className: "qualified-lead-conversion-2",
        },
    ]);

    const onNodesChange = useCallback((changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)), []);

    const startIntro = useCallback(() => {
         introJs()
                .setOptions({
                    showBullets: true,
                    showProgress: true,
                    nextLabel: "Next",
                    prevLabel: "Back",
                    doneLabel: "Finish",
                    steps: [
                        {
                            element: ".select-channel-node",
                            intro: `
                        <div style="text-align: center;">
                            <h2><strong>Hi there!</strong></h2>
                            <p style="margin: 0;">Select Channel</p>
                        </div>
                    `,
                        },
                        {
                            element: ".configure-your-ai-analyzer",
                            intro: `
                        <div style="text-align: center;">
                            <img src="https://picsum.photos/seed/ai/400/200" alt="AI Example" style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;" />
                            <p style="margin: 0;">Set your AI analyzer logic.</p>
                        </div>
                    `,
                        },
                        {
                            element: ".automate-crm-record",
                            intro: `
                        <div style="text-align: center;">
                            <video controls style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;">
                                <source src="https://samplelib.com/lib/preview/mp4/sample-5s.mp4" type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                            <p style="margin: 0;">Setup CRM automation here.</p>
                        </div>
                    `,
                        },
                        {
                            element: ".qualified-lead-conversion",
                            intro: `
                        <div style="text-align: center;">
                            <h2><strong>Hi there!</strong></h2>
                            <p style="margin: 0;">Drop Your Meeting Link</p>
                        </div>
                    `,
                        },
                        {
                            element: document.querySelector(".start-now-btn") as HTMLElement,
                            intro: "Click here to launch the workflow after setting everything up.",
                        },
                    ],
                })
                .start();
      }, []);

    const handleStart = () => { 
        startIntro();
    };

    const loadChannels = useCallback(async () => {
        try {
            const { items } = await integrationApp.integrations.find({ limit: 10 });
            setAllIntegrationChannels(items);
        } catch (err) {
            console.error("Couldn’t load integrations", err);
        } finally {
            setLoading(false);
        }
    }, [integrationApp]);

    useEffect(() => {
        if (!syncResult) return;

        const handleSyncResult = async () => {
            if (Number(syncResult.data.records.length) > 0 && syncResult.data.total_length) {
                if (syncResult.data.records.length === syncResult.data.total_length) {
                    const matrix: LeadData[][] = syncResult?.data?.records?.map((record: any) =>
                        Object.entries(record).map(([key, raw]) => ({
                            key,
                            label: key, // or any nicer label you compute
                            value: raw == null ? "" : JSON.stringify(raw),
                        }))
                    );

                    setPreviewLeadData(matrix);
                    setCompletedModals((prev) => ({ ...prev, CONNECT_CRM: true }));
                    setConnectCRMJobId(null);
                    setModal({ type: ALL_MODAL_TYPES.PREVIEW_LEADS });

                    const nodePayload = {
                        templateId,
                        agentId: id!,
                        nodeOrder: 1,
                        isActive: true,
                        nodeCatalogKey: "template_3_loads_prospects",
                        config: {
                            isRunTimeProcess: true,
                            nodeData: {
                                selectedUseCase,
                                completedModal: [ALL_MODAL_TYPES.CONNECT_CRM, ALL_MODAL_TYPES.USE_CASE, ALL_MODAL_TYPES.PREVIEW_LEADS],
                                sourceModal: ALL_MODAL_TYPES.CONNECT_CRM,
                                previewLeadData: matrix,
                                completedNodeId: 1,
                            },
                        },
                    };

                    const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_loads_prospects");
                    if (existing) {
                        const resp: any = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                        setFlowRunId(resp.flowRunId);
                    } else {
                        const resp: any = await createAgentNode(nodePayload).unwrap();
                        setFlowRunId(resp.flowRunId);
                    }

                    await getAllNodes().unwrap();
                } else {
                    const percent = Math.floor((syncResult.data.records.length / syncResult.data.total_length) * 100);
                    setTaskProgress(percent);
                }
            }
        };

        handleSyncResult();
    }, [syncResult]);

    useEffect(() => {
        let intervalId: ReturnType<typeof setInterval>;
        if (modal.type === ALL_MODAL_TYPES.PROGRESS_LOADER && taskId) {
            intervalId = setInterval(async () => {
                const statusRes = await checkStatus().unwrap();
                
                const currentProgress = statusRes.progress; 
                setTaskProgress(currentProgress);

                 /// progress stuck check with ref
                if (lastProgressRef.current === currentProgress) {
                    sameProgressCountRef.current += 1;
                } else {
                    sameProgressCountRef.current = 0;
                    lastProgressRef.current = currentProgress;
                }

                // If 10 times same = stuck
                if (sameProgressCountRef.current >= 10) {
                    clearInterval(intervalId);
                    setErrorMessage("Please try reloading the page and you`ll be back on track.");
                    setModal({ type: ALL_MODAL_TYPES.PREVIEW_LEADS});
                    setTaskId(null);
                    return;
                }

                 // Normal complete case
                if (statusRes.progress === 100) {
                    clearInterval(intervalId);
                    setPreviewLeadData(statusRes.company_list);
                    setModal({ type: ALL_MODAL_TYPES.PREVIEW_LEADS });
                    // const nodeId = allAgentNodes?.find(n => n.nodeCatalog.key === "template_3_loads_prospects")?.id
                    // if (nodeId) {
                    //     updateAgentNode({
                    //         id: nodeId,
                    //         changes: {
                    //             templateId,
                    //             agentId: id!,
                    //             nodeOrder: 1,
                    //             isActive: true,
                    //             nodeCatalogKey: "template_3_loads_prospects",
                    //             config: {
                    //                 isRunTimeProcess: true,
                    //                 nodeData: {
                    //                     dataType,
                    //                     taskId,
                    //                     previewLeadData: statusRes.company_list,
                    //                     completedModal: [ALL_MODAL_TYPES.PASTE_LINK, ALL_MODAL_TYPES.USE_CASE, ALL_MODAL_TYPES.PREVIEW_LEADS],
                    //                     completedNodeId: 1
                    //                 }
                    //             },
                    //         },
                    //     }).unwrap();
                    // }
                    setTaskId(null);
                }
            }, 5000);
        }
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [modal.type, taskId]);

    useEffect(() => {
        let intervalId: ReturnType<typeof setInterval>;

        if (modal.type === ALL_MODAL_TYPES.PROGRESS_LOADER && nodeRunId) {
            intervalId = setInterval(async () => {
                const result = await checkFlowNodeRunStatus().unwrap();
                const percent = result?.data?.percentage ?? 0;
                setTaskProgress(percent);

                if (percent === 100) {
                    clearInterval(intervalId);
                    setEnrichedDataList(result?.data?.outputData?.enrichedCompanies || []);
                    setModal({ type: ALL_MODAL_TYPES.COMPANY_LIST_TABLE_WITH_DETAILS });
                    setCompletedModals((prev) => ({ ...prev, COMPANY_PROFILE_FIELDS: true }));
                    // const nodeId = allAgentNodes?.find(n => n.nodeCatalog.key === "template_3_enrich_with_linkedIn_insights")?.id
                    // if (nodeId) {
                    //     updateAgentNode({
                    //         id: nodeId,
                    //         changes: {
                    //             templateId,
                    //             agentId: id!,
                    //             nodeOrder: 2,
                    //             isActive: true,
                    //             nodeCatalogKey: "template_3_enrich_with_linkedIn_insights",

                    //             config: {
                    //                 previewLeadDataList: previewLeadData,
                    //                 isRunTimeProcess: true,
                    //                 dataFetchType: dataType === 'Person Profile' ? 'user' : 'company',
                    //                 nodeData: {
                    //                     completedModal: [
                    //                         dataType === 'Person Profile'
                    //                             ? ALL_MODAL_TYPES.CANDIDATE_PROFILE_FIELDS
                    //                             : ALL_MODAL_TYPES.COMPANY_PROFILE_FIELDS
                    //                     ],
                    //                     selectedProfileFields,
                    //                     completedNodeId: 2,
                    //                     nodeRunId,
                    //                 }
                    //             },

                    //         },
                    //     }).unwrap();
                    // }
                    setNodeRunId("");
                }
            }, 5000);
        }

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [modal.type, nodeRunId]);

    useEffect(() => {
        let intervalId: ReturnType<typeof setInterval>;

        if (modal.type === ALL_MODAL_TYPES.PROGRESS_LOADER && aiDataSyncRunId) {
            intervalId = setInterval(async () => {
                const result = await checkAiDataFetchStatus().unwrap();
                const percent = result?.data?.percentage ?? 0;
                setTaskProgress(percent);
                if (percent === 100) {
                    clearInterval(intervalId);
                    // const nodeId = allAgentNodes?.find(n => n.nodeCatalog.key === "template_3_enrich_with_linkedIn_insights")?.id
                    // if (nodeId) {
                    //     updateAgentNode({
                    //         id: nodeId,
                    //         changes: {
                    //             templateId,
                    //             agentId: id!,
                    //             nodeOrder: 3,
                    //             isActive: true,
                    //             nodeCatalogKey: "template_3_let_ai_summarize_and_score_company",
                    //             config: {
                    //                 isRunTimeProcess: true,
                    //                 api_url: "https://py-staging.bellagent.ai/api/v1/multiple-companies-lead",
                    //                 flowRunId,
                    //                 data: {
                    //                     message_data: enrichedDataList.filter((s: any) => !!s.enrichedData),
                    //                     selected_field: Object
                    //                         .entries(selectedProfileFields)
                    //                         .filter(([, section]) => section.enabled)
                    //                         .flatMap(([, section]) => section.selected.map(s => s.key)),
                    //                     prompt: generatedPrompt,
                    //                 },
                    //                 nodeData: {
                    //                     selectedUseCase,
                    //                     prompt: generatedPrompt,
                    //                     enrichedCompaniesFromAi: result?.data?.outputData,
                    //                     completedModal: [ALL_MODAL_TYPES.GENERATE_PROMPT],
                    //                 }
                    //             },

                    //         },
                    //     }).unwrap();
                    // }
                    setAiDataSyncRunId("");
                    setModal({});
                    setCompletedModals((prev) => ({ ...prev, GENERATE_PROMPT: true }));
                    setEnrichedCompaniesFromAi(result?.data?.outputData);
                }
            }, 5000);
        }

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [modal.type, aiDataSyncRunId]);

    useEffect(() => {
        loadChannels();
    }, []);

    useEffect(() => {
        modalStatusRef.current = completedModals;
    }, [completedModals]);

    useEffect(() => {
        dataTypeRef.current = dataType;
    }, [dataType]);

    useEffect(() => {
        if (loading || hasRunIntro.current || isEdit) return;

        hasRunIntro.current = true;

        // Inject custom styles
        const style = document.createElement("style");
        style.innerHTML = `/* Intro.js custom styles */`;
        document.head.appendChild(style);

        // Start intro tour after a short delay
        const timeout = setTimeout(() => {
             startIntro();
        }, 800);

        // Cleanup both timeout and injected style
        return () => {
            clearTimeout(timeout);
            document.head.removeChild(style);
        };
    }, [loading, startIntro]);

    useEffect(() => {
        if (!allAgentNodes?.length) return;

        //marking completed modals as completed
        // const completedFromApi = allAgentNodes.flatMap(n => n.config?.nodeData?.completedModal || []);
        // setCompletedModals(prev => {
        //     const next = { ...prev };
        //     completedFromApi.forEach(modalType => {
        //         if (modalType in next) next[modalType as keyof typeof next] = true;
        //     });
        //     return next;
        // });

        const completedSteps = new Set<number>(allAgentNodes.map((n) => n.config?.nodeData?.completedNodeId));

        // setNodes((nodes) =>
        //     nodes.map((node) => {
        //         const step = Number(node.id);
        //         return {
        //             ...node,
        //             data: {
        //                 ...node.data,
        //                 status: completedSteps.has(step) ? NODE_STATUS.COMPLETED : step < 5 ? NODE_STATUS.PENDING : undefined,
        //             },
        //         };
        //     })
        // );
        setNodes((nodes) =>
            nodes.map((node) => {
                const step = Number(node.id);

                // 🔑 Reset case
                if (resetType === "linkedin-reset") {
                    return {
                        ...node,
                        data: {
                            ...node.data,
                            status: NODE_STATUS.PENDING,
                        },
                    };
                }

                // 🔑 Normal case
                return {
                    ...node,
                    data: {
                        ...node.data,
                        status: completedSteps.has(step)
                            ? NODE_STATUS.COMPLETED
                            : step < 5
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
                // 1️⃣ “Loads Prospects” → sets dataType, previewLeadData & selectedUseCase
                case "template_3_loads_prospects":
                    if (nd.dataType) setDataType(nd.dataType);
                    if (nd.previewLeadData) setPreviewLeadData(nd.previewLeadData);
                    if (nd.selectedUseCase) setSelectedUseCase(nd.selectedUseCase);
                    break;

                // 2️⃣ “Enrich With LinkedIn Insights” → sets selectedProfileFields & nodeRunId
                case "template_3_enrich_with_linkedIn_insights":
                    if (nd.selectedProfileFields) setSelectedProfileFields(nd.selectedProfileFields);
                    if (nd.nodeRunId) setNodeRunId(nd.nodeRunId);
                    break;

                // 3️⃣ “Let AI Summarize & Score Company” → sets generatedPrompt, flowRunId & enrichedCompaniesFromAi
                case "template_3_let_ai_summarize_and_score_company":
                    if (nd.prompt) setGeneratedPrompt(nd.prompt);
                    if (nd.flowRunId) setFlowRunId(nd.flowRunId);
                    if (nd.enrichedCompaniesFromAi) setEnrichedCompaniesFromAi(nd.enrichedCompaniesFromAi);
                    if (nd.nodeRunId) setAiDataSyncRunId(nd.nodeRunId);
                    break;

                // 4️⃣ “Sync to CRM” → sets crmData, selectedCRM, mapping & customerToken
                case "template_3_sync_to_crm":
                    if (nd.crmData) setCrmData(nd.crmData);
                    if (nd.crm) setSelectedCRM(nd.crm);
                    if (nd.mapping) setMapping(nd.mapping);
                    break;

                default:
                    break;
            }
        });

        const firstStepNode = allAgentNodes.find((n) => n.config?.nodeData?.completedNodeId === 1);
        if (!firstStepNode) return;
        const sourceModal = firstStepNode?.config?.nodeData?.sourceModal;
        if (
            isEdit &&
            !completedModals.PASTE_LINK &&
            !completedModals.UPLOAD_GOOGLE_SHEET &&
            !completedModals.MANNUAL_ENTRY &&
            !completedModals.CONNECT_CRM
        )
            setModal({ type: sourceModal });

        setNodes((current) =>
            current.map((node) =>
                node.id === "1"
                    ? {
                        ...node,
                        data: {
                            ...node.data,
                            dropdownOptions: isEdit ? ALL_DROPDOWN_OPTIONS.filter((o) => o.key === sourceModal) : ALL_DROPDOWN_OPTIONS,
                        },
                    }
                    : node
            )
        );
    }, [allAgentNodes]);

    useEffect(() => {
        if (syncResult?.status === "complete") {
            setConnectCRMJobId(null);
            setModal({ type: ALL_MODAL_TYPES.PREVIEW_LEADS });
            setCompletedModals((prev) => ({ ...prev, CONNECT_CRM: true }));
            // you can also save that data into your node here…
        }
    }, [syncResult]);

    useEffect(() => {
        return () => {
            if (crmSyncTimer.current) {
                clearTimeout(crmSyncTimer.current);
            }
        };
    }, []);

    return (
        <ReactFlowProvider>
            <div className="flex items-center pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">LinkedIn Lead Researcher</h2>
                {/* <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div> */}
            </div>
            {loadingToken || creatingAgentNode || syncLoading ? (
                <div className="min-h-[400px] flex items-center justify-center">
                    <SectionLazyLoader />
                </div>
            ) : (
                <div className="min-h-full w-full bg-[#F5F5F5] dark:bg-[#1e1e1e] relative">
                    {/* Absolute positioned top-right button + error */}
                    <div className="absolute top-3 right-3 sm:top-4 sm:right-4 md:top-8 md:right-8 z-10 flex flex-col items-end space-y-2">
                        <button
                            onClick={handleStart}
                            type="button"
                            className="start-now-btn py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                        >
                            Start Now
                        </button>
                        <AutoCloseModal open={!!channelError} message={channelError} type={"error"} onClose={() => setChannelError(null)} />
                    </div>
                    <div className="flex flex-col h-full justify-center flex-1 items-center relative z-1">
                        <div className="w-full relative">
                            <DagEngineCore nodes={nodes} setNodes={setNodes} onNodesChange={onNodesChange} />
                        </div>
                    </div>
                </div>
            )}

            <UseCaseModal
                open={modal.type === ALL_MODAL_TYPES.USE_CASE}
                onClose={() => setModal({})}
                onSubmit={(businessFunction, useCaseType) => {
                    setSelectedUseCase({ businessFunction, useCaseType });
                    setCompletedModals((prev) => ({ ...prev, USE_CASE: true }));
                    setModal({});
                    setNodes((nodes) =>
                        nodes.map((n) => {
                            if (n.id !== "1") return n;
                            return {
                                ...n,
                                data: { ...n.data, dropdownOptions: ALL_DROPDOWN_OPTIONS },
                            };
                        })
                    );
                }}
            />

            {modal.type === ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET && (
                <UploadGoogleSheet
                    open={modal.type === ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET}
                    onClose={() => setModal({})}
                    isEdit={isEdit}
                    initialType={dataType as "Person Profile" | "Business Profile"}
                    onSubmit={async (response, type) => {
                        setDataType(type);
                        setTaskProgress(0);
                        setTaskId(response.task_id);
                        setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
                        setCompletedModals((prev) => ({ ...prev, UPLOAD_GOOGLE_SHEET: true }));

                        const nodePayload = {
                            templateId,
                            agentId: id!,
                            nodeOrder: 1,
                            isActive: true,
                            nodeCatalogKey: "template_3_loads_prospects",
                            config: {
                                isRunTimeProcess: true,
                                nodeData: {
                                    dataType: type,
                                    selectedUseCase,
                                    taskId: response.task_id,
                                    completedModal: [ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET, ALL_MODAL_TYPES.USE_CASE, ALL_MODAL_TYPES.PREVIEW_LEADS],
                                    completedNodeId: 1,
                                    sourceModal: ALL_MODAL_TYPES.UPLOAD_GOOGLE_SHEET,
                                },
                            },
                        };

                        const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_loads_prospects");
                        if (existing) {
                            const resp: any = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                            setFlowRunId(resp.flowRunId);
                        } else {
                            const resp: any = await createAgentNode(nodePayload).unwrap();
                            setFlowRunId(resp.flowRunId);
                        }

                        // const resp: any = await createAgentNode(nodePayload).unwrap();
                        // setFlowRunId(resp.flowRunId);
                        await getAllNodes().unwrap();
                    }}
                />
            )}

            {modal.type === ALL_MODAL_TYPES.PASTE_LINK && (
                <PasteLinkModal
                    open={modal.type === ALL_MODAL_TYPES.PASTE_LINK}
                    initialType={dataType as "Person Profile" | "Business Profile"}
                    onClose={() => setModal({})}
                    isEdit={isEdit}
                    onSubmit={async (response, type) => {
                        setDataType(type);
                        setTaskProgress(0);
                        setTaskId(response.task_id);
                        setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
                        setCompletedModals((prev) => ({ ...prev, PASTE_LINK: true }));

                        const nodePayload = {
                            templateId,
                            agentId: id!,
                            nodeOrder: 1,
                            isActive: true,
                            nodeCatalogKey: "template_3_loads_prospects",
                            config: {
                                isRunTimeProcess: true,
                                nodeData: {
                                    dataType: type,
                                    selectedUseCase,
                                    taskId: response.task_id,
                                    completedModal: [ALL_MODAL_TYPES.PASTE_LINK, ALL_MODAL_TYPES.USE_CASE, ALL_MODAL_TYPES.PREVIEW_LEADS],
                                    completedNodeId: 1,
                                    sourceModal: ALL_MODAL_TYPES.PASTE_LINK,
                                },
                            },
                        };

                        const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_loads_prospects");
                        if (existing) {
                            const resp: any = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                            setFlowRunId(resp.flowRunId);
                        } else {
                            const resp: any = await createAgentNode(nodePayload).unwrap();
                            setFlowRunId(resp.flowRunId);
                        }

                        // const resp: any = await createAgentNode(nodePayload).unwrap();
                        // setFlowRunId(resp.flowRunId);
                        await getAllNodes().unwrap();
                    }}
                />
            )}

            <AutomateCrmDialog
                options={allIntegrationChannels
                    .filter((ac) => !!["hubspot", "salesforce", "zoho-crm"].includes(ac.key))
                    .map((ch) => ({
                        id: ch.id,
                        value: ch.key,
                        label: ch.name,
                        img: typeof ch.logoUri === "string" ? ch.logoUri : "",
                    }))}
                open={modal.type === ALL_MODAL_TYPES.CONNECT_CRM}
                onClose={() => setModal({})}
                onSubmit={async (crmId) => {
                    setModal({});
                    await integrationApp.integration(crmId).open({
                        onClose: async () => {
                            console.log("Integration UI closed");
                            try {
                                setSyncLoading(true);
                                const conns = await integrationApp.connections.find({ integrationId: crmId });
                                const active = conns.items.find((c) => !c.disconnected);
                                console.log(active);
                                console.log("selected CRM keyName => ", active?.integration?.key);
                                if (!active?.integration?.key) return console.log("key is missing");
                                setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });

                                crmSyncTimer.current = window.setTimeout(async () => {
                                    const { jobId } = await initiateCrmSync({
                                        customer_internal_id: id!,
                                        crm_selection: active?.integration?.key || "",
                                    }).unwrap();
                                    setConnectCRMJobId(jobId);
                                }, 15000);
                            } catch (err) {
                                console.error("Failed:", err);
                            } finally {
                                setSyncLoading(false);
                            }
                        },
                    });
                }}
            />

            {modal.type === ALL_MODAL_TYPES.MANNUAL_ENTRY && (
                <MannualEntryModal
                    open={modal.type === ALL_MODAL_TYPES.MANNUAL_ENTRY}
                    isEdit={isEdit}
                    onClose={() => setModal({})}
                    initialType={dataType as "Person Profile" | "Business Profile"}
                    onSubmit={async (previewLeadDataList, type) => {
                        setPreviewLeadData(previewLeadDataList);
                        setDataType(type);
                        setModal({ type: ALL_MODAL_TYPES.PREVIEW_LEADS });
                        setCompletedModals((prev) => ({ ...prev, MANNUAL_ENTRY: true }));

                        const nodePayload = {
                            templateId,
                            agentId: id!,
                            nodeOrder: 1,
                            isActive: true,
                            nodeCatalogKey: "template_3_loads_prospects",
                            config: {
                                isRunTimeProcess: true,
                                nodeData: {
                                    dataType: type,
                                    selectedUseCase,
                                    completedModal: [ALL_MODAL_TYPES.MANNUAL_ENTRY, ALL_MODAL_TYPES.USE_CASE, ALL_MODAL_TYPES.PREVIEW_LEADS],
                                    previewLeadData: previewLeadDataList,
                                    completedNodeId: 1,
                                    sourceModal: ALL_MODAL_TYPES.MANNUAL_ENTRY,
                                },
                            },
                        };
                        const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_loads_prospects");
                        if (existing) {
                            const resp: any = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                            setFlowRunId(resp.flowRunId);
                        } else {
                            const resp: any = await createAgentNode(nodePayload).unwrap();
                            setFlowRunId(resp.flowRunId);
                        }

                        // const resp: any = await createAgentNode(nodePayload).unwrap();
                        // setFlowRunId(resp.flowRunId);
                        await getAllNodes().unwrap();
                    }}
                />
            )}

            {modal.type === ALL_MODAL_TYPES.PREVIEW_LEADS && (
                <LeadPreviewModal
                    open={modal.type === ALL_MODAL_TYPES.PREVIEW_LEADS}
                    onClose={() => {
                    setModal({});
                    setErrorMessage(null); // close time msg reset
                    }}
                    data={previewLeadData}
                    message={errorMessage} 
                    onSubmit={async () => {
                        setCompletedModals((prev) => ({ ...prev, PREVIEW_LEADS: true }));

                        if (dataType === "Person Profile") setModal({ type: ALL_MODAL_TYPES.CANDIDATE_PROFILE_FIELDS });
                        else if (dataType === "Business Profile") setModal({ type: ALL_MODAL_TYPES.COMPANY_PROFILE_FIELDS });
                    }}
                />
            )}

            <CandidateLinkedInProfileFieldSelection
                open={modal.type === ALL_MODAL_TYPES.CANDIDATE_PROFILE_FIELDS}
                onClose={() => setModal({})}
                initialConfig={selectedProfileFields}
                isEdit={isEdit}
                onSubmit={async (config) => {
                    setSelectedProfileFields(config);
                    const nodePayload = {
                        templateId,
                        agentId: id!,
                        nodeOrder: 2,
                        isActive: true,
                        nodeCatalogKey: "template_3_enrich_with_linkedIn_insights",
                        config: {
                            previewLeadDataList: previewLeadData,
                            isRunTimeProcess: true,
                            dataFetchType: "user",
                            flowRunId,
                            nodeData: {
                                completedModal: [ALL_MODAL_TYPES.CANDIDATE_PROFILE_FIELDS],
                                selectedProfileFields: config,
                                dataType: "Person Profile",
                                completedNodeId: 2,
                            },
                        },
                    };
                    const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_enrich_with_linkedIn_insights");
                    if (existing) {
                        const resp: any = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                        setNodeRunId(resp.nodeRunId);
                    } else {
                        const resp: any = await createAgentNode(nodePayload).unwrap();
                        setNodeRunId(resp.nodeRunId);
                        // setFlowRunId(resp.flowRunId);
                    }

                    // const resp: any = await createAgentNode(nodePayload).unwrap();
                    // setNodeRunId(resp.nodeRunId);
                    // setFlowRunId(resp.flowRunId);
                    await getAllNodes().unwrap();

                    setTaskProgress(0);
                    setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
                    setCompletedModals((prev) => ({ ...prev, CANDIDATE_PROFILE_FIELDS: true }));
                }}
            />

            <CompanyLinkedInProfileFieldSelection
                open={modal.type === ALL_MODAL_TYPES.COMPANY_PROFILE_FIELDS}
                onClose={() => setModal({})}
                isEdit={isEdit}
                initialConfig={selectedProfileFields}
                onSubmit={async (config) => {
                    setSelectedProfileFields(config);
                    const nodePayload = {
                        templateId,
                        agentId: id!,
                        nodeOrder: 2,
                        isActive: true,
                        nodeCatalogKey: "template_3_enrich_with_linkedIn_insights",
                        config: {
                            previewLeadDataList: previewLeadData,
                            isRunTimeProcess: true,
                            dataFetchType: "company",
                            flowRunId,
                            nodeData: {
                                completedModal: [ALL_MODAL_TYPES.COMPANY_PROFILE_FIELDS],
                                selectedProfileFields: config,
                                dataType: "Business Profile",
                                completedNodeId: 2,
                            },
                        },
                    };

                    const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_enrich_with_linkedIn_insights");
                    if (existing) {
                        const resp: any = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                        setNodeRunId(resp.nodeRunId);
                    } else {
                        const resp: any = await createAgentNode(nodePayload).unwrap();
                        setNodeRunId(resp.nodeRunId);
                        // setFlowRunId(resp.flowRunId);
                    }
                    // const resp: any = await createAgentNode(nodePayload).unwrap();
                    // setNodeRunId(resp.nodeRunId);
                    // setFlowRunId(resp.flowRunId);
                    await getAllNodes().unwrap();

                    setTaskProgress(0);
                    setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
                    setCompletedModals((prev) => ({ ...prev, COMPANY_PROFILE_FIELDS: true }));
                    setNodes((prevNodes) =>
                        prevNodes.map((node) => (node.id === "2" ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } } : node))
                    );
                }}
            />

            <EnrichWithLinkedInInsightTableModal
                open={modal.type === ALL_MODAL_TYPES.COMPANY_LIST_TABLE_WITH_DETAILS}
                onClose={() => setModal({})}
                data={enrichedDataList}
                selectedFields={selectedProfileFields}
                onSubmit={async () => {
                    setModal({ type: ALL_MODAL_TYPES.GENERATE_PROMPT });
                    setCompletedModals((prev) => ({ ...prev, COMPANY_LIST_TABLE_WITH_DETAILS: true }));
                }}
            />

            {modal.type === ALL_MODAL_TYPES.GENERATE_PROMPT && (
                <GeneratePromptModal
                    open={modal.type === ALL_MODAL_TYPES.GENERATE_PROMPT}
                    onClose={() => setModal({})}
                    isEdit={isEdit}
                    selectedUseCase={selectedUseCase}
                    AiAgentName={AgentData?.name || ""}
                    onSubmit={async (prompt) => {
                        setGeneratedPrompt(prompt);
                        try {
                            const nodePayload = {
                                templateId,
                                agentId: id!,
                                nodeOrder: 3,
                                isActive: true,
                                nodeCatalogKey: "template_3_let_ai_summarize_and_score_company",
                                config: {
                                    isRunTimeProcess: true,
                                    api_url: "https://py-staging.bellagent.ai/api/v1/multiple-companies-lead",
                                    flowRunId,
                                    data: {
                                        message_data: enrichedDataList.filter((s: any) => !!s.enrichedData),
                                        selected_field: Object.entries(selectedProfileFields)
                                            .filter(([, section]) => section.enabled)
                                            .flatMap(([, section]) => section.selected.map((s) => s.key)),
                                        prompt,
                                    },
                                    nodeData: {
                                        completedModal: [ALL_MODAL_TYPES.GENERATE_PROMPT],
                                        completedNodeId: 3,
                                        selectedUseCase,
                                        prompt,
                                    },
                                },
                            };

                            const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_let_ai_summarize_and_score_company");
                            if (existing) {
                                const resp: any = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                                setAiDataSyncRunId(resp.nodeRunId);
                            } else {
                                const resp: any = await createAgentNode(nodePayload).unwrap();
                                setAiDataSyncRunId(resp.nodeRunId);
                                // setFlowRunId(resp.flowRunId);
                            }
                            // const resp: any = await createAgentNode(nodePayload).unwrap();
                            // setAiDataSyncRunId(resp.nodeRunId);
                            // setFlowRunId(resp.flowRunId);
                            await getAllNodes().unwrap();

                            setTaskProgress(0);
                            setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
                        } catch (err) {
                            console.error("⚠️ scoring failed", err);
                        }
                    }}
                />
            )}

            <AutomateCrmDialog
                options={[
                    ...allIntegrationChannels
                        .filter((ac) => !!["hubspot", "salesforce", "zoho-crm"].includes(ac.key))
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
                    // Handle special case for no CRM selected
                    if (crmId === "no-crm") {
                        try {
                            const nodePayload = {
                                templateId,
                                agentId: id!,
                                nodeOrder: 4,
                                isActive: true,
                                nodeCatalogKey: "template_3_sync_to_crm",
                                config: {
                                    flowRunId,
                                    enrichedCompaniesFromAi: enrichedCompaniesFromAi.enriched_companies,
                                    isRunTimeProcess: true,
                                    crm: "no-crm",
                                    profileType: dataType,
                                    nodeData: {
                                        completedModal: [ALL_MODAL_TYPES.MAP_WITH_CRM, ALL_MODAL_TYPES.SYNC_CRM],
                                        completedNodeId: 4,
                                    },
                                },
                            } as const;

                            const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_sync_to_crm");
                            if (existing) {
                                await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                            } else {
                                await createAgentNode(nodePayload).unwrap();
                            }
                            await getAllNodes().unwrap();
                            setCompletedModals((prev) => ({ ...prev, MAP_WITH_CRM: true, SYNC_CRM: true }));
                            setModal({});
                        } catch (err) {
                            console.error("Failed to save no-crm selection:", err);
                        }
                        return;
                    }

                    // Default flow for real CRMs
                    setModal({});
                    await integrationApp.integration(crmId).open({
                        onClose: async () => {
                            console.log("Integration UI closed");
                            try {
                                const conns = await integrationApp.connections.find({ integrationId: crmId });
                                const active = conns.items.find((c) => !c.disconnected);
                                if (active) {
                                    setCrmData(active);
                                    setModal({ type: ALL_MODAL_TYPES.MAP_WITH_CRM });
                                    setSelectedCRM(active.integration?.key || "");
                                    const { token } = await generateToken({ customerId: id! }).unwrap();
                                    setCustomerToken(token);
                                }
                                console.log("{ active, conns }:", { active, conns });
                            } catch (err) {
                                console.error("Failed to fetch Gmail config:", err);
                            }
                        },
                    });
                }}
            />

            {modal.type === ALL_MODAL_TYPES.MAP_WITH_CRM && (
                <MapCrmModal3
                    data={enrichedCompaniesFromAi}
                    selectedCRM={selectedCRM}
                    selectionType={dataType}
                    open={modal.type === ALL_MODAL_TYPES.MAP_WITH_CRM}
                    onClose={() => setModal({})}
                    customerToken={customerToken}
                    onSubmit={async (mapping) => {
                        setCompletedModals((prev) => ({ ...prev, MAP_WITH_CRM: true }));
                        setModal({});
                        setMapping(mapping);
                        try {
                            const nodePayload = {
                                templateId,
                                agentId: id!,
                                nodeOrder: 4,
                                isActive: true,
                                nodeCatalogKey: "template_3_sync_to_crm",
                                config: {
                                    flowRunId,
                                    enrichedCompaniesFromAi: enrichedCompaniesFromAi.enriched_companies,
                                    isRunTimeProcess: true,
                                    crmData: crmData,
                                    crm: selectedCRM,
                                    syncDataSet: mapping,
                                    profileType: dataType,
                                    CustomerToken: customerToken,
                                    nodeData: {
                                        completedModal: [ALL_MODAL_TYPES.MAP_WITH_CRM, ALL_MODAL_TYPES.SYNC_CRM],
                                        mapping,
                                        completedNodeId: 4,
                                    },
                                },
                            };
                            const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_3_sync_to_crm");
                            if (existing) {
                                await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                            } else {
                                await createAgentNode(nodePayload).unwrap();
                            }

                            // await createAgentNode(nodePayload).unwrap();
                            await getAllNodes().unwrap();
                            setCompletedModals((prev) => ({ ...prev, SYNC_CRM: true }));
                        } catch (err) {
                            console.error("❌ Failed to create agent node:", err);
                        }
                    }}
                />
            )}

            <DataProcessingLoaderModal open={modal.type === ALL_MODAL_TYPES.PROGRESS_LOADER} onClose={() => { }} progress={taskProgress} />
        </ReactFlowProvider>
    );
};

export default AddAiAgentWorkFlow3Page;
