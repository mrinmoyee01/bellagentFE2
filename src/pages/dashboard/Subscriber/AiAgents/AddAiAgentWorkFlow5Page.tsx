import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { applyNodeChanges, ReactFlowProvider } from "@xyflow/react";
import type { Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "intro.js/introjs.css";
import { DagEngineCore } from "@/pages/dashboard/Subscriber/AiAgents/components/DagEngineCore.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import introJs from "intro.js";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
// import DataProcessingLoaderModal from './components/DataProcessingLoaderModal';
import { toast } from "react-toastify";
import CreateKnowledgeBase from "./components/CreateKnowledgeBase";
import { InstructAgentModal } from "./components/InstructAgentModal";
import { WebhookListenerModal } from "./components/WebhookListenerModal";
import { NODE_STATUS } from "@/helpers/constants";
import { useCreateAgentNodeMutation, useGetAllNodesForAgentQuery, useUpdateAgentNodeMutation } from "@/store/api/agentNodeApi";
import { pagePaths } from "@/configs/pagePaths";

const ALL_MODAL_TYPES = {
    CREATE_KNOWLWDGE_BASE: "CREATE_KNOWLWDGE_BASE",
    WEBHOOK_LISTENER: "WEBHOOK_LISTENER",
    INSTRUCT_AGENT: "INSTRUCT_AGENT",
} as const;

export type ModalTypes = (typeof ALL_MODAL_TYPES)[keyof typeof ALL_MODAL_TYPES];

const AddAiAgentWorkFlow5Page = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const templateId = new URLSearchParams(location.search).get("templateId")!;
    const [createAgentNode, { isLoading: creatingAgentNode }] = useCreateAgentNodeMutation();
    const [response, setResponse] = useState<any>();
    const webhookLink = "https://www.linkedin.com/company/google/";
    const { refetch: getAllNodes, data: allAgentNodes } = useGetAllNodesForAgentQuery(id!, { skip: !id });
    const [updateAgentNode] = useUpdateAgentNodeMutation();

    // const [dataType, setDataType] = useState('')

    const [channelError, setChannelError] = useState<string | null>(null);
    const [completedModals, setCompletedModals] = useState<{ [K in ModalTypes]: boolean }>({
        INSTRUCT_AGENT: false,
        WEBHOOK_LISTENER: false,
        CREATE_KNOWLWDGE_BASE: false,
    });

    // const [taskProgress, setTaskProgress] = useState<number>(0);

    const [modal, setModal] = useState<{ type?: ModalTypes; data?: any }>({});
    const hasRunIntro = useRef<boolean>(false);

    const modalStatusRef = useRef(completedModals);
    // const dataTypeRef = useRef(dataType)

    const [nodes, setNodes] = useState<Node[]>([
        {
            id: "1",
            type: "textNode",
            position: { x: 0, y: 200 },
            data: {
                label: "Create knowledge base",
                text: "",
                dropdownOptions: [],
                onThreeDots: () => {
                    setModal({ type: ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE });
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
                label: "Webhook listener",
                text: "",
                onThreeDots: () => {
                    const { CREATE_KNOWLWDGE_BASE } = modalStatusRef.current;
                    if (CREATE_KNOWLWDGE_BASE) {
                        setModal({ type: ALL_MODAL_TYPES.WEBHOOK_LISTENER });
                    } else {
                        toast.warning("Please complete the previous step before proceeding.");
                    }
                },
                status: NODE_STATUS.PENDING,
            },
            className: "webhook-listener",
        },
        {
            id: "3",
            type: "textNode",
            position: { x: 560, y: 200 },
            data: {
                label: "Instruct your AI Agent",
                text: "",
                onThreeDots: () => {
                    const { WEBHOOK_LISTENER } = modalStatusRef.current;
                    if (WEBHOOK_LISTENER) {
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
            id: "4",
            type: "textNode",
            position: { x: 840, y: 200 },
            data: {
                text: "",
                label: "Deploy",
                onThreeDots: async () => {
                    const { INSTRUCT_AGENT } = modalStatusRef.current;
                    if (INSTRUCT_AGENT) {
                        navigate(pagePaths.aiAgent.addDeployment3(id!));
                    } else {
                        toast.warning("Please complete the previous step before proceeding.");
                    }
                },
                // status: NODE_STATUS.PENDING,
            },
            className: "deploy",
        },
    ]);

    const onNodesChange = useCallback((changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)), []);

    const handleStart = () => {};

    useEffect(() => {
        modalStatusRef.current = completedModals;
    }, [completedModals]);

    // useEffect(() => {
    //     dataTypeRef.current = dataType
    // }, [dataType])

    useEffect(() => {
        if (hasRunIntro.current) return;

        hasRunIntro.current = true;

        // Inject custom styles
        const style = document.createElement("style");
        style.innerHTML = `/* Intro.js custom styles */`;
        document.head.appendChild(style);

        // Start intro tour after a short delay
        const timeout = setTimeout(() => {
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
                            element: ".webhook-listener",
                            intro: `
                        <div style="text-align: center;">
                            <img src="/images/temp5-node2.png" alt="AI Example" style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;" />
                        </div>
                    `,
                        },
                        {
                            element: ".instruct-your-ai-agent",
                            intro: `
                        <div style="text-align: center;">
                            <video controls style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;">
                                <source src="https://samplelib.com/lib/preview/mp4/sample-5s.mp4" type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    `,
                        },
                        {
                            element: ".deploy",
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
        }, 800);

        // Cleanup both timeout and injected style
        return () => {
            clearTimeout(timeout);
            document.head.removeChild(style);
        };
    }, []);

    return (
        <ReactFlowProvider>
            <div className="flex items-center pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Intercom Auto-Responder for AI-Driven Customer Support</h2>
            </div>
            {creatingAgentNode ? (
                <div className="min-h-[400px] flex items-center justify-center">
                    <SectionLazyLoader />
                </div>
            ) : (
                <div className="min-h-full w-full bg-[#F5F5F5] dark:bg-[#1e1e1e] relative">
                    {/* Absolute positioned top-right button + error */}
                    <div className="absolute top-8 right-8 z-10 flex flex-col items-end space-y-2">
                        <button
                            onClick={handleStart}
                            type="button"
                            className="start-now-btn py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">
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

            <CreateKnowledgeBase
                open={modal.type === ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE}
                onClose={() => setModal({})}
                onSubmit={async (data) => {
                    const nodePayload = {
                        templateId,
                        agentId: id!,
                        nodeOrder: 1,
                        isActive: true,
                        nodeCatalogKey: "template_5_create_knowledge_base",
                        config: {
                            link: data?.link,
                            prompt: data?.prompt,
                            nodeData: {
                                completedModal: [ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE],
                                completedNodeId: 1,
                                link: data?.link,
                                prompt: data?.prompt,
                            },
                        },
                    };
                    const existing = allAgentNodes?.find((n) => n.nodeCatalog.key === "template_5_create_knowledge_base");
                    if (existing) {
                        const resp = await updateAgentNode({ id: existing.id, changes: nodePayload }).unwrap();
                        setResponse(resp);
                    } else {
                        const resp = await createAgentNode(nodePayload).unwrap();
                        setResponse(resp);
                    }

                    // setNodeRunId(resp.nodeRunId);
                    // setFlowRunId(resp.flowRunId);

                    setCompletedModals((prev) => ({ ...prev, CREATE_KNOWLWDGE_BASE: true }));
                    setNodes((prevNodes) =>
                        prevNodes.map((node) => (node.id === "1" ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } } : node))
                    );
                    setModal({});
                }}
            />

            <WebhookListenerModal
                open={modal.type === ALL_MODAL_TYPES.WEBHOOK_LISTENER}
                onClose={() => setModal({})}
                webhookLink={webhookLink}
                onSubmit={() => {
                    setCompletedModals((prev) => ({ ...prev, WEBHOOK_LISTENER: true }));
                    setNodes((prevNodes) =>
                        prevNodes.map((node) => (node.id === "2" ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } } : node))
                    );
                    setModal({});
                }}
            />

            <InstructAgentModal
                open={modal.type === ALL_MODAL_TYPES.INSTRUCT_AGENT}
                onClose={() => setModal({})}
                onSubmit={async (data) => {
                    const resp: any = await createAgentNode({
                        templateId,
                        agentId: id!,
                        nodeOrder: 3,
                        isActive: true,
                        nodeCatalogKey: "template_5_instruct_your_ai_agent",
                        config: {
                            prompt: data.prompt,
                            l1Checked: data.l1Checked,
                            l2Checked: data.l2Checked,
                            l3Checked: data.l3Checked,
                            l1Value: data.l1Value,
                            l2Value: data.l2Value,
                            l3Value: data.l3Value,
                        },
                    }).unwrap();

                    setResponse(resp);
                    setCompletedModals((prev) => ({ ...prev, INSTRUCT_AGENT: true }));
                    setNodes((prevNodes) =>
                        prevNodes.map((node) => (node.id === "3" ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } } : node))
                    );
                    setModal({});
                }}
            />

            {/* <DataProcessingLoaderModal open={modal.type === ALL_MODAL_TYPES.PROGRESS_LOADER} onClose={() => { }} progress={taskProgress} /> */}
        </ReactFlowProvider>
    );
};

export default AddAiAgentWorkFlow5Page;
