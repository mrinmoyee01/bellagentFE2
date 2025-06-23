import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";
import { pagePaths } from "@/configs/pagePaths";
import { useGetConnectorChannelsQuery } from "@/store/api/connectorChannelApi";
import { FormControl, Select, MenuItem, InputLabel, FormHelperText, } from '@mui/material';
import { useNavigate, useParams } from "react-router-dom";
import { QualifiedDialog } from "./components/QualifiedDialog";
import { AutomateRecordDialog } from './components/AutomateRecordDialog';
import { WhatsAppLoginDialog } from './components/WhatsAppLoginDialog';
import { ConfigureAnalyzerDialog } from './components/ConfigureAnalyzerDialog';
import { AutomateCrmDialog } from './components/AutomateCrmDialog';
import { channelOptions } from '@/pages/auth/Dag';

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
import { MoreVertical, X } from 'lucide-react';
import { createPortal } from 'react-dom';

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



export const DropdownNode = ({ data }: any) => {
    const { Trigger, Menu } = useNodeMenu([
        { label: 'Re-select channel', onClick: () => data.onChange?.('') },
        { label: 'Reset dropdown', onClick: () => data.onChange?.(null) },
        { label: 'Delete this node', onClick: () => data.onRequestDelete?.(data.id) }
    ])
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
        <div style={{
            padding: 12,
            border: `2px solid ${themeColor}`,
            borderRadius: 12,
            background: '#fff',
            width: 240,
            height: 100,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            position: 'relative',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            overflow: 'hidden',
        }}>
            <div style={{ position: 'absolute', top: 6, right: 6, zIndex: 10 }}>
                {Trigger}
            </div>
            <strong style={{ fontWeight: 600 }}>{data.label}</strong>
            <div
                ref={boxRef}
                onClick={() => setOpen((prev) => !prev)}
                style={{
                    marginTop: 8,
                    padding: 8,
                    border: '1px solid #ccc',
                    borderRadius: 6,
                    width: '100%',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#f9f9f9',
                }}
            >
                {selectedOption ? (
                    <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        {selectedOption.icon}
                        {selectedOption.label}
                    </span>
                ) : (
                    <span style={{ color: '#888' }}>Select Channel</span>
                )}
                <span style={{ fontSize: 12 }}>▼</span>
            </div>

            {open &&
                createPortal(
                    <div
                        style={{
                            position: 'absolute',
                            top: dropdownPos.top,
                            left: dropdownPos.left,
                            width: dropdownPos.width,
                            background: '#fff',
                            border: '1px solid #ccc',
                            borderRadius: 6,
                            zIndex: 9999,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        }}
                    >
                        {channelOptions.map((opt) => (
                            <div
                                key={opt.value}
                                onClick={() => handleSelect(opt.value)}
                                style={{
                                    padding: '8px 12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    cursor: 'pointer',
                                    backgroundColor: data.value === opt.value ? '#f3e8ff' : 'white',
                                }}
                            >
                                {opt.icon}
                                {opt.label}
                            </div>
                        ))}
                    </div>,
                    document.body
                )}
            {Menu}
            <Handle
                type="source"
                position={Position.Right}
                style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }}
            />
        </div>
    );
};


const TextNode = ({ id, data }: any) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef: any = useRef(null);
    const menuContainerRef = useRef(document.createElement('div'));

    const { Trigger, Menu } = useNodeMenu([
        { label: 'Upload a file', onClick: () => data.onUpload?.(id) },
        { label: 'Paste a link', onClick: () => data.onPasteLink?.(id) },
        { label: 'Connect a CRM', onClick: () => data.onConnectCrm?.(id) }
    ])

    useEffect(() => {
        const handleClickOutside = (e: any) => {
            if (menuRef.current && !menuRef?.current?.contains(e?.target)) {
                setMenuOpen(false);
            }
        };

        if (menuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [menuOpen]);

    useEffect(() => {
        if (menuContainerRef.current && !document.body.contains(menuContainerRef.current)) {
            document.body.appendChild(menuContainerRef.current);
        }
        return () => {
            if (menuContainerRef.current && document.body.contains(menuContainerRef.current)) {
                document.body.removeChild(menuContainerRef.current);
            }
        };
    }, []);

    const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

    const openMenu = (e: any) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setMenuPos({ top: rect.top + window.scrollY + 24, left: rect.left + window.scrollX - 120 });
        setMenuOpen(true);
    };

    return (
        <div style={{
            padding: 12,
            border: `2px solid ${themeColor}`,
            borderRadius: 12,
            background: '#fff',
            width: 240,
            height: 100,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            position: 'relative',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            overflow: 'hidden',
        }}>
            {/* <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 4, zIndex: 10 }}>
                {!permanentNodeIds?.has?.(id) && (
                    <X
                        size={16}
                        onClick={(e) => {
                            e.stopPropagation();
                            data.onRequestDelete?.(id);
                        }}
                        className="prevent-node-click"
                        style={{ cursor: 'pointer', color: '#f43f5e' }}
                    />
                )}
                <MoreVertical
                    size={16}
                    onClick={openMenu}
                    className="prevent-node-click"
                    style={{ cursor: 'pointer' }}
                />
            </div> */}
            <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 4, zIndex: 10 }}>
                {!permanentNodeIds.has(id) && <X onClick={e => { e.stopPropagation(); data.onRequestDelete?.(id) }} style={{ cursor: 'pointer' }} />}
                {Trigger}
            </div>

            {Menu}

            {menuOpen && createPortal(
                <div
                    ref={menuRef}
                    style={{
                        position: 'absolute',
                        top: menuPos.top,
                        left: menuPos.left,
                        background: '#fff',
                        border: '1px solid #ccc',
                        borderRadius: 6,
                        zIndex: 99999,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        width: 160,
                    }}
                >
                    {['Upload a file', 'Paste a link', 'Connect a CRM'].map((item) => (
                        <div
                            key={item}
                            style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                            onClick={() => {
                                setMenuOpen(false);
                                console.log(`${item} clicked`);
                            }}
                        >
                            {item}
                        </div>
                    ))}
                </div>,
                menuContainerRef.current
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {data.icon}
                <strong style={{ fontWeight: 600 }}>{data.label}</strong>
            </div>
            <div
                style={{
                    marginTop: 6,
                    fontSize: '0.85em',
                    color: '#444',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: 'vertical',
                }}
                title={data.text}
            >
                {data.text || ' '}
            </div>
            <Handle type="source" position={Position.Right} style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }} />
            <Handle type="target" position={Position.Left} style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }} />
        </div>
    );
};

const DagEngineCore = () => {
    const reactFlowWrapper = useRef(null);
    const { screenToFlowPosition, getNodes, getEdges } = useReactFlow();
    const [dropdownValue, setDropdownValue] = useState('');
    const [selectedNodeId, setSelectedNodeId] = useState(null);
    const [textareaValue, setTextareaValue] = useState('');
    const [newNodePosition, setNewNodePosition] = useState<any>(null);
    const [newNodeFromId, setNewNodeFromId] = useState(null);
    const [newNodeHeader, setNewNodeHeader] = useState('');
    const [showNewNodeModal, setShowNewNodeModal] = useState(false);
    const [pendingDeleteId, setPendingDeleteId] = useState(null);


    const [nodes, setNodes, onNodesChange] = useNodesState([
        {
            id: '1', position: { x: 0, y: 100 }, data: {
                label: 'Select Channel',
                value: '',
                onChange: () => { },
                onRequestDelete: () => { }
            }, type: 'dropdownNode'
        },
        {
            id: '2', position: { x: 300, y: 100 }, data: {
                label: 'Configure your AI Analyzer',
                text: '',
                onUpload: () => { },
                onPasteLink: () => { },
                onConnectCrm: () => { },
            }, type: 'textNode'
        },
        {
            id: '3',
            position: { x: 600, y: 100 },
            data: {
                label: 'Automate CRM Record',
                text: '',
                icon: (
                    <img
                        src="https://cdn-icons-png.flaticon.com/512/5968/5968705.png" // Working SalesForce-like icon
                        alt="SalesForce"
                        style={{ width: 20, height: 20, objectFit: 'contain' }}
                    />
                ),
            },
            type: 'textNode',
        },
        { id: '4', position: { x: 900, y: 100 }, data: { label: 'Qualified lead conversion', text: '' }, type: 'textNode' },
    ]);

    const [edges, setEdges, onEdgesChange] = useEdgesState([
        { id: 'e1-2', source: '1', target: '2', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
        { id: 'e2-3', source: '2', target: '3', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
        { id: 'e3-4', source: '3', target: '4', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
    ]);

    const onConnect = useCallback((params: any) => {
        setEdges((eds) => addEdge({ ...params, style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } }, eds));
    }, [setEdges]);

    useEffect(() => {
        setNodes((nds: any) => nds.map((node: any) => {
            if (node.id === '1') return { ...node, data: { ...node.data, value: dropdownValue, onChange: setDropdownValue } };
            else if (node.type === 'textNode') return { ...node, data: { ...node.data, onRequestDelete: (id: any) => setPendingDeleteId(id) } };
            return node;
        }));
    }, [dropdownValue, setNodes]);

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
            setShowNewNodeModal(true);
        }
    }, [screenToFlowPosition]);

    const addNewNodeWithHeader = () => {
        const newId = `${Date.now()}`;
        const newNode = { id: newId, position: newNodePosition, data: { label: newNodeHeader, text: '', onRequestDelete: (id: any) => setPendingDeleteId(id) }, type: 'textNode' };
        setNodes((nds: any) => [...nds, newNode]);
        setEdges((eds: any) => [...eds, { id: `e${newNodeFromId}-${newId}`, source: newNodeFromId, target: newId, style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } }]);
        setNewNodeHeader('');
        setShowNewNodeModal(false);
    };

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
            <div style={{ width: '100%', height: '100%' }} ref={reactFlowWrapper}>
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

            {showNewNodeModal && (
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
                        <h3 style={{ marginBottom: 20 }}>Enter Node Header</h3>
                        <input autoFocus type="text" value={newNodeHeader} onChange={(e) => setNewNodeHeader(e.target.value)} placeholder="New Node Title" style={{ width: '100%', padding: 10, fontSize: 16, borderRadius: 6 }} />
                        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                            <button onClick={() => setShowNewNodeModal(false)}>Cancel</button>
                            <button onClick={addNewNodeWithHeader} style={saveBtnStyle}>Add</button>
                        </div>
                    </div>
                </div>
            )}

            {pendingDeleteId && (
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
                        <h3>Confirm Delete</h3>
                        <p>Are you sure you want to delete this node?</p>
                        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                            <button onClick={() => setPendingDeleteId(null)}>Cancel</button>
                            <button onClick={confirmDeleteNode} style={saveBtnStyle}>Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}


const AddAiAgentWorkFlowPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: channels = [], isLoading: channelsLoading, isError: channelsError, } = useGetConnectorChannelsQuery();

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

    const data = `{You are an AI assistant designed to evaluate inbound sales inquiries.

Please analyze the following message and determine the sender's intent, interest level, and tone. Based on the analysis, return a structured response with the following fields: 1. qualification_status: "qualified" or "unqualified" 2. confidence_score: an integer from 0 to 100, reflecting how confident you are in the qualification 3. summary: a 1–2 sentence summary of the sender's message and inferred intent Instructions: - - If the confidence_score is greater than or equal to 85, mark the lead as "qualified". - If the confidence_score is below 85, mark the lead as "unqualified". - Use your best judgment based on the content and tone of the message. Context: - Channel: {{channel_name}} - Sender ID: {{sender_id}} - Message: "{{message_content}}" [USER_CUSTOM_INSTRUCTIONS]  Return the output as a valid JSON object with the fields: qualification_status, confidence_score, and summary.}`;



    return (
        <>
            <ReactFlowProvider>
                <div className="flex">

                    {/* LEFT PANEL */}
                    <SubscriberLeftPanel />

                    {/* RIGHT PANEL */}
                    <div className="w-full max-h-screen overflow-auto px-8 pt-2 pb-8">
                        <div className="flex justify-end">
                            <ThemeSwitcher2 />
                        </div>
                        <div className="flex items-center  pb-5">
                            <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Template 3</h2>
                            <div className="ml-auto">
                                <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                                    <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                </button>
                            </div>
                        </div>
                        <>
                            <DagEngineCore />
                        </>
                        <div className="flex flex-col h-full flex-1 w-full bg-[#F5F5F5] dark:bg-[#1e1e1e] px-8 pt-8 relative">
                            <div className="absolute z-0 top-0 left-0 w-full h-full bg-[url('/images/dot-bg.svg')] bg-repeat opacity-100 dark:opacity-20"></div>
                            <div className="flex justify-end relative z-1">
                                <button onClick={handleStart} type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Start Now</button>
                            </div>
                            <div className="flex flex-col h-full justify-center flex-1 items-center py-8 relative z-1">
                                <div className="flex flex-wrap w-full relative -mx-4">
                                    <div className="absolute top-1/2 left-4 w-[calc(100%-32px)] h-0.25 bg-[#9747FF]"></div>
                                    {/* Select Channel */}
                                    <div className="flex flex-col w-1/4 p-4">
                                        <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                            <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Select Channel</h3>
                                            <div className="inline-flex ml-auto absolute top-2 right-2">
                                                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => setOpenWhatsApp(true)}>
                                                    <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                                </button>
                                            </div>
                                            <div className="flex">
                                                <FormControl fullWidth error={!!channelError}>
                                                    <InputLabel>Select Channel </InputLabel>
                                                    <Select
                                                        value={selectedChannel}
                                                        label="Connector Channel"
                                                        onChange={(e) => {
                                                            setChannelError(null);
                                                            setSelectedChannel(e.target.value as string)
                                                        }}
                                                    >
                                                        {channelsLoading && <MenuItem value=""> <em>Loading…</em> </MenuItem>}
                                                        {channelsError && <MenuItem value=""> <em>Unable to load</em> </MenuItem>}
                                                        {!channelsLoading && !channelsError &&
                                                            channels.map((chan) => (
                                                                <MenuItem key={chan.id} value={chan.id}> {chan.name} </MenuItem>
                                                            ))}
                                                    </Select>
                                                    <FormHelperText> {channelError} </FormHelperText>
                                                </FormControl>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Configure your AI analyzer */}
                                    <div className="flex flex-col w-1/4 p-4">
                                        <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                            <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Configure your AI Analyzer</h3>
                                            <div className="inline-flex ml-auto absolute top-2 right-2">
                                                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => setOpenConfigure(true)} >
                                                    <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                                </button>
                                            </div>
                                            <div className="mt-1.25">
                                                <pre className="text-gray-500 dark:text-white text-sm font-normal overflow-hidden whitespace-nowrap text-ellipsis">{data}</pre>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Automate CRM record */}
                                    <div className="flex flex-col w-1/4 p-4">
                                        <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                            <div className="inline-flex ml-auto absolute top-2 right-2">
                                                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => setOpenAutomateCrm(true)} >
                                                    <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                                </button>
                                            </div>
                                            <div className="pt-4 pb-2 flex items-center">
                                                <img src="mages/logo-1.jpg" alt="" className="w-10.25 h-auto" />
                                                <span className="text-gray-900 dark:text-white text-medium font-semibold pl-2">Automate CRM Record</span>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Qualified lead conversion */}
                                    <div className="flex flex-col w-1/4 p-4">
                                        <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                            <div className="inline-flex ml-auto absolute top-2 right-2">
                                                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => openQualified()}>
                                                    <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                                </button>
                                            </div>
                                            <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Qualified lead conversion</h3>
                                            <div className="block text-gray-500 dark:text-white text-xs font-normal overflow-hidden whitespace-nowrap text-ellipsis mt-0.5">Hi, I am John, Please Schedule call...</div>
                                            <a href="" className="inline-flex text-brand-600 text-xs font-normal hover:underline">Calendly/dummylink.com</a>
                                        </div>
                                    </div>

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
