import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";
import { pagePaths } from "@/configs/pagePaths";
import { useNavigate, useParams } from "react-router-dom";
import { QualifiedDialog } from "./components/QualifiedDialog";
import { AutomateRecordDialog } from './components/AutomateRecordDialog';
import { WhatsAppLoginDialog } from './components/WhatsAppLoginDialog';
import { ConfigureAnalyzerDialog } from './components/ConfigureAnalyzerDialog';
import { AutomateCrmDialog } from './components/AutomateCrmDialog';
import { channelOptions } from '@/pages/auth/Dag';
import { ConfirmationModal } from "@/components/ConfirmationModal";
import introJs from "intro.js";
import "intro.js/introjs.css";
import { useState, useRef, useEffect, useCallback } from 'react';
import {
    ReactFlow,
    MiniMap,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    addEdge,
    MarkerType,
    Position,
    Handle,
    useReactFlow,
    ReactFlowProvider,
    getIncomers,
    getOutgoers,
    getConnectedEdges
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';
import { MoreVertical, X, } from 'lucide-react';
import { createPortal } from 'react-dom';
import {/* Dialog, DialogActions, DialogContent, DialogTitle, */ FormControl, FormHelperText } from "@mui/material";

export function useThreeDotTrigger(onClick: () => void) {
    return <MoreVertical size={16} onClick={e => { e.stopPropagation(); onClick(); }} style={{ cursor: 'pointer' }} />;
}


export function useNodeMenu(actions: { label: string, onClick: () => void }[]) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({ top: 0, left: 0 });
    const menuRef = useRef<HTMLDivElement | null>(null);
    const container = useRef(document.createElement('div'));

    const toggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        setPos({ top: r.top + window.scrollY + r.height, left: r.left + window.scrollX - 120 });
        setOpen(o => !o);
    };

    // click-outside to close
    useEffect(() => {
        if (!open) return;
        const onDoc = (ev: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(ev.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', onDoc);
        return () => document.removeEventListener('mousedown', onDoc);
    }, [open]);

    // attach container
    useEffect(() => {
        document.body.appendChild(container.current);
        return () => void document.body.removeChild(container.current);
    }, []);

    const Menu = open ? createPortal(
        <div ref={menuRef} style={{
            position: 'absolute', top: pos.top, left: pos.left,
            background: '#fff', border: '1px solid #ccc', borderRadius: 6,
            zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: 160
        }}>
            {actions.map(a => (
                <div key={a.label}
                    onClick={() => { a.onClick(); setOpen(false); }}
                    style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}>
                    {a.label}
                </div>
            ))}
        </div>,
        container.current
    ) : null;

    const Trigger = <MoreVertical size={16} onClick={toggle} style={{ cursor: 'pointer' }} />;

    return { Trigger, Menu };
}


const themeColor = '#a855f7';

const permanentNodeIds = new Set(['1', '2', '3', '4']);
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


export const DropdownNode = ({ data, className }: any) => {
    const Trigger = useThreeDotTrigger(() => data.onThreeDots?.());
    const [open, setOpen] = useState(false);
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
    const boxRef: any = useRef(null);

    const selectedOption = channelOptions.find(opt => opt.value === data.value);

    const handleSelect = (value: any) => {
        data.onChange?.(value);
        setOpen(false);
    };

    const updateDropdownPosition = () => {
        const rect = boxRef.current?.getBoundingClientRect();
        if (rect) {
            setDropdownPos({
                top: rect.top + window.scrollY + rect.height,
                left: rect.left + window.scrollX,
                width: rect.width,
            });
        }
    };

    useEffect(() => {
        if (open) {
            updateDropdownPosition();
        }
    }, [open]);

    return (
        <div className={`flex flex-col justify-center bg-white hover:bg-[#F3E9FF] dark:bg-gray-800 hover:dark:bg-[#4f3d72] border border-[#9747FF] rounded rounded-[10px] px-4 py-3 pb-4 min-h-33 relative w-60 transition duration-300 hover:ring-2 hover:ring-[#9747FF] ${className ?? ""}`}>
            <div className="inline-flex ml-auto absolute top-2 right-2">
                {/* <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-400" 
                onClick={e => data.onRequestAdd?.(e, data.id!)}> */}
                {/* <Plus size={16} className="text-gray-600 dark:text-white"/> */}
                {/* </button> */}
                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-400">
                    {Trigger}
                </button>
            </div>
            <h3 className="text-gray-900 dark:text-white text-sm font-semibold pr-5">{data.label}</h3>
            <div
                ref={boxRef}
                onClick={() => setOpen((prev) => !prev)}
                className="w-full h-8 px-0 py-0 rounded-md text-gray-800 dark:text-white focus:outline-none flex justify-between items-center mt-2 cursor-pointer"
            >
                {selectedOption ? (
                    <span className="flex items-center gap-1.5 text-gray-900 dark:text-white text-md font-semibold">
                        {selectedOption.icon}
                        {selectedOption.label}
                    </span>
                ) : (
                    <span className="flex items-center gap-1.5 text-gray-900 dark:text-white text-md font-semibold">Select Channel</span>
                )}
                <span style={{ fontSize: 12 }}>▼</span>
            </div>
            <div className="pt-3 mt-auto">
                <span className="inline-flex items-center bg-blue text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                    <img src="/images/icons/running-icon.svg" alt="" className="w-4 mr-1" /> Running
                </span>
            </div>

            {open &&
                createPortal(
                    <div
                        className="absolute bg-[var(--background)] rounded-[6px] border border-gray-300 dark:border-gray-600 z-[9999]"
                        style={{
                            top: dropdownPos.top,
                            left: dropdownPos.left,
                            width: dropdownPos.width,
                        }}
                    >
                        {channelOptions.map((opt) => (
                            <div
                                key={opt.value}
                                onClick={() => handleSelect(opt.value)}
                                className="flex items-center px-3 py-2 gap-1.5 cursor-pointer first:rounded-[6px_6px_0_0] last:rounded-[6px_6px_0_0] hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white text-[15px] font-semibold"
                            // style={{
                            //     gap: 16,
                            //     cursor: 'pointer',
                            //     backgroundColor: data.value === opt.value ? '#f3e8ff' : 'white',
                            // }}
                            >
                                {opt.icon}
                                {opt.label}
                            </div>
                        ))}
                    </div>,
                    document.body
                )}
            <Handle
                type="source"
                position={Position.Right}
                style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }}
            />
        </div>
    );
};


const TextNode = ({ id, data, className }: any) => {
    const Trigger = useThreeDotTrigger(() => data.onThreeDots?.(id));
    return (
        <div className={`flex flex-col justify-center bg-white hover:bg-[#F3E9FF] dark:bg-gray-800 hover:dark:bg-[#4f3d72] border border-[#9747FF] rounded rounded-[10px] px-4 py-3 pb-4 min-h-33 relative w-60 transition duration-300 hover:ring-2 transition duration-300 hover:ring-[#9747FF] ${className ?? ""}`}>
            <div className="inline-flex ml-auto absolute top-2 right-2">
                {/* <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-400" 
                onClick={e => data.onRequestAdd?.(e, id)}>
                    <Plus size={16} className="text-gray-600 dark:text-white"/>
                </button> */}
                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-400">
                    {Trigger}
                </button>

                {!permanentNodeIds.has(id) && <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 bg-error-700 hover:bg-[var(--error-600)] ml-1.5" onClick={e => { e.stopPropagation(); data.onRequestDelete?.(id) }}><X className="w-4" /></button>}
            </div>
            <h3 className="text-gray-900 dark:text-white text-sm font-semibold pr-5">{data.label}</h3>
            <div title={data.text} className="text-gray-500 dark:text-white text-sm font-normal overflow-hidden whitespace-nowrap text-ellipsis mt-2">
                {data.text || ' '}
            </div>
            <div className="pt-3 mt-auto">
                <span className="inline-flex items-center bg-success-700 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                    <img src="/images/icons/circle-check-icon.svg" alt="" className="w-4 mr-1" />  Complete
                    {/* bg-error-500 <img src="/images/icons/cross-white-icon.svg" alt="" className="w-4 mr-1"/> Failed */}
                    {/* bg-warning-400 <img src="/images/icons/info-white-icon.svg" alt="" className="w-4 mr-1"/> Skipped*/}
                </span>
            </div>
            <Handle type="source" position={Position.Right} style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }} />
            <Handle type="target" position={Position.Left} style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }} />
        </div>
    );
};




const AddAiAgentWorkFlowPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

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
    const handleQualifiedSubmit = () => closeQualified()

    const handleWhatsAppSubmit = (phone: string) => {
        console.log("WhatsApp phone:", phone);
        setOpenWhatsApp(false);
    };
    const handleConfigureSubmit = (newPrompt: string) => {
        console.log("New prompt:", newPrompt);
        setOpenConfigure(false);
    };
    const handleAutomateCrmSubmit = (email: string) => {
        console.log("CRM email:", email);
        setOpenAutomateCrm(false);
        setAutomateRecordOpen(true);
    };




    const handleStart = () => {
        if (!selectedChannel) return setChannelError("Please select a connector channel before proceeding.");
        setChannelError(null)
        const url = `${pagePaths.aiAgent.addDeployment(id!)}?channel=${encodeURIComponent(selectedChannel)}`;
        navigate(url);
    };



    useEffect(() => {
        const timeout = setTimeout(() => {
            const intro = introJs();
            intro.setOptions({
                showBullets: false,
                showProgress: true,
                nextLabel: "Next",
                prevLabel: "Back",
                doneLabel: "Finish",
                steps: [
                    {
                        element: document.querySelector(".select-channel-node") as HTMLElement,
                        intro: "Start by selecting a communication channel."
                    },
                    {
                        element: document.querySelector(".configure-your-ai-analyzer") as HTMLElement,
                        intro: "Set your AI analyzer logic."
                    },
                    {
                        element: document.querySelector(".automate-crm-record") as HTMLElement,
                        intro: "Setup CRM automation."
                    },
                    {
                        element: document.querySelector(".qualified-lead-conversion") as HTMLElement,
                        intro: "Define lead conversion message."
                    },
                    {
                        element: document.querySelector(".start-now-btn") as HTMLElement,
                        intro: "Click here to launch the workflow after setting everything up."
                    }
                ]
            });
            intro.start();
        }, 500); // Delay to ensure DOM is ready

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


        const [nodes, setNodes, onNodesChange] = useNodesState([
            {
                id: '1',
                position: { x: 0, y: 100 },
                type: 'dropdownNode',
                data: {
                    label: 'Select Channel',
                    value: selectedChannel,
                    onChange: (val: string) => {
                        setChannelError(null);
                        setSelectedChannel(val);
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
                                <button onClick={handleStart} type="button" className="start-now-btn py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Start Now</button>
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
