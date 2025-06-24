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

export const channelOptions = [
    {
        label: 'WhatsApp',
        value: 'whatsapp',
        icon: <img src="/images/icons/whatsapp-icon.svg" alt="WhatsApp" className="w-5 h-auto"/>,
    },
    {
        label: 'Facebook',
        value: 'facebook',
        icon: <img src="/images/icons/facebook-icon.svg" alt="Facebook" className="w-5 h-auto"/>,
    },
    {
        label: 'Messenger',
        value: 'messenger',
        icon: <img src="/images/icons/messenger-icon.svg" alt="Messenger" className="w-5 h-auto"/>,
    },
    {
        label: 'Instagram',
        value: 'instagram',
        icon: <img src="/images/icons/instagram-icon.svg" alt="Instagram" className="w-5 h-auto"/>,
    },
    {
        label: 'Gmail',
        value: 'gmail',
        icon: <img src="/images/icons/gmail-icon.svg" alt="Gmail" className="w-5 h-auto"/>,
    },
    {
        label: 'Website Chatbot',
        value: 'website_chatbot',
        icon: <img src="/images/icons/chatbot-icon.svg" alt="Website Chatbot" className="w-5 h-auto"/>,
    },

    // {
    //     label: 'Gmail',
    //     value: 'gmail',
    //     icon: <img src="https://upload.wikimedia.org/wikipedia/commons/4/4e/Gmail_Icon.png" alt="Gmail" className="w-5 h-auto"/>,
    // },
    // {
    //     label: 'Sales Force',
    //     value: 'salesforce',
    //     icon: (
    //         <img
    //             src="https://cdn-icons-png.flaticon.com/512/5968/5968705.png"
    //             alt="SalesForce"
    //             className="w-5 h-auto"/>
    //     ),
    // },
    // {
    //     label: 'Quick Book',
    //     value: 'quick-book',
    //     icon: (
    //         <img
    //             src="https://cdn.iconscout.com/icon/free/png-256/free-quickbooks-282206.png"
    //             alt="QuickBook"
    //             className="w-5 h-auto" />
    //     ),
    // },
    // {
    //     label: 'Sand Box',
    //     value: 'sandbox',
    //     icon: <img src="https://cdn-icons-png.flaticon.com/512/1006/1006540.png" alt="Sandbox" className="w-5 h-auto" />,
    // },
    // {
    //     label: 'Google Sheet',
    //     value: 'google-sheet',
    //     icon: (
    //         <img
    //             src="https://cdn-icons-png.flaticon.com/512/2965/2965301.png"
    //             alt="GoogleSheet"
    //             className="w-5 h-auto" />
    //     ),
    // },
];

const themeColor = '#a855f7';

const permanentNodeIds = new Set(['1', '2', '3', '4']);

export const DropdownNode = ({ data }: any) => {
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
            <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 4, zIndex: 10 }}>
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
            </div>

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
                <strong style={{ fontWeight: 600 }}>{data.label}dddd</strong>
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
        { id: '1', position: { x: 0, y: 100 }, data: { label: 'Select Channel', value: '', onChange: () => { } }, type: 'dropdownNode' },
        { id: '2', position: { x: 300, y: 100 }, data: { label: 'Configure your AI Analyzer', text: '' }, type: 'textNode' },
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
        setNodes((nds) => [...nds, newNode]);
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
            <div style={{ width: '100vw', height: '100vh' }} ref={reactFlowWrapper}>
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
};

const DagEngine = () => (
    <ReactFlowProvider>
        <DagEngineCore />
    </ReactFlowProvider>
);

export default DagEngine;

