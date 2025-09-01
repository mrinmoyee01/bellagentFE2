import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { applyNodeChanges, ReactFlowProvider } from "@xyflow/react";
import type { Node } from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import "intro.js/introjs.css";
import type { Integration } from "@integration-app/sdk";
import { IntegrationAppClient } from "@integration-app/sdk";
import introJs from "intro.js";
import { toast } from "react-toastify";

import MapCrmModal1 from "./components/MapCrmModal1";

import { pagePaths } from "@/configs/pagePaths";
// import { useIntegrationApp } from '@integration-app/react';

import { WhatsAppLoginDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/WhatsAppLoginDialog.tsx";
import { AutomateCrmDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/AutomateCrmDialog";
import { QualifiedDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/QualifiedDialog.tsx";
import ConfigureAnalyzerDialog from "@/pages/dashboard/Subscriber/AiAgents/components/ConfigureAnalyzerDialog.tsx";
import { AutomateRecordDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/AutomateRecordDialog.tsx";
import { DagEngineCore } from "@/pages/dashboard/Subscriber/AiAgents/components/DagEngineCore.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
// import { useGetConnectorChannelsQuery } from '@/store/api/connectorChannelApi';
// import { useGetTemplateAppsByTemplateQuery } from '@/store/api/templateAppApi';
import { useGenerateCustomerTokenMutation } from "@/store/api/integrationAppApi";
import { useCreateAgentNodeMutation, useGetAllNodesForAgentQuery, useUpdateAgentNodeMutation } from "@/store/api/agentNodeApi";
// import MapCrmModal from './components/MapCrmModal';
import { NODE_STATUS } from "@/helpers/constants";
import { useEvaluateLeadMutation } from "@/store/api/aiApisViaBackend";
import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";

const template1ChannelKeys = [
    "whatsapp",
    "facebook-messenger",
    // 'messenger',
    "instagram-messenger",
    "gmail",
    "website_chatbot",
];

// const ALL_MODAL_TYPES = {
//     USE_CASE: "USE_CASE",
//     PASTE_LINK: "PASTE_LINK",
//     MANNUAL_ENTRY: "MANNUAL_ENTRY",
//     UPLOAD_GOOGLE_SHEET: "UPLOAD_GOOGLE_SHEET",
//     CONNECT_CRM: "CONNECT_CRM",

//     PREVIEW_LEADS: "PREVIEW_LEADS",
//     CANDIDATE_PROFILE_FIELDS: "CANDIDATE_PROFILE_FIELDS",
//     COMPANY_PROFILE_FIELDS: "COMPANY_PROFILE_FIELDS",

//     COMPANY_LIST_TABLE_WITH_DETAILS: "COMPANY_LIST_TABLE_WITH_DETAILS",
//     GENERATE_PROMPT: "GENERATE_PROMPT",
//     SCORING_WITH_AI: "SCORING_WITH_AI",

//     SYNC_CRM: "SYNC_CRM",
//     MAP_WITH_CRM: "MAP_WITH_CRM",

//     PROGRESS_LOADER: "PROGRESS_LOADER",
// } as const;

// export type ModalTypes = (typeof ALL_MODAL_TYPES)[keyof typeof ALL_MODAL_TYPES];

const selectionType = "Person Profile";
// const selectionType = "Business Profile";

const AddAiAgentWorkFlow1Page = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const templateId = new URLSearchParams(location.search).get("templateId")!;
    const [generateToken, { isLoading: loadingToken }] = useGenerateCustomerTokenMutation();
    const [createAgentNode, { isLoading: creatingAgentNode }] = useCreateAgentNodeMutation();
    const [updateAgentNode] = useUpdateAgentNodeMutation();
    const [allIntegrationChannels, setAllIntegrationChannels] = useState<Integration[]>([]);
    const { refetch: getAllNodes, data: allAgentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });
    const isEdit = location.pathname.includes("/edit");
    // const [modal, setModal] = useState<{ type?: ModalTypes; data?: any }>({});
    const [updatedPrompt, setUpdatedPrompt] = useState("");
    const [evaluateLead, { data: leadEvaluation, isLoading: evaluatingLead }] = useEvaluateLeadMutation();
    const [getUploadUrl] = useGetPresignedS3UrlMutation();
    const [customerToken, setCustomerToken] = useState("");
    const [selectedCRM, setSelectedCRM] = useState("");
    const [crmActiveConnection, setCrmActiveConnection] = useState<any>(null);
    const [formDataNode2, setFormDataNode2] = useState<any>(null);
    const [qualifiedData, setQualifiedData] = useState<{ link: string; note: string } | null>(null);

    const [selectedChannel, setSelectedChannel] = useState<string>("");
    const [channelError, setChannelError] = useState<string | null>(null);
    const [dialogStates, setDialogStates] = useState({
        inputChannel: false,
        configure: false,
        crm: false,
        record: false,
        qualified: false,
        deployment: false,
        mapCrmData: false,
    });
    const [nodeStatus, setNodeStatus] = useState({
        inputChannel: false,
        configure: false,
        crm: false,
        qualified: false,
        deployment: false,
        mapCrmData: false,
    });



    const nodeStatusRef = useRef(nodeStatus);

    const hasRunIntro = useRef<boolean>(false);

    const fetchToken = useCallback(async (): Promise<string> => {
        const { token } = await generateToken({ customerId: id! }).unwrap();
        setCustomerToken(token);
        return token;
    }, [id]);

    const integrationApp = new IntegrationAppClient({ fetchToken });

    const [loading, setLoading] = useState<boolean>(true);
    const [channelOptions, setChannelOptions] = useState<any[]>([]);
    const [nodes, setNodes] = useState<Node[]>([
        {
            id: "1",
            type: "dropdownNode",
            position: { x: 0, y: 200 },
            data: {
                label: "Select Channel",
                channelOptions: channelOptions,
                status: NODE_STATUS.PENDING,
                onChange: (value: string) => {
                    setSelectedChannel(value);
                    const selected = channelOptions.find((item) => item.value === value);
                    if (selected?.onClick) selected.onClick();

                    setNodes((prev) => prev.map((node) => (node.id === "1" ? { ...node, data: { ...node.data, value } } : node)));
                },
            },
            className: "select-channel-node",
        },
        {
            id: "2",
            type: "textNode",
            position: { x: 280, y: 200 },
            data: {
                label: "Analyzer Config",
                text: "",
                status: NODE_STATUS.PENDING,
                onThreeDots: () => {
                    if (nodeStatusRef.current.inputChannel) setDialogStates((d) => ({ ...d, configure: true }));
                    else toast.warning("Please complete the previous step before proceeding.");
                },
            },
            className: "configure-your-ai-analyzer",
        },
        {
            id: "3",
            type: "textNode",
            position: { x: 560, y: 200 },
            data: {
                label: "CRM Automation",
                status: NODE_STATUS.PENDING,
                text: "",
                onThreeDots: () => {
                    if (nodeStatusRef.current.configure) setDialogStates((d) => ({ ...d, crm: true }));
                    else toast.warning("Please complete the previous step before proceeding.");
                },
            },
            className: "automate-crm-record",
        },
        {
            id: "4",
            type: "textNode",
            position: { x: 840, y: 200 },
            data: {
                text: "",
                status: NODE_STATUS.PENDING,
                label: "Qualified lead conversion ",
                onThreeDots: () => {
                    if (nodeStatusRef.current.mapCrmData) setDialogStates((d) => ({ ...d, qualified: true }));
                    else toast.warning("Please complete the previous step before proceeding.");
                },
            },
            className: "qualified-lead-conversion",
        },
        {
            id: "5",
            type: "textNode",
            position: { x: 1120, y: 200 },
            data: {
                text: "",
                label: "Deployment",
                onThreeDots: async () => {
                    if (nodeStatusRef.current.qualified) {
                        navigate(`${pagePaths.aiAgent.addDeployment1(id!)}?channel=${encodeURIComponent(selectedChannel)}`);
                    } else toast.warning("Please complete the previous step before proceeding.");
                },
            },
            className: "deployment",
        },
    ]);

    const onNodesChange = useCallback((changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)), []);

    const waitForIntegrationIframeLoad = (): Promise<void> => {
        return new Promise((resolve) => {
            const checkIframe = () => {
                const iframe = document.getElementById("__integration-app-popup") as HTMLIFrameElement;
                if (iframe) {
                    if (iframe.contentWindow?.document.readyState === "complete") {
                        resolve();
                    } else {
                        iframe.onload = () => resolve();
                    }
                } else {
                    requestAnimationFrame(checkIframe);
                }
            };
            checkIframe();
        });
    };
    const handleConnect = async (integrationId: string, channelKey?: string) => {
        setLoading(true);
        await integrationApp.integration(integrationId).open({
            onClose: async () => {
                console.log("Integration UI closed");
                console.log(channelKey);
                try {
                    const conns = await integrationApp.connections.find({ integrationId });
                    const active = conns.items.find((c) => !c.disconnected);
                    if (active) {
                        try {
                            const nodePayload = {
                                templateId,
                                agentId: id!,
                                nodeOrder: 1,
                                isActive: true,
                                nodeCatalogKey: "select_channel", //"key": "select_channel",
                                config: {
                                    active,
                                    nodeData: {
                                        completedModal: ["inputChannel"],
                                        completedNodeId: 1,
                                        selectedChannel: selectedChannel || channelKey,
                                        active,
                                    },
                                },
                            };

                            const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "select_channel");
                            if (existing) {
                                await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                            } else {
                                await createAgentNode(nodePayload).unwrap();
                            }
                            await getAllNodes().unwrap();
                            handleDialogSubmit("inputChannel");
                            setSelectedChannel(selectedChannel || channelKey || "");
                        } catch (err) {
                            console.error("❌ Failed to create agent node:", err);
                        }
                    } else {
                        try {
                            await updateAllNodes();
                        } catch (err) {
                            console.error("❌ Failed to reset agent node after disconnect:", err);
                        }
                        // UI state reset
                        setSelectedChannel("");
                        setNodeStatus((prev) => ({
                            ...prev,
                            inputChannel: false,
                            configure: false,
                            crm: false,
                            qualified: false,
                            deployment: false,
                            mapCrmData: false,
                        }));
                        setDialogStates((prev) => ({
                            ...prev,
                            inputChannel: false,
                            configure: false,
                            crm: false,
                            record: false,
                            qualified: false,
                            deployment: false,
                            mapCrmData: false,
                        }));
                    }
                } catch (err) {
                    console.error("Failed to fetch Gmail config:", err);
                }
            },
        });
        await waitForIntegrationIframeLoad();

        setLoading(false);
    };

    const handleDialogSubmit = (key: keyof typeof nodeStatus) => {
        setNodeStatus((prev) => ({ ...prev, [key]: true }));
        setDialogStates((prev) => ({ ...prev, [key]: false }));
    };

    const handleStart = () => {
        if (nodeStatusRef.current.qualified) {
            navigate(`${pagePaths.aiAgent.addDeployment3(id!)}?channel=${encodeURIComponent(selectedChannel)}`);
        } else toast.warning("Please complete all the Nodes.");
    };

    const loadChannels = async () => {
        try {
            const { items } = await integrationApp.integrations.find({ limit: 50 });
            setAllIntegrationChannels(items);

            const integrationAppChannels = items.map((item) => {
                return {
                    label: item.name,
                    value: item.key,
                    type: "integration_app",
                    icon: item.logoUri,
                    onClick: () => {
                        return handleConnect(item.id, item.key.toLowerCase());
                    },
                };
            });

            const allChannels = [...integrationAppChannels];

            const filteredAndSorted = template1ChannelKeys.map((key) => allChannels.find((channel) => channel.value === key)).filter(Boolean); // remove any undefined values

            setChannelOptions(filteredAndSorted);
        } catch (err) {
            console.error("Couldn’t load integrations", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isEdit || !selectedChannel || channelOptions.length === 0) return;

        // if we already only have the one we want, bail out
        if (channelOptions.length === 1 && channelOptions[0].value === selectedChannel) {
            return;
        }

        // otherwise filter down to just the saved channel
        const filtered = channelOptions.filter((o) => o.value === selectedChannel);

        setChannelOptions(filtered);

        // and inject it into your React-Flow node so the UI shows the selected value
        setNodes((ns) => ns.map((n) => (n.id === "1" ? { ...n, data: { ...n.data, value: selectedChannel } } : n)));
    }, [isEdit, selectedChannel, channelOptions]);

    useEffect(() => {
        nodeStatusRef.current = nodeStatus;
    }, [nodeStatus]);

    useEffect(() => {
        loadChannels();
    }, []);

    useEffect(() => {
        if (loading || hasRunIntro.current || isEdit) return;
        hasRunIntro.current = true;

        // Inject MUI-style overrides
        const style = document.createElement("style");
        style.innerHTML = `
            .introjs-tooltip {
                border-radius: 12px !important;
                padding: 14px !important;
                background-color: #f5f5f5 !important;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1) !important;
                color: #333 !important;
                font-family: 'Roboto', 'Helvetica', 'Arial', sans-serif !important;
            }

            .introjs-tooltiptext {
                padding: 0 !important;
                text-align: center !important;
            }

            .introjs-progressbar {
                display: none !important;
            }

            .introjs-helperLayer {
                border-radius: 12px !important;
            }

            .introjs-tooltipbuttons {
                justify-content: space-between !important;
                padding-top: 16px !important;
            }

            .introjs-button {
                border-radius: 8px !important;
                padding: 6px 16px !important;
                font-weight: 600 !important;
                font-size: 14px !important;
                text-transform: none !important;
                text-shadow: 0px 0px 0px !important;
            }

            .introjs-button.introjs-nextbutton,
            .introjs-button.introjs-donebutton {
                background-color: var(--brand-600); !important;
                color: white !important;
            }

            .introjs-button.introjs-prevbutton {
                background-color: #e0e0e0 !important;
                color: #333 !important;
            }

            .introjs-skipbutton {
                position: absolute;
                top: 0;
                right: 0;
                display: inline-block;
                width: 30px;
                height: 0px !important;
                line-height: 12px !important;
                color: #616161;
                font-size: 22px;
                cursor: pointer;
                font-weight: 600;
                text-align: center;
                text-decoration: none;
            }
            
            .introjs-progress {
                box-sizing: content-box;
                overflow: hidden;
                height: 0px;
                margin: 0px;
                border-radius: 4px;
                background-color: #e0e0e0;
            }
        `;
        document.head.appendChild(style);

        const intro = introJs();

        intro.setOptions({
            showBullets: true, // ✅ Show dots
            showProgress: true, // ✅ Show progress bar
            nextLabel: "Next",
            prevLabel: "Back",
            doneLabel: "Finish",
            steps: [
                {
                    element: ".select-channel-node",
                    position: "top",
                    intro: `
                        <div>
                        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 600;">Hi there!</h2>
                        <p style="margin: 0; font-size: 16px;">Select Channel</p>
                        </div>
                    `,
                },
                {
                    element: ".configure-your-ai-analyzer",
                    position: "right",
                    intro: `
                        <div>
                        <img src="https://picsum.photos/seed/ai/400/200" alt="AI" style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;" />
                        <p style="margin: 0; font-size: 16px;">Set your AI analyzer logic.</p>
                        </div>
                    `,
                },
                {
                    element: ".automate-crm-record",
                    position: "right",
                    intro: `
                        <div>
                        <video controls style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;">
                            <source src="https://samplelib.com/lib/preview/mp4/sample-5s.mp4" type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                        <p style="margin: 0; font-size: 16px;">Setup CRM automation here.</p>
                        </div>
                    `,
                },
                {
                    element: ".qualified-lead-conversion",
                    position: "top",
                    intro: `
                        <div>
                        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 600;">Hi there!</h2>
                        <p style="margin: 0; font-size: 16px;">Drop Your Meeting Link</p>
                        </div>
                    `,
                },
                {
                    element: ".deployment",
                    position: "top",
                    intro: `
                        <div>
                        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 600;">Hi there!</h2>
                        <p style="margin: 0; font-size: 16px;">Your AI Agent is ready</p>
                        </div>
                    `,
                },
                {
                    element: document.querySelector(".start-now-btn") as HTMLElement,
                    intro: `
                        <p style="margin: 0; font-size: 16px;">Click here to launch the workflow after setting everything up.</p>
                    `,
                },
            ],
        });

        const timeout = setTimeout(() => {
            intro.start();
        }, 300);

        return () => {
            clearTimeout(timeout);
            document.head.removeChild(style);
        };
    }, [loading, isEdit]);

    useEffect(() => {
        if (!allAgentNodes?.length) return;

        // marking completed modals as completed
        const completedFromApi = allAgentNodes.flatMap((n) => n.config?.nodeData?.completedModal || []);
        completedFromApi.forEach((modalType) => {
            if (modalType in nodeStatus) {
                handleDialogSubmit(modalType as keyof typeof nodeStatus);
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
                        status: completedSteps.has(step) ? NODE_STATUS.COMPLETED : step < 5 ? NODE_STATUS.PENDING : undefined,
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
                                nd.formData.knowledgeSourceFile ?? (apiNode.config as any)?.knowledgeSourceFile
                        });
                    }
                    break;

                case "calendly_booking":
                    if (nd.formData) setQualifiedData(nd.formData);
                    break;

                case "select_channel":
                    if (nd.selectedChannel) {
                        setSelectedChannel(nd.selectedChannel);
                        setNodes((prev) =>
                            prev.map((node) => (node.id === "1" ? { ...node, data: { ...node.data, value: nd.selectedChannel } } : node))
                        );
                    }

                    break;

                default:
                    break;
            }
        });
    }, [allAgentNodes]);

    const updateAllNodes = async () => {
        try {
            const refetched = await getAllNodes().unwrap();
            const latestNodes = (refetched ?? allAgentNodes ?? []);

            const updates = latestNodes
                .map(async (n) => {
                    const key = n.nodeCatalog.key as string;
                    const order = (n.nodeOrder ?? undefined) as number | undefined;

                    const changes = {
                        templateId,
                        agentId: id!,
                        nodeCatalogKey: key,
                        nodeOrder: order,
                        isActive: false,
                        config: {
                            nodeData: {
                                completedModal: [],
                                completedNodeId: undefined,
                            },
                        },
                    };
                    return updateAgentNode({ id: n.id, changes }).unwrap();
                });

            await Promise.all(updates);
            await (getAllNodes as any)().unwrap?.();
        } catch (err) {
            console.error("❌ Failed to persist pending state for all nodes:", err);
        }
    };

    return (
        <ReactFlowProvider>
            <div className="flex items-center pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4"> Inbound Lead Qualifier </h2>
                {/* <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div> */}
            </div>
            {loadingToken || creatingAgentNode || evaluatingLead ? (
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
                            <DagEngineCore nodes={nodes} setNodes={setNodes} onNodesChange={onNodesChange} channelOptions={channelOptions} />
                        </div>
                    </div>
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
                        let fileUrl: string | undefined = formData.knowledgeSourceFile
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
                    } catch (error) {
                        console.error("❌ Error on submit:", error);
                    }
                }}
            />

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
                    {
                        id: "no-crm",
                        value: "no-crm",
                        label: "No Crm",
                        img: "/images/icons/upload-file-icon.svg",
                    },
                ]}
                open={dialogStates.crm}
                onClose={() => setDialogStates((d) => ({ ...d, crm: false }))}
                onSubmit={async (crmId) => {
                    if (crmId === "no-crm") {
                        try {
                            const nodePayload = {
                                templateId,
                                agentId: id!,
                                nodeOrder: 3,
                                isActive: true,
                                nodeCatalogKey: "crm_sync",
                                config: {
                                    active: undefined as any,
                                    selectedCRM: "no-crm",
                                    nodeData: {
                                        selectedCRM: "no-crm",
                                        completedModal: ["mapCrmData"],
                                        completedNodeId: 3,
                                        active: undefined as any,
                                    },
                                },
                            };
                            const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "crm_sync");
                            if (existing) {
                                await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                            } else {
                                await createAgentNode(nodePayload).unwrap();
                            }
                            await getAllNodes().unwrap();
                            setSelectedCRM("no-crm");
                            handleDialogSubmit("crm");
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
                                            nodeOrder: 3,
                                            isActive: true,
                                            nodeCatalogKey: "crm_sync", //"key": "crm_sync",
                                            config: {
                                                active,
                                                selectedCRM: active.integration?.key || "",
                                                nodeData: {
                                                    selectedCRM: active.integration?.key || "",
                                                    completedModal: ["mapCrmData"],
                                                    completedNodeId: 3,
                                                    active,
                                                },
                                            },
                                        };
                                        const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "crm_sync");
                                        if (existing) {
                                            await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                                        } else {
                                            await createAgentNode(nodePayload).unwrap();
                                        }
                                        await getAllNodes().unwrap();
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
                    } catch (err) {
                        console.error("❌ Failed to create qualified‐node:", err);
                    }
                }}
            />

            <AutomateRecordDialog
                open={dialogStates.record}
                onClose={() => setDialogStates((d) => ({ ...d, record: false }))}
                onSubmit={() => setDialogStates((d) => ({ ...d, record: false }))}
                lead={{ name: "John Doe", sourceChannel: "WhatsApp", qualificationScore: 30, identifier: "+1 888 222 9999", summary: "" }}
            />

            {dialogStates.mapCrmData && leadEvaluation?.lead_data && (
                <MapCrmModal1
                    customerToken={customerToken}
                    selectedCRM={selectedCRM}
                    open={dialogStates.mapCrmData}
                    onClose={() => { }}
                    onSubmit={async (mapping) => {
                        const nodePayload = {
                            templateId,
                            agentId: id!,
                            nodeOrder: 3,
                            isActive: true,
                            nodeCatalogKey: "crm_sync", //"key": "crm_sync",
                            config: {
                                active: crmActiveConnection,
                                mapping,
                                selectedCRM,
                                selectionType,
                                nodeData: {
                                    completedModal: ["mapCrmData", "crm"],
                                    completedNodeId: 3,
                                    mapping,
                                    active: crmActiveConnection,
                                    selectionType,
                                },
                            },
                        };
                        const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "crm_sync");
                        if (existing) {
                            await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                            await getAllNodes().unwrap();
                        }
                        handleDialogSubmit("mapCrmData");
                    }}
                    selectionType={selectionType}
                    data={leadEvaluation.lead_data}
                />
            )}
        </ReactFlowProvider>
    );
};

export default AddAiAgentWorkFlow1Page;
