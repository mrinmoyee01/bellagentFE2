import { useCallback, useEffect, useRef, useState } from 'react';
import {  useParams } from 'react-router-dom';
import { applyNodeChanges, ReactFlowProvider, } from '@xyflow/react';
import type { Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import 'intro.js/introjs.css';
import { IntegrationAppClient } from "@integration-app/sdk";
import { DagEngineCore } from "@/pages/dashboard/Subscriber/AiAgents/components/DagEngineCore.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import introJs from "intro.js";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import { useGenerateCustomerTokenMutation } from '@/store/api/integrationAppApi';
import DataProcessingLoaderModal from './components/DataProcessingLoaderModal';
import { toast } from "react-toastify";
import CreateKnowledgeBase from './components/CreateKnowledgeBase';
import { InstructAgentModal } from './components/InstructAgentModal';
import { WebhookListenerModal } from './components/WebhookListenerModal';



const ALL_MODAL_TYPES = {

    CREATE_KNOWLWDGE_BASE: 'CREATE_KNOWLWDGE_BASE',
    WEBHOOK_LISTENER: 'WEBHOOK_LISTENER',
    INSTRUCT_AGENT: 'INSTRUCT_AGENT',
    PROGRESS_LOADER: 'PROGRESS_LOADER',
    GENERATE_PROMPT: 'GENERATE_PROMPT',
} as const;

export type ModalTypes = typeof ALL_MODAL_TYPES[keyof typeof ALL_MODAL_TYPES];


const AddAiAgentWorkFlow5Page = () => {
    const { id } = useParams<{ id: string }>();
 
    const [generateToken, { isLoading: loadingToken }] = useGenerateCustomerTokenMutation();
 

    const [dataType, setDataType] = useState('')
   

    const [channelError, setChannelError] = useState<string | null>(null);
    const [completedModals, setCompletedModals] = useState<{ [K in ModalTypes]: boolean }>({
        INSTRUCT_AGENT: false,
        WEBHOOK_LISTENER: false,
        CREATE_KNOWLWDGE_BASE: false,
        PROGRESS_LOADER: false,
        GENERATE_PROMPT: false,
    });


    const [taskProgress, setTaskProgress] = useState<number>(0);

    const [modal, setModal] = useState<{ type?: ModalTypes, data?: any }>({})
    const hasRunIntro = useRef<boolean>(false);

    const modalStatusRef = useRef(completedModals)
    const dataTypeRef = useRef(dataType)


    const fetchToken = useCallback(async (): Promise<string> => {
        const { token } = await generateToken({ customerId: id! }).unwrap();
        // setCustomerToken(token)
        return token;
    }, [id, generateToken])


    const integrationApp = new IntegrationAppClient({ fetchToken });
    const [loading, setLoading] = useState<boolean>(true);

    const [nodes, setNodes] = useState<Node[]>([
        {
            id: '1',
            type: 'textNode',
            position: { x: 0, y: 200 },
            data: {
                label: 'Create knowledge base',
                text: '',
                dropdownOptions: [],
                onThreeDots: () => {
                    setModal({ type: ALL_MODAL_TYPES.CREATE_KNOWLWDGE_BASE });
                },
                // status: NODE_STATUS.PENDING,
            },
            className: 'select-channel-node'
        },
        {
            id: '2',
            type: 'textNode',
            position: { x: 280, y: 200 },
            data: {
                label: 'Webhook listener',
                text: '',
                onThreeDots: () => {
                    // const { CREATE_KNOWLWDGE_BASE } = modalStatusRef.current
                    // if (CREATE_KNOWLWDGE_BASE) {
                         setModal({ type: ALL_MODAL_TYPES.WEBHOOK_LISTENER })
                    // } else {
                    //     toast.warning("Please complete the previous step before proceeding.");
                    // }
                },
                // status: NODE_STATUS.PENDING,
            },
            className: 'webhook-listener'
        },
        {
            id: '3',
            type: 'textNode',
            position: { x: 560, y: 200 },
            data: {
                label: 'Instruct your AI Agent',
                text: '',
                onThreeDots: () => {
                     setModal({ type: ALL_MODAL_TYPES.INSTRUCT_AGENT })
                    // const { CANDIDATE_PROFILE_FIELDS, COMPANY_PROFILE_FIELDS } = modalStatusRef.current
                    // if (COMPANY_PROFILE_FIELDS || CANDIDATE_PROFILE_FIELDS) {
                    //     setModal({ type: ALL_MODAL_TYPES.GENERATE_PROMPT })
                    // } else {
                    //     toast.warning("Please complete the previous step before proceeding.");
                    // }
                },
                // status: NODE_STATUS.PENDING,
            },
            className: 'instruct-your-ai-agent'
        },
        {
            id: '4',
            type: 'textNode',
            position: { x: 840, y: 200 },
            data: {
                text: '',
                label: 'Deploy',
                onThreeDots: () => {
                    // const { GENERATE_PROMPT } = modalStatusRef.current
                    // if (GENERATE_PROMPT) {
                    //     setModal({ type: ALL_MODAL_TYPES.SYNC_CRM })
                    // } else {
                    //     toast.warning("Please complete the previous step before proceeding.");
                    // }
                },
                // status: NODE_STATUS.PENDING,
            },
            className: 'deploy'
        },
    ]);

    const onNodesChange = useCallback(
        (changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)),
        []
    );


    const handleStart = () => {

    };

    const loadChannels = useCallback(async () => {
        try {
            const { items } = await integrationApp.integrations.find({ limit: 10 });
            // setAllIntegrationChannels(items);
            console.log(items)
        } catch (err) {
            console.error("Couldn’t load integrations", err);
        } finally {
            setLoading(false);
        }
    }, [integrationApp]);

  


    useEffect(() => {
        loadChannels();
    }, []);



    useEffect(() => {
        modalStatusRef.current = completedModals
    }, [completedModals])

    useEffect(() => {
        dataTypeRef.current = dataType
    }, [dataType])



    useEffect(() => {
        if (loading || hasRunIntro.current) return;

        hasRunIntro.current = true;

        // Inject custom styles
        const style = document.createElement('style');
        style.innerHTML = `/* Intro.js custom styles */`;
        document.head.appendChild(style);

        // Start intro tour after a short delay
        const timeout = setTimeout(() => {
            introJs().setOptions({
                showBullets: true,
                showProgress: true,
                nextLabel: "Next",
                prevLabel: "Back",
                doneLabel: "Finish",
                steps: [
                    {
                        element: '.select-channel-node',
                        intro: `
                        <div style="text-align: center;">
                            <h2><strong>Hi there!</strong></h2>
                            <p style="margin: 0;">Select Channel</p>
                        </div>
                    `
                    },
                    {
                        element: '.webhook-listener',
                        intro: `
                        <div style="text-align: center;">
                            <img src="/images/temp5-node2.png" alt="AI Example" style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;" />
                        </div>
                    `
                    },
                    {
                        element: '.instruct-your-ai-agent',
                        intro: `
                        <div style="text-align: center;">
                            <video controls style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;">
                                <source src="https://samplelib.com/lib/preview/mp4/sample-5s.mp4" type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    `
                    },
                    {
                        element: '.deploy',
                        intro: `
                        <div style="text-align: center;">
                            <h2><strong>Hi there!</strong></h2>
                            <p style="margin: 0;">Drop Your Meeting Link</p>
                        </div>
                    `
                    },
                    {
                        element: document.querySelector(".start-now-btn") as HTMLElement,
                        intro: "Click here to launch the workflow after setting everything up."
                    }
                ]
            }).start();
        }, 800);

        // Cleanup both timeout and injected style
        return () => {
            clearTimeout(timeout);
            document.head.removeChild(style);
        };
    }, [loading]);

    return (
        <ReactFlowProvider>
            <div className="flex items-center pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Intercom Auto-Responder for AI-Driven Customer Support</h2>
                {/* <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div> */}
            </div>
            {(loadingToken) ? (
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
                            className="start-now-btn py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                        >
                            Start Now
                        </button>
                        <AutoCloseModal
                            open={!!channelError}
                            message={channelError}
                            type={'error'}
                            onClose={() => setChannelError(null)}
                        />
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
                onSubmit={() => {
                    setTaskProgress(0)
                    // setTaskId(response.task_id);
                    // setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
                    setCompletedModals(prev => ({ ...prev, CREATE_KNOWLWDGE_BASE: true }))
                }}
            />

            <WebhookListenerModal
                open={modal.type === ALL_MODAL_TYPES.WEBHOOK_LISTENER}
                onClose={() => setModal({})}
                onSubmit={(response, type) => {
                    setDataType(type)
                    setTaskProgress(0)
                    // setTaskId(response.task_id);
                    setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
                    setCompletedModals(prev => ({ ...prev, WEBHOOK_LISTENER: true }))
                }}
            />

            <InstructAgentModal
                open={modal.type === ALL_MODAL_TYPES.INSTRUCT_AGENT}
                onClose={() => setModal({})}
                onSubmit={(response, type) => {
                    setDataType(type)
                    setTaskProgress(0)
                    // setTaskId(response.task_id);
                    setModal({ type: ALL_MODAL_TYPES.PROGRESS_LOADER });
                    setCompletedModals(prev => ({ ...prev, INSTRUCT_AGENT: true }))
                }}
            />

           

            <DataProcessingLoaderModal open={modal.type === ALL_MODAL_TYPES.PROGRESS_LOADER} onClose={() => { }} progress={taskProgress} />

          

          

        </ReactFlowProvider>
    );
};

export default AddAiAgentWorkFlow5Page;
