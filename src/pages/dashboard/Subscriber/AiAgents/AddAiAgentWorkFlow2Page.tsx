import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applyNodeChanges, ReactFlowProvider, } from '@xyflow/react';
import type { Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import 'intro.js/introjs.css';
import { pagePaths } from '@/configs/pagePaths';
import type { Integration } from '@integration-app/sdk';
import { IntegrationAppClient } from "@integration-app/sdk";
import { WhatsAppLoginDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/WhatsAppLoginDialog.tsx";
import { AutomateCrmDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/AutomateCrmDialog.tsx";
import { QualifiedDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/QualifiedDialog.tsx";
import { ConfigureAnalyzerDialog } from "@/pages/dashboard/Subscriber/AiAgents/components/ConfigureAnalyzerDialog.tsx";
import { DagEngineCore } from "@/pages/dashboard/Subscriber/AiAgents/components/DagEngineCore.tsx";
import { AutoCloseModal } from "@/components/ui/AutoCloseModal.tsx";
import introJs from "intro.js";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import { useGenerateCustomerTokenMutation } from '@/store/api/integrationAppApi';
import { useCreateAgentNodeMutation } from '@/store/api/agentNodeApi';
import { useCreateTemplateQuestionMutation } from '@/store/api/templateQuestionApi';
import DeploySuccessModal from './components/DeploySuccessModal';
import MapCrmModal from './components/MapCrmModal';
import { NODE_STATUS, predefinedCustomChannels } from '@/helpers/constants';
import { EnrichWithLinkedInInsightModal } from './components/EnrichWithLinkedInInsightModal';
import { EnrichWithLinkedInInsightTableModal } from './components/EnrichWithLinkedInInsightTableModal';
import { LeadPreviewModal } from './components/LeadPreviewModal';
import { MannualEntryModal } from './components/MannualEntryModal';
import { PasteLinkModal } from './components/PasteLinkModal';
import UploadGoogleSheet from './components/UploadGoogleSheet';
import { SummarizeAndScoreCompanyWithAi } from './components/SummarizeAndScoreCompanyWithAi';
import { useAnalyzeCompaniesLeadMutation } from '@/store/api/aiApis';

const template1ChannelKeys = [
    'whatsapp',
    'facebook',
    'messenger',
    'instagram',
    'gmail',
    'website_chatbot',
];


const AddAiAgentWorkFlow2Page = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const templateId = new URLSearchParams(location.search).get("templateId")!;
    const [generateToken, { isLoading: loadingToken }] = useGenerateCustomerTokenMutation();
    const [createAgentNode, { isLoading: creatingAgentNode }] = useCreateAgentNodeMutation();
    const [createTemplateQuestion] = useCreateTemplateQuestionMutation();
    const [allIntegrationChannels, setAllIntegrationChannels] = useState<Integration[]>([])

    const [selectedChannel] = useState<string>('');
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

    const [previewLeadData, setPreviewLeadData] = useState<{ company_name: string, link: string }[]>([])
    const [enrichedCompanies, setEnrichedCompanies] = useState<any>([]);
    const [enrichedCompaniesFromAi, setEnrichedCompaniesFromAi] = useState<any>([]);
    const [analyzeCompaniesLead,] = useAnalyzeCompaniesLeadMutation();

    const [modal, setModal] = useState<{ type?: string, data?: any }>({})

    const nodeStatusRef = useRef(nodeStatus)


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
            type: 'textNode',
            position: { x: 0, y: 200 },
            data: {
                label: 'Loads Prospects',
                text: '',
                dropdownOptions: [
                    { label: 'Upload a file', onClick: () => setModal({ type: 'uploadGoogleSheet' }) },
                    { label: 'Paste a link', onClick: () => setModal({ type: 'pasteLink' }) },
                    { label: 'Connect a CRM', onClick: () => setModal({ type: 'uploadGoogleSheet' }) },
                    { label: 'Mannual Entry', onClick: () => setModal({ type: 'mannualEntry' }) },
                ],
                onThreeDots: () => {
                    console.log('dropdwon selected')
                },
                status: NODE_STATUS.PENDING,
            },
            className: 'configure-your-ai-analyzer'
        },
        {
            id: '2',
            type: 'textNode',
            position: { x: 280, y: 200 },
            data: {
                label: 'Enrich With Linked In Insights',
                text: '',
                onThreeDots: () => {
                    setModal({ type: 'enrichInsight' })
                },
                status: NODE_STATUS.PENDING,
            },
            className: 'configure-your-ai-analyzer'
        },
        {
            id: '3',
            type: 'textNode',
            position: { x: 560, y: 200 },
            data: {
                label: 'Let Ai Summarize & Score Company',
                text: '',
                onThreeDots: () => {
                    setModal({ type: 'scoringWithAi' })
                },
                status: NODE_STATUS.PENDING,
            },
            className: 'automate-crm-record'
        },
        {
            id: '4',
            type: 'textNode',
            position: { x: 840, y: 200 },
            data: {
                text: '',
                label: 'Sync to CRM',
                onThreeDots: () => {
                    setModal({ type: 'syncCRM' })
                },
                status: NODE_STATUS.PENDING,
            },
            className: 'qualified-lead-conversion'
        },
        {
            id: '5',
            type: 'textNode',
            position: { x: 1120, y: 200 },
            data: {
                text: '',
                label: 'Deploy',
                onThreeDots: async () => {
                    navigate(pagePaths.aiAgent.addDeployment2(id!));
                },
            },
            className: 'qualified-lead-conversion-2'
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
                                nodeCatalogId: "f6eda2cb-bf29-4fde-9bb9-d006cffe9cb2",  //"key": "select_channel",
                            }).unwrap();
                            console.log("✅ 1st Node is Created:");
                            handleDialogSubmit('inputChannel')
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
                        element: '.configure-your-ai-analyzer',
                        intro: `
                        <div style="text-align: center;">
                            <img src="https://picsum.photos/seed/ai/400/200" alt="AI Example" style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;" />
                            <p style="margin: 0;">Set your AI analyzer logic.</p>
                        </div>
                    `
                    },
                    {
                        element: '.automate-crm-record',
                        intro: `
                        <div style="text-align: center;">
                            <video controls style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;">
                                <source src="https://samplelib.com/lib/preview/mp4/sample-5s.mp4" type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                            <p style="margin: 0;">Setup CRM automation here.</p>
                        </div>
                    `
                    },
                    {
                        element: '.qualified-lead-conversion',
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
            <WhatsAppLoginDialog open={dialogStates.inputChannel} onClose={() => setDialogStates((d) => ({ ...d, inputChannel: false }))} onSubmit={() => handleDialogSubmit('inputChannel')} />

            <ConfigureAnalyzerDialog
                open={dialogStates.configure}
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
                            nodeCatalogId: "8ac0f476-71d3-4c0d-8656-587580ba0510",
                            nodeOrder: 2,
                            isActive: true,
                            config: {
                                api_url: "https://py-staging.bellagent.ai/api/v1/qualify-lead",
                                prompt: formData.prompt,
                                icp_questions: formData.questions,
                                positive_scenarios: formData.trainPositive.split("\n"),
                                negative_scenarios: formData.trainNegative.split("\n"),
                                industry: formData.industry,
                            }
                        }).unwrap();

                        handleDialogSubmit('configure');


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

                open={modal.type === 'syncCRM'}
                onClose={() => setModal({})}

                onSubmit={async (crmId) => {
                    await integrationApp.integration(crmId).open({
                        onClose: async () => {
                            console.log('Integration UI closed')
                            try {
                                const conns = await integrationApp.connections.find({ integrationId: crmId });
                                const active = conns.items.find((c) => !c.disconnected);
                                if (active) {
                                    try {
                                        const created = await createAgentNode({
                                            templateId,
                                            agentId: id!,
                                            nodeOrder: 4,
                                            isActive: true,
                                            nodeCatalogKey: "template_3_sync_to_crm",
                                            config: {
                                                enrichedCompaniesFromAi,
                                                isRunTimeProcess: true,
                                                crmData: active,
                                            },
                                        }).unwrap();
                                        handleDialogSubmit('crm');
                                        setNodes(prevNodes =>
                                            prevNodes.map(node =>
                                                node.id === '4'
                                                    ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                                    : node
                                            )
                                        );
                                        console.log("✅ Agent Node Created:", created);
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
                        const created = await createAgentNode({
                            templateId,
                            agentId: id!,
                            nodeOrder: 4,
                            isActive: true,
                            nodeCatalogId: "e53cc48d-4440-40a5-bcee-74cf2ac58298",
                            config: {
                                calendlyLink: link,
                                tailorNoteForICP: note,
                            },
                        }).unwrap();
                        console.log("✅ Agent Node (qualified) created:", created);
                        // mark this node done & close dialog
                        handleDialogSubmit('qualified');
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

            <MapCrmModal open={dialogStates.mapCrmData} onClose={() => setDialogStates((d) => ({ ...d, mapCrmData: false }))} onSubmit={() => { }} />

            <EnrichWithLinkedInInsightModal
                open={modal.type === 'enrichInsight'}
                onClose={() => setModal({})}
                onSubmit={async () => {
                    try {
                        const resp: any = await createAgentNode({
                            templateId,
                            agentId: id!,
                            nodeOrder: 2,
                            isActive: true,
                            nodeCatalogKey: "template_3_enrich_with_linkedIn_insights",
                            config: {
                                companyList: previewLeadData,
                                isRunTimeProcess: true,
                            },
                        }).unwrap();
                        setEnrichedCompanies(resp.enrichedCompanies)
                        setModal({ type: 'companyListTableWithDetails' })
                        setNodes(prevNodes =>
                            prevNodes.map(node =>
                                node.id === '2'
                                    ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                    : node
                            )
                        );

                    } catch (err) {
                        console.error("❌ Failed to add preview node:", err);
                    }

                }}
            />
            <EnrichWithLinkedInInsightTableModal
                open={modal.type === 'companyListTableWithDetails'}
                onClose={() => setModal({})}
                data={enrichedCompanies}
                onSubmit={async () => {
                    setModal({ type: 'scoringWithAi' })
                }}
            />

            {modal.type === 'previewLeads' && <LeadPreviewModal
                open={modal.type === 'previewLeads'}
                onClose={() => setModal({})}
                data={previewLeadData}
                onSubmit={async () => {
                    setModal({ type: 'enrichInsight' })
                }}
            />}

            <MannualEntryModal open={modal.type === 'mannualEntry'}
                onClose={() => setModal({})}
                onSubmit={(companyList) => {
                    setPreviewLeadData(companyList)
                    setModal({ type: 'enrichInsight' })
                    setNodes(prevNodes =>
                        prevNodes.map(node =>
                            node.id === '1'
                                ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                : node
                        )
                    );
                }}
            />

            <SummarizeAndScoreCompanyWithAi
                open={modal.type === 'scoringWithAi'}
                onClose={() => setModal({})}
                data={enrichedCompanies}

                onSubmit={async (prompt) => {
                    try {
                        const resp = await analyzeCompaniesLead({
                            message_content: prompt,
                        }).unwrap();
                        setEnrichedCompaniesFromAi(resp.enriched_companies)
                        setModal({})
                        setNodes(prevNodes =>
                            prevNodes.map(node =>
                                node.id === '3'
                                    ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                    : node
                            )
                        );
                        // setModal({ type: 'syncCRM', data: resp });
                    } catch (err) {
                        console.error("⚠️ scoring failed", err);
                    }
                }}
            />


            <PasteLinkModal
                open={modal.type === 'pasteLink'}
                onClose={() => setModal({})}
                onSubmit={(companyList) => {
                    setPreviewLeadData(companyList)
                    setModal({ type: 'previewLeads' })
                    setNodes(prevNodes =>
                        prevNodes.map(node =>
                            node.id === '1'
                                ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                : node
                        )
                    );
                }}
            />

            <UploadGoogleSheet
                open={modal.type === 'uploadGoogleSheet'}
                onClose={() => setModal({})}
                onSubmit={(companyList) => {
                    setPreviewLeadData(companyList)
                    setModal({ type: 'previewLeads' })
                    setNodes(prevNodes =>
                        prevNodes.map(node =>
                            node.id === '1'
                                ? { ...node, data: { ...node.data, status: NODE_STATUS.COMPLETED } }
                                : node
                        )
                    );
                }}
            />

        </ReactFlowProvider>
    );
};

export default AddAiAgentWorkFlow2Page;
