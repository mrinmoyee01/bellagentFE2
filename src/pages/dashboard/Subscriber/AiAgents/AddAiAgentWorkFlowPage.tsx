import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";
import { pagePaths } from "@/configs/pagePaths";
import { useNavigate, useParams } from "react-router-dom";
import { QualifiedDialog } from "./components/QualifiedDialog";
import { AutomateRecordDialog } from './components/AutomateRecordDialog';
import { WhatsAppLoginDialog } from './components/WhatsAppLoginDialog';
import { ConfigureAnalyzerDialog } from './components/ConfigureAnalyzerDialog';
import { AutomateCrmDialog } from './components/AutomateCrmDialog';
import { ConfirmationModal } from "@/components/ConfirmationModal";
import { useState, useRef, useCallback, useEffect } from 'react';
import {
    ReactFlow,
    MiniMap,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    addEdge,
    MarkerType,
    useReactFlow,
    ReactFlowProvider,
    getIncomers,
    getOutgoers,
    getConnectedEdges
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FormControl, FormHelperText } from "@mui/material";
import { DropdownNode } from "./components/DropdownNode";
import TextNode from "./components/TextNode";
import { themeColor } from "@/helpers/constants";
import introJs from 'intro.js';
import 'intro.js/introjs.css';
import { useIntegrationApp } from '@integration-app/react'
import { type Integration } from '@integration-app/sdk'
export const permanentNodeIds = new Set(['1', '2', '3', '4']);


const modalBoxStyle = {
    background: '#fff',
    padding: '40px 50px',
    borderRadius: 12,
    minWidth: 580,
    maxWidth: '90vw',
};

const saveBtnStyle = {
    background: themeColor,
    color: '#fff',
    padding: '10px 24px',
    border: 'none',
    borderRadius: 6,
    fontWeight: 500,
    cursor: 'pointer',
};
const data = `{You are an AI assistant designed to evaluate inbound sales inquiries.

Please analyze the following message and determine the sender's intent, interest level, and tone. Based on the analysis, return a structured response with the following fields: 1. qualification_status: "qualified" or "unqualified" 2. confidence_score: an integer from 0 to 100, reflecting how confident you are in the qualification 3. summary: a 1–2 sentence summary of the sender's message and inferred intent Instructions: - - If the confidence_score is greater than or equal to 85, mark the lead as "qualified". - If the confidence_score is below 85, mark the lead as "unqualified". - Use your best judgment based on the content and tone of the message. Context: - Channel: {{channel_name}} - Sender ID: {{sender_id}} - Message: "{{message_content}}" [USER_CUSTOM_INSTRUCTIONS]  Return the output as a valid JSON object with the fields: qualification_status, confidence_score, and summary.}`;

const AddAiAgentWorkFlowPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const integrationApp = useIntegrationApp()
    const [apps, setApps] = useState<Integration[]>([])
    const [loading, setLoading] = useState(true)
    console.log(loading)

    useEffect(() => {
        (async () => {
            try {
                const resp = await integrationApp.integrations.find({ limit: 100 })
                setApps(resp.items)
            } catch (err) {
                console.error('couldn’t load integrations', err)
            } finally {
                setLoading(false)
            }
        })()
    }, [])

    const [whatsappDone, setWhatsappDone] = useState(false)
    const [configureDone, setConfigureDone] = useState(false)
    const [crmDone, setCrmDone] = useState(false)
    const [qualifiedDone, setQualifiedDone] = useState(false)

    const [selectedChannel, setSelectedChannel] = useState<string>("");
    const [channelError, setChannelError] = useState<string | null>(null);

    const [openWhatsApp, setOpenWhatsApp] = useState(false);
    const [openConfigure, setOpenConfigure] = useState(false);
    const [openAutomateCrm, setOpenAutomateCrm] = useState(false);


    const [automateRecordOpen, setAutomateRecordOpen] = useState(false);
    const [qualifiedopen, setQualifiedOpen] = useState(false);
    const closeAutomateRecord = () => setAutomateRecordOpen(false);

    const openQualified = () => setQualifiedOpen(true);
    const closeQualified = () => setQualifiedOpen(false);

    const handleConnect = async (integrationId: string) => {
        await integrationApp.integration(integrationId).open({
            onClose: () => {
                console.log('Integration UI closed')
            },
        })
    }

    useEffect(() => {
        (async () => {
            try {
                // exactly the same .integrations.find(...) call
                const resp = await integrationApp.integrations.find({ limit: 100 })
                setApps(resp.items)
            } catch (err) {
                console.error('failed to load integrations', err)
            } finally {
                setLoading(false)
            }
        })()
    }, [integrationApp])

    return (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: 16,
            }}
        >
            {apps.map((app) => (
                <div
                    key={app.id}
                    style={{
                        border: '1px solid #ddd',
                        borderRadius: 8,
                        padding: 12,
                        textAlign: 'center',
                    }}
                >
                    <img
                        src={app.logoUri}
                        alt={app.name}
                        width={48}
                        height={48}
                        style={{ objectFit: 'contain', marginBottom: 8 }}
                    />
                    <h4 style={{ margin: '8px 0' }}>{app.name}</h4>
                    <button
                        onClick={() => handleConnect(app.id)}
                        style={{
                            padding: '6px 12px',
                            borderRadius: 4,
                            border: 0,
                            background: '#7B3AED',
                            color: 'white',
                            cursor: 'pointer',
                        }}
                    >
                        Connect
                    </button>
                </div>
            ))}
        </div>
    )


    const [nodes, setNodes, onNodesChange] = useNodesState([
        {
            id: '1',
            position: { x: 0, y: 100 },
            type: 'dropdownNode',
            data: {
                error: '',
                label: 'Select Channel',
                value: selectedChannel,
                onChange: (val: string) => {
                    setChannelError(null);
                    setSelectedChannel(val);
                    setNodes(prev => {
                        return (prev.map(n => {
                            if (n.id === '1') return { ...n, data: { ...n.data, value: val } }
                            return n
                        }) as typeof prev)
                    })
                },
                onThreeDots: () => setOpenWhatsApp(true),
                // onRequestAdd: (e: React.MouseEvent, nodeId: string) => {
                // e.stopPropagation();
                // const { clientX, clientY } = e;
                // const pos = screenToFlowPosition({ x: clientX, y: clientY });
                // setNewNodePosition(pos);
                // setNewNodeFromId(nodeId);
                // setShowNewNodeModal(true);
                // },
            },
            className: 'select-channel-node',
        },
        {
            id: '2',
            position: { x: 300, y: 100 },
            type: 'textNode',
            data: {
                error: '',
                label: 'Configure your AI Analyzer',
                text: data,
                onThreeDots: () => { setOpenConfigure(true) },
                // onRequestAdd: (event: React.MouseEvent, nodeId: string) => {
                // stop the node-click
                // event.stopPropagation();
                // // compute where on the canvas they clicked
                // const { clientX, clientY } = event;
                // const pos = screenToFlowPosition({ x: clientX, y: clientY });
                // setNewNodePosition(pos);
                // setNewNodeFromId(nodeId);
                // setShowNewNodeModal(true);
                // },
            },
            className: 'configure-your-ai-analyzer',
        },
        {
            id: '3',
            position: { x: 600, y: 100 },
            type: 'textNode',
            data: {
                error: '',
                label: 'Automate CRM Record',
                text: '',
                onThreeDots: () => { setOpenAutomateCrm(true) },
                // onRequestAdd: (event: React.MouseEvent, nodeId: string) => {
                //     // stop the node-click
                //     event.stopPropagation();
                //     // compute where on the canvas they clicked
                //     const { clientX, clientY } = event;
                //     const pos = screenToFlowPosition({ x: clientX, y: clientY });
                //     setNewNodePosition(pos);
                //     setNewNodeFromId(nodeId);
                //     setShowNewNodeModal(true);
                // },
            },
            className: 'automate-crm-record',
        },
        {
            id: '4', position: { x: 900, y: 100 },
            type: 'textNode',
            data: {
                error: '',
                label: 'Qualified lead conversion',
                onThreeDots: () => { openQualified() },
                text: <>
                    Hi, I am John, Please Schedule call...
                    <a href="" className="inline-flex text-brand-600 text-xs font-normal hover:underline">Calendly/dummylink.com</a>
                </>,
                // onRequestAdd: (event: React.MouseEvent, nodeId: string) => {
                //     // stop the node-click
                //     event.stopPropagation();
                //     // compute where on the canvas they clicked
                //     const { clientX, clientY } = event;
                //     const pos = screenToFlowPosition({ x: clientX, y: clientY });
                //     setNewNodePosition(pos);
                //     setNewNodeFromId(nodeId);
                //     setShowNewNodeModal(true);
                // },
            },
            className: 'qualified-lead-conversion',
        },
    ]);

    const handleWhatsAppSubmit = (phone: string) => {
        console.log("WhatsApp phone:", phone)
        setWhatsappDone(true)
        setOpenWhatsApp(false)
    }
    const handleConfigureSubmit = (newPrompt: string) => {
        console.log("New prompt:", newPrompt)
        setConfigureDone(true)
        setOpenConfigure(false)
    }

    const handleAutomateCrmSubmit = (email: string) => {
        console.log("CRM email:", email)
        setCrmDone(true)
        setOpenAutomateCrm(false)
        setAutomateRecordOpen(true)
    }

    const handleQualifiedSubmit = () => {
        setQualifiedDone(true)
        setQualifiedOpen(false)
    }


    const handleStart = () => {
        if (!selectedChannel) setChannelError("Please select a connector channel before proceeding.");

        setNodes(prev => {
            return (prev.map(n => {
                let err = '';
                if (n.id === '1' && !whatsappDone) err = 'Failed';
                if (n.id === '2' && !configureDone) err = 'Failed';
                if (n.id === '3' && !crmDone) err = 'Failed';
                if (n.id === '4' && !qualifiedDone) err = 'Failed';

                return { ...n, data: { ...n.data, error: err } };
            }) as typeof prev)
        })

        if (!(whatsappDone && configureDone && crmDone && qualifiedDone && selectedChannel)) {
            return;
        }
        setChannelError(null)
        const url = `${pagePaths.aiAgent.addDeployment(id!)}?channel=${encodeURIComponent(selectedChannel)}`;
        navigate(url);
    };



    useEffect(() => {
        const style = document.createElement("style");
        style.innerHTML = `
                            .introjs-tooltip {
                                border-radius: 12px !important;
                                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
                                font-family: 'Inter', sans-serif;
                                padding: 20px;
                            }

                            .introjs-button {
                                border-radius: 8px !important;
                                padding: 8px 16px;
                                font-weight: 600;
                                font-size: 12px;
                                transition: all 0.3s ease;
                                text-shadow: 0px 0px 0 #fff !important;
                            }

                            .introjs-nextbutton,
                            .introjs-donebutton {
                                background-color: #7B3AED !important;
                                color: white !important;
                                border: none !important;
                            }

                            .introjs-prevbutton {
                                background: transparent !important;
                                border: 2px solid #c5c5c5 !important;
                                color: #555 !important;
                            }

                            .introjs-progress {
                                display: none !important;
                            }

                            .introjs-bullets {
                                margin-top: 10px;
                            }

                            .introjs-bullets ul {
                                display: flex;
                                justify-content: center;
                                gap: 8px;
                                padding: 0;
                                margin: 0;
                            }

                            .introjs-bullets ul li {
                                height: 10px;
                            }

                            .introjs-bullets ul li.active {
                                background-color: #7B3AED !important;
                            }

                            .introjs-skipbutton,
                            .introjs-skipbutton:focus {
                                top: 8px !important;
                                right: 10px !important;
                            }
                        `;
        document.head.appendChild(style);

        return () => {
            document.head.removeChild(style);
        };
    }, []);

    useEffect(() => {
        const timeout = setTimeout(() => {
            const intro = introJs();
            intro.setOptions({
                showBullets: true,
                showProgress: true,
                nextLabel: "Next",
                prevLabel: "Back",
                doneLabel: "Finish",
                steps: [
                    {
                        element: document.querySelector(".select-channel-node") as HTMLElement,
                        intro: `
                                    <div style="text-align: center;">
                                        <h2><strong>Hi there!</strong></h2>
                                        <p style="margin: 0;">Select Channel</p>
                                    </div>
                                `
                    },
                    {
                        element: document.querySelector(".configure-your-ai-analyzer") as HTMLElement,
                        intro: `
                                    <div style="text-align: center;">
                                        <img src="https://picsum.photos/seed/ai/400/200" alt="AI Example" style="max-width: 100%; border-radius: 8px; margin-bottom: 10px;" />
                                        <p style="margin: 0;">Set your AI analyzer logic.</p>
                                    </div>
                                `
                    },
                    {
                        element: document.querySelector(".automate-crm-record") as HTMLElement,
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
                        element: document.querySelector(".qualified-lead-conversion") as HTMLElement,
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
            });
            intro.start();
        }, 500);
        return () => clearTimeout(timeout);
    }, []);


    const DagEngineCore = () => {
        const reactFlowWrapper = useRef(null);
        const { screenToFlowPosition, getNodes, getEdges } = useReactFlow();
        const [selectedNodeId, setSelectedNodeId] = useState(null);
        const [textareaValue, setTextareaValue] = useState('');
        const [newNodePosition, setNewNodePosition] = useState<any>(null);
        const [newNodeFromId, setNewNodeFromId] = useState<any>(null);
        // const [newNodeHeader, setNewNodeHeader] = useState('');
        // const [showNewNodeModal, setShowNewNodeModal] = useState(false);
        const [pendingDeleteId, setPendingDeleteId] = useState(null);
        console.log(newNodeFromId, newNodePosition)




        const [edges, setEdges, onEdgesChange] = useEdgesState([
            { id: 'e1-2', source: '1', target: '2', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
            { id: 'e2-3', source: '2', target: '3', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
            { id: 'e3-4', source: '3', target: '4', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
        ]);

        const onConnect = useCallback((params: any) => {
            setEdges((eds) => addEdge({ ...params, style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } }, eds));
        }, [setEdges]);

        const handleNodeClick = (e: any, node: any) => {
            if (e.target.closest('.prevent-node-click')) return;
            if (!permanentNodeIds.has(node.id)) {
                setSelectedNodeId(node.id);
                setTextareaValue(node.data.text || '');
            }
        };

        const closeModal = () => {
            setSelectedNodeId(null);
            setTextareaValue('');
        };

        const saveTextToNode = () => {
            setNodes((nds: any) => nds.map((node: any) => node.id === selectedNodeId ? { ...node, data: { ...node.data, text: textareaValue } } : node));
            closeModal();
        };

        const onConnectEnd = useCallback((event: any, connectionState: any) => {
            if (!connectionState.isValid) {
                const { clientX, clientY } = 'changedTouches' in event ? event.changedTouches[0] : event;
                const position = screenToFlowPosition({ x: clientX, y: clientY });
                setNewNodePosition(position);
                setNewNodeFromId(connectionState.fromNode.id);
                // setShowNewNodeModal(true);
            }
        }, [screenToFlowPosition]);

        // const addNewNodeWithHeader = () => {
        //     const newId = `${Date.now()}`;
        //     const newNode = { id: newId, position: newNodePosition, data: { label: newNodeHeader, text: '', onRequestDelete: (id: any) => setPendingDeleteId(id) }, type: 'textNode' };
        //     setNodes((nds: any) => [...nds, newNode]);
        //     setEdges((eds: any) => [...eds, { id: `e${newNodeFromId}-${newId}`, source: newNodeFromId, target: newId, style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } }]);
        //     setNewNodeHeader('');
        //     // setShowNewNodeModal(false);
        // };

        const confirmDeleteNode = () => {
            const id = pendingDeleteId;
            const nodes = getNodes();
            const edges = getEdges();
            const nodeToDelete: any = nodes.find((n) => n.id === id);
            const incomers = getIncomers(nodeToDelete, nodes, edges);
            const outgoers = getOutgoers(nodeToDelete, nodes, edges);
            const connectedEdges = getConnectedEdges([nodeToDelete], edges);
            const remainingEdges = edges.filter((edge) => !connectedEdges.includes(edge));
            const createdEdges = incomers.flatMap(({ id: source }) => outgoers.map(({ id: target }) => ({ id: `${source}->${target}`, source, target, style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } })));
            setEdges([...remainingEdges, ...createdEdges] as any);
            setNodes((nds) => nds.filter((n) => n.id !== id));
            setPendingDeleteId(null);
        };

        return (
            <>
                <div style={{ width: '100%', height: '80vh' }} ref={reactFlowWrapper}>
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onConnectEnd={onConnectEnd}
                        onNodeClick={handleNodeClick}
                        fitView
                        nodeTypes={{ dropdownNode: DropdownNode, textNode: TextNode }}
                    >
                        <Controls showInteractive={false} />
                        <MiniMap />
                        <Background gap={16} size={1} />
                    </ReactFlow>
                </div>

                {selectedNodeId && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 1000,
                    }}>
                        <div style={modalBoxStyle}>
                            <h3 style={{ marginBottom: 20 }}>{nodes.find((n) => n.id === selectedNodeId)?.data?.label}</h3>
                            <textarea rows={10} value={textareaValue} onChange={(e) => setTextareaValue(e.target.value)} style={{ width: '100%', resize: 'vertical', padding: 12, fontSize: 14 }} />
                            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                                <button onClick={closeModal}>Cancel</button>
                                <button onClick={saveTextToNode} style={saveBtnStyle}>Save</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* {showNewNodeModal && (
                    <Dialog
                        open={showNewNodeModal}
                        onClose={() => setShowNewNodeModal(false)}
                        PaperProps={{ sx: { width: '100%', maxWidth: 328, borderRadius: 2 } }}
                    >
                        <DialogTitle className="text-lg font-semibold">Add new node</DialogTitle>
                        <DialogContent>
                            <div className="mb-4">
                                <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Enter node title</label>
                                <div>
                                    <input
                                    autoFocus
                                    type="text"
                                    value={newNodeHeader}
                                    onChange={e => setNewNodeHeader(e.target.value)}
                                    placeholder="New Node Title"
                                    className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                                    appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                                </div>
                            </div>                            
                        </DialogContent>
                        <DialogActions className="flex !justify-center !px-4 !pb-5">
                            <button onClick={() => setShowNewNodeModal(false)} 
                            className="py-1 px-3 min-h-9 bg-error-700 hover:bg-[var(--error-600)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Cancel</button>
                            <button onClick={addNewNodeWithHeader}
                                className="py-1 px-3 min-h-9 min-w-20 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Add</button>
                        </DialogActions>
                    </Dialog>
                )} */}

                <ConfirmationModal
                    open={!!pendingDeleteId}
                    title="Confirm Delete"
                    description="Are you sure you want to delete this node?"
                    confirmText="Confirm"
                    cancelText="Cancel"
                    loading={false}
                    onConfirm={confirmDeleteNode}
                    onCancel={() => setPendingDeleteId(null)}
                />
            </>
        );
    }

    return (
        <>
            <ReactFlowProvider>
                <div className="flex">

                    {/* LEFT PANEL */}
                    <SubscriberLeftPanel />

                    {/* RIGHT PANEL */}
                    <div className="w-full max-h-screen overflow-auto px-8 pt-2 pb-8">
                        <div className="flex justify-end sticky z-9 top-0 mb-4">
                            <ThemeSwitcher2 />
                        </div>
                        <div className="flex items-center pb-5">
                            <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Template 3</h2>
                            <div className="ml-auto">
                                <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                                    <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col min-h-full w-full bg-[#F5F5F5] dark:bg-[#1e1e1e] px-8 pt-8 relative">
                            <div className="absolute z-0 top-0 left-0 w-full h-full bg-[url('/images/dot-bg.svg')] bg-repeat opacity-100 dark:opacity-20"></div>
                            <div className="flex justify-end relative z-1">
                                <button
                                    onClick={handleStart}
                                    type="button"
                                    className="start-now-btn py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                                >Start Now</button>
                            </div>
                            <div className="flex justify-end relative z-1">
                                <FormControl error={!!channelError}><FormHelperText> {channelError} </FormHelperText> </FormControl>
                            </div>
                            <div className="flex flex-col h-full justify-center flex-1 items-center py-8 relative z-1">
                                <div className="flex flex-wrap w-full relative -mx-4">
                                    {/* <div className="absolute top-1/2 left-4 w-[calc(100%-32px)] h-0.25 bg-[#9747FF]"></div> */}
                                    <DagEngineCore />

                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                {/* WHATSAPP DIALOG */}
                <WhatsAppLoginDialog
                    open={openWhatsApp}
                    onClose={() => setOpenWhatsApp(false)}
                    onSubmit={handleWhatsAppSubmit}
                />



                {/* Configure DIALOG */}
                <ConfigureAnalyzerDialog
                    open={openConfigure}
                    prompt={data}
                    onClose={() => setOpenConfigure(false)}
                    onSubmit={handleConfigureSubmit}
                />


                {/* AUTOMATE DIALOG */}
                <AutomateCrmDialog
                    open={openAutomateCrm}
                    onClose={() => setOpenAutomateCrm(false)}
                    onSubmit={handleAutomateCrmSubmit}
                />


                {/* AUTOMATE RECORD DIALOG */}
                <AutomateRecordDialog
                    open={automateRecordOpen}
                    onClose={closeAutomateRecord}
                    onSubmit={closeAutomateRecord}
                    lead={{
                        name: 'John Doe',
                        sourceChannel: 'WhatsApp',
                        qualificationScore: 30,
                        identifier: '+1 888 222 9999',
                        summary: data,
                    }}
                />


                {/* QUALIFIED DIALOG */}
                <QualifiedDialog
                    open={qualifiedopen}
                    onClose={closeQualified}
                    noteValue={data}
                    onSubmit={handleQualifiedSubmit}
                />

            </ReactFlowProvider>
        </>
    );
};

export default AddAiAgentWorkFlowPage
