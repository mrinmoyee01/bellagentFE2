import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    applyNodeChanges,
    ReactFlowProvider,
} from '@xyflow/react';
import type { Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import 'intro.js/introjs.css';

import { ConfirmationModal } from '@/components/ConfirmationModal';
import { pagePaths } from '@/configs/pagePaths';

// import { useIntegrationApp } from '@integration-app/react';
import type { Integration } from '@integration-app/sdk';
import { IntegrationAppClient } from "@integration-app/sdk";

import { WhatsAppLoginDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/WhatsAppLoginDialog.tsx";
import { AutomateCrmDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/AutomateCrmDialog.tsx";
import { QualifiedDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/QualifiedDialog.tsx";
import { ConfigureAnalyzerDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/ConfigureAnalyzerDialog.tsx";
import { AutomateRecordDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/AutomateRecordDialog.tsx";
import { DagEngineCore } from "@/pages/dashboard/Subscriber/AiAgents/components/DagEngineCore.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import introJs from "intro.js";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
// import { useGetConnectorChannelsQuery } from '@/store/api/connectorChannelApi';
// import { useGetTemplateAppsByTemplateQuery } from '@/store/api/templateAppApi';
import { useGenerateCustomerTokenMutation } from '@/store/api/integrationAppApi';
import { useCreateAgentNodeMutation } from '@/store/api/agentNodeApi';
import { useCreateTemplateQuestionMutation } from '@/store/api/templateQuestionApi';
import DeploySuccessModal from './components/DeploySuccessModal';
// import MapCrmModal from './components/MapCrmModal';
import { NODE_STATUS, predefinedCustomChannels } from '@/helpers/constants';

const template1ChannelKeys = [
    'whatsapp',
    'facebook',
    'messenger',
    'instagram',
    'gmail',
    'website_chatbot',
];


const AddAiAgentWorkFlow1Page = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const templateId = new URLSearchParams(location.search).get("templateId")!;
    // const integrationCustomerId = new URLSearchParams(location.search).get("integrationCustomerId")!;
    // const { data: connectorChannels = [], isLoading: channelsLoading, isError: channelsError, } = useGetConnectorChannelsQuery();
    // const { data: connectorChannels = [], isLoading: channelsLoading, isError: channelsError, } = useGetTemplateAppsByTemplateQuery(templateId);
    const [generateToken, { isLoading: loadingToken }] = useGenerateCustomerTokenMutation();
    const [createAgentNode, { isLoading: creatingAgentNode }] = useCreateAgentNodeMutation();
    const [createTemplateQuestion] = useCreateTemplateQuestionMutation();
    // const [publishAiAgent] = usePublishAiAgentMutation();
    const [allIntegrationChannels, setAllIntegrationChannels] = useState<Integration[]>([])

    const [selectedChannel, setSelectedChannel] = useState<string>('');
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

    const nodeStatusRef = useRef(nodeStatus)

    // const allChannels = useMemo(() => {
    //     // Map your connectorChannels → the shape your dropdown expects
    //     const apiChannels = connectorChannels.map((item) => ({
    //         label: item.app.name,
    //         value: item.app.key.toLowerCase(),
    //         type: item.app.type,
    //         icon: item.app.displayImage,
    //         onClick: () => handleConnect(item.app.integrationAppId),
    //         status: true,
    //     }));

    //     // merge and sort/filter by your template1ChannelKeys
    //     const combined = [...predefinedCustomChannels, ...apiChannels];
    //     return template1ChannelKeys
    //         .map(key => combined.find(ch => ch.value === key))
    //         .filter(Boolean) as typeof combined;
    // }, [connectorChannels]);



    const hasRunIntro = useRef<boolean>(false);

    const fetchToken = useCallback(async (): Promise<string> => {
        const { token } = await generateToken({ customerId: id! }).unwrap();
        return token;
    }, [id]);


    const integrationApp = new IntegrationAppClient({ fetchToken });


    const [loading, setLoading] = useState<boolean>(true);
    const [channelOptions, setChannelOptions] = useState<any[]>([]);
    const [nodes, setNodes] = useState<Node[]>([
        {
            id: '1',
            type: 'dropdownNode',
            position: { x: 0, y: 200 },
            data: {
                label: 'Select Channel',
                channelOptions: channelOptions,
                status: NODE_STATUS.PENDING,
                onChange: (value: string) => {
                    setSelectedChannel(value);
                    const selected = channelOptions.find((item) => item.value === value);
                    if (selected?.onClick) selected.onClick();

                    setNodes((prev) =>
                        prev.map((node) =>
                            node.id === '1'
                                ? { ...node, data: { ...node.data, value } }
                                : node
                        )
                    );
                }
            },
            className: 'select-channel-node',
        },
        {
            id: '2',
            type: 'textNode',
            position: { x: 280, y: 200 },
            data: {
                label: 'Analyzer Config',
                text: '',
                status: NODE_STATUS.PENDING,
                onThreeDots: () => {
                    if (nodeStatusRef.current.inputChannel)
                        setDialogStates((d) => ({ ...d, configure: true }))
                },
            },
            className: 'configure-your-ai-analyzer'
        },
        {
            id: '3',
            type: 'textNode',
            position: { x: 560, y: 200 },
            data: {
                label: 'CRM Automation',
                status: NODE_STATUS.PENDING,
                text: '', onThreeDots: () => {
                    if (nodeStatusRef.current.configure)
                        setDialogStates((d) => ({ ...d, crm: true }))
                },
            },
            className: 'automate-crm-record'
        },
        {
            id: '4',
            type: 'textNode',
            position: { x: 840, y: 200 },
            data: {
                text: '',
                status: NODE_STATUS.PENDING,
                label: 'Qualified lead conversion ',
                onThreeDots: () => {
                    if (nodeStatusRef.current.crm)
                        setDialogStates((d) => ({ ...d, qualified: true }))
                },
            },
            className: 'qualified-lead-conversion'
        },
        {
            id: '5',
            type: 'textNode',
            position: { x: 1120, y: 200 },
            data: {
                text: '',
                label: 'Deployment',
                onThreeDots: async () => {
                    if (nodeStatusRef.current.qualified) {
                        navigate(`${pagePaths.aiAgent.addDeployment(id!)}?channel=${encodeURIComponent(selectedChannel)}`);
                    }
                },
            },
            className: 'deployment'
        }
    ]);

    const onNodesChange = useCallback(
        (changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)),
        []
    );


    const waitForIntegrationIframeLoad = (): Promise<void> => {
        return new Promise((resolve) => {
            const checkIframe = () => {
                const iframe = document.getElementById('__integration-app-popup') as HTMLIFrameElement;
                if (iframe) {
                    if (iframe.contentWindow?.document.readyState === 'complete') {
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
                console.log('Integration UI closed')
                console.log(channelKey)
                try {
                    const conns = await integrationApp.connections.find({ integrationId });
                    const active = conns.items.find((c) => !c.disconnected);
                    if (active) {
                        try {
                            await createAgentNode({
                                templateId,
                                agentId: id!,
                                nodeOrder: 1,
                                isActive: true,
                                config: active,
                                nodeCatalogKey: "select_channel",  //"key": "select_channel",
                            }).unwrap();
                            console.log("✅ 1st Node is Created:");
                            handleDialogSubmit('inputChannel')
                            setNodes(prevNodes =>
                                prevNodes.map(node =>
                                    node.id === '1'
                                        ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                        : node
                                )
                            );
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
        await waitForIntegrationIframeLoad();

        setLoading(false);
    };

    const handleDialogSubmit = (key: keyof typeof nodeStatus) => {
        setNodeStatus((prev) => ({ ...prev, [key]: true }));
        setDialogStates((prev) => ({ ...prev, [key]: false }));
    };

    const handleStart = () => {
        const allDone = Object.values(nodeStatus).every(Boolean);
        if (!selectedChannel) setChannelError('Please select a connector channel before proceeding.');

        if (!allDone || !selectedChannel) {
            return;
        }
        setChannelError(null);
        navigate(`${pagePaths.aiAgent.addDeployment(id!)}?channel=${encodeURIComponent(selectedChannel)}`);
    };

    const loadChannels = async () => {
        try {
            const { items } = await integrationApp.integrations.find({ limit: 10 });
            setAllIntegrationChannels(items)

            const integrationAppChannels = items.map((item) => {
                return {
                    label: item.name,
                    value: item.key,
                    type: 'integration_app',
                    icon: item.logoUri,
                    onClick: () => handleConnect(item.id, item.key.toLowerCase()),
                };
            })

            const allChannels = [...predefinedCustomChannels, ...integrationAppChannels];

            const filteredAndSorted = template1ChannelKeys
                .map((key) => allChannels.find((channel) => channel.value === key))
                .filter(Boolean); // remove any undefined values

            setChannelOptions(filteredAndSorted);
        } catch (err) {
            console.error('Couldn’t load integrations', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        nodeStatusRef.current = nodeStatus
    }, [nodeStatus])

    useEffect(() => {
        loadChannels();
    }, []);


    useEffect(() => {
        if (loading || hasRunIntro.current) return;

        const alreadySeen = localStorage.getItem('intro_seen');
        if (alreadySeen) return;

        hasRunIntro.current = true;

        // Inject MUI-style overrides
        const style = document.createElement('style');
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
            showBullets: true,        // ✅ Show dots
            showProgress: true,       // ✅ Show progress bar
            nextLabel: "Next",
            prevLabel: "Back",
            doneLabel: "Finish",
            steps: [
                {
                    element: '.select-channel-node',
                    position: 'top',
                    intro: `
                        <div>
                        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 600;">Hi there!</h2>
                        <p style="margin: 0; font-size: 16px;">Select Channel</p>
                        </div>
                    `,
                },
                {
                    element: '.configure-your-ai-analyzer',
                    position: 'right',
                    intro: `
                        <div>
                        <img src="https://picsum.photos/seed/ai/400/200" alt="AI" style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;" />
                        <p style="margin: 0; font-size: 16px;">Set your AI analyzer logic.</p>
                        </div>
                    `,
                },
                {
                    element: '.automate-crm-record',
                    position: 'right',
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
                    element: '.qualified-lead-conversion',
                    position: 'top',
                    intro: `
                        <div>
                        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 600;">Hi there!</h2>
                        <p style="margin: 0; font-size: 16px;">Drop Your Meeting Link</p>
                        </div>
                    `,
                },
                {
                    element: '.deployment',
                    position: 'top',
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
                }
            ]
        });

        const timeout = setTimeout(() => {
            intro.start();
            localStorage.setItem('intro_seen', 'true');
        }, 300);

        return () => {
            clearTimeout(timeout);
            document.head.removeChild(style);
        };
    }, [loading]);

    return (
        <ReactFlowProvider>
            <div className="flex items-center pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Template 3</h2>
                <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div>
            </div>
            {(loadingToken || creatingAgentNode) ? (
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
                            <DagEngineCore nodes={nodes} setNodes={setNodes} onNodesChange={onNodesChange} channelOptions={channelOptions} />
                        </div>
                    </div>
                </div>
            )}

            {/* DIALOGS */}
            <WhatsAppLoginDialog
                open={dialogStates.inputChannel}
                onClose={() => setDialogStates((d) => ({ ...d, inputChannel: false }))}
                onSubmit={() => handleDialogSubmit('inputChannel')}
            />

            <ConfigureAnalyzerDialog
                // open={dialogStates.configure}
                open={true}
                onClose={() => setDialogStates((d) => ({ ...d, configure: false }))}
                onSubmit={async (formData) => {
                    // handleDialogSubmit('configure')
                    try {
                        // ➋ first create the TemplateQuestion
                        const tq = await createTemplateQuestion({
                            template_id: templateId,
                            agent_id: id!,
                            question: formData.questions
                        }).unwrap();

                        // const industryName = industries.find(i => i.id === formData.industry)?.name || "";
                        const node = await createAgentNode({
                            templateId,
                            agentId: id!,
                            nodeCatalogKey: "ai_qualify",
                            nodeOrder: 2,
                            isActive: true,
                            config: {
                                api_url: "https://py-staging.bellagent.ai/api/v1/qualify-lead",
                                prompt: formData.prompt,
                                icp_questions: formData.questions,
                                positive_scenarios: formData.trainPositive.split("\n"),
                                negative_scenarios: formData.trainNegative.split("\n"),
                                industry: formData.industry,
                                // ideal_customer_profile: {
                                //     company_size: "51-200 employees",
                                //     location: "North America",
                                //     use_case: "Sales automation"
                                // },
                                // custom_instructions: "Return a binary classification: Qualified or Not Qualified, with a short reasoning."
                            }
                        }).unwrap();

                        handleDialogSubmit('configure');
                        setNodes(prevNodes =>
                            prevNodes.map(node =>
                                node.id === '2'
                                    ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                    : node
                            )
                        );


                        console.log("✔️ Created TQ:", tq);
                        console.log("✔️ Created AgentNode:", node);

                    } catch (error) {
                        console.error("❌ Error on submit:", error);
                    }
                }}
            />

            <AutomateCrmDialog
                options={allIntegrationChannels
                    .filter((ac) => !!['hubspot', 'salesforce', 'zoho-crm'].includes(ac.key))
                    .map((ch) => ({
                        id: ch.id,
                        value: ch.key,
                        label: ch.name,
                        img: typeof ch.logoUri === 'string' ? ch.logoUri : '',
                    }))}
                open={dialogStates.crm}
                onClose={() => setDialogStates((d) => ({ ...d, crm: false }))}
                onSubmit={async (crmId) => {
                    await integrationApp.integration(crmId).open({
                        onClose: async () => {
                            console.log('Integration UI closed')
                            try {
                                const conns = await integrationApp.connections.find({ integrationId: crmId });
                                const active = conns.items.find((c) => !c.disconnected);
                                if (active) {
                                    try {
                                        await createAgentNode({
                                            templateId,
                                            agentId: id!,
                                            nodeOrder: 3,
                                            isActive: true,
                                            config: active,
                                            nodeCatalogKey: "crm_sync",  //"key": "crm_sync",
                                        }).unwrap();
                                        handleDialogSubmit('crm');
                                        setNodes(prevNodes =>
                                            prevNodes.map(node =>
                                                node.id === '3'
                                                    ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                                    : node
                                            )
                                        );
                                    } catch (err) {
                                        console.error("❌ Failed to create agent node:", err);
                                    }
                                }
                                console.log("{ active, conns }:", { active, conns });
                            } catch (err) {
                                console.error("Failed to fetch Gmail config:", err);
                            }
                        },
                    })

                }}
            />

            <QualifiedDialog
                open={dialogStates.qualified}
                onClose={() => setDialogStates((d) => ({ ...d, qualified: false }))}
                onSubmit={async ({ link, note }) => {
                    try {
                        await createAgentNode({
                            templateId,
                            agentId: id!,
                            nodeOrder: 4,
                            isActive: true,
                            nodeCatalogId: "calendly_booking",
                            config: {
                                calendlyLink: link,
                                tailorNoteForICP: note,
                            },
                        }).unwrap();
                        handleDialogSubmit('qualified');
                        setNodes(prevNodes =>
                            prevNodes.map(node =>
                                node.id === '4'
                                    ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                    : node
                            )
                        );
                    } catch (err) {
                        console.error("❌ Failed to create qualified‐node:", err);
                    }
                }}
            />

            <DeploySuccessModal
                open={dialogStates.deployment}
                onClose={() => setDialogStates(prev => ({ ...prev, deployment: false }))}
                onSubmit={() => {
                    navigate(`${pagePaths.aiAgent.addDeployment(id!)}?channel=${encodeURIComponent(selectedChannel)}`);
                }}
            />

            <AutomateRecordDialog
                open={dialogStates.record}
                onClose={() => setDialogStates((d) => ({ ...d, record: false }))}
                onSubmit={() => setDialogStates((d) => ({ ...d, record: false }))}
                lead={{ name: 'John Doe', sourceChannel: 'WhatsApp', qualificationScore: 30, identifier: '+1 888 222 9999', summary: '' }}
            />

            <ConfirmationModal
                open={false}
                title="Confirm Delete"
                description="Are you sure you want to delete this node?"
                confirmText="Confirm"
                cancelText="Cancel"
                loading={false}
                onConfirm={() => { }}
                onCancel={() => { }}
            />


            {/* <MapCrmModal open={dialogStates.mapCrmData} onClose={() => setDialogStates((d) => ({ ...d, mapCrmData: false }))} onSubmit={() => { }} /> */}

        </ReactFlowProvider>
    );
};

export default AddAiAgentWorkFlow1Page;
