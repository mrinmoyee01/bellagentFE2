import {
    ReactFlow,
    MiniMap,
    Controls,
    Background,
    useReactFlow,
    useEdgesState,
    addEdge,
    getIncomers,
    getOutgoers,
    getConnectedEdges,
    MarkerType
} from '@xyflow/react';
import type { Node } from '@xyflow/react';
import { useCallback, useRef, useState } from 'react';

import { DropdownNode } from './DropdownNode';
import TextNode from './TextNode';

import { ConfirmationModal } from '@/components/ConfirmationModal';
import { themeColor } from '@/helpers/constants';


export const permanentNodeIds = new Set(['1', '2', '3', '4', '5']);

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

interface DagEngineCoreProps {
    nodes: any[];
    setNodes: any;
    onNodesChange: any;
    channelOptions?: any[];
}

export const DagEngineCore = ({ nodes, setNodes, onNodesChange, channelOptions }: DagEngineCoreProps) => {
    const reactFlowWrapper = useRef(null);
    const { screenToFlowPosition, getNodes, getEdges } = useReactFlow();
    const [selectedNodeId, setSelectedNodeId] = useState(null);
    const [textareaValue, setTextareaValue] = useState('');
    const [pendingDeleteId, setPendingDeleteId] = useState(null);

    const [edges, setEdges, onEdgesChange] = useEdgesState([
        { id: 'e1-2', source: '1', target: '2', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
        { id: 'e2-3', source: '2', target: '3', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
        { id: 'e3-4', source: '3', target: '4', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
        { id: 'e4-5', source: '4', target: '5', style: { stroke: themeColor }, markerEnd: { type: MarkerType.ArrowClosed, color: themeColor } },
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
        if (!connectionState.isValid) return;
        const { clientX, clientY } = 'changedTouches' in event ? event.changedTouches[0] : event;
        const position = screenToFlowPosition({ x: clientX, y: clientY });
        console.log('Suggested new node position:', position);
        // Here you can trigger modal or new node logic
    }, [screenToFlowPosition]);

    const confirmDeleteNode = () => {
        const id = pendingDeleteId;
        const nodes = getNodes();
        const edges = getEdges();
        const nodeToDelete: any = nodes.find((n) => n.id === id);
        const incomers = getIncomers(nodeToDelete, nodes, edges);
        const outgoers = getOutgoers(nodeToDelete, nodes, edges);
        const connectedEdges = getConnectedEdges([nodeToDelete], edges);
        const remainingEdges = edges.filter((edge) => !connectedEdges.includes(edge));
        const createdEdges = incomers.flatMap(({ id: source }) =>
            outgoers.map(({ id: target }) => ({
                id: `${source}->${target}`,
                source,
                target,
                style: { stroke: themeColor },
                markerEnd: { type: MarkerType.ArrowClosed, color: themeColor }
            }))
        );
        setEdges([...remainingEdges, ...createdEdges] as any);
        setNodes((nds: Node[]) => nds.filter((n: Node) => n.id !== id));
        setPendingDeleteId(null);
    };

    return (
        <>
            <div style={{ width: '100%', height: '80vh' }} ref={reactFlowWrapper}>
                <ReactFlow
                    nodes={nodes.map((n) =>
                        n.type === 'dropdownNode'
                            ? {
                                ...n,
                                data: {
                                    ...n.data,
                                    channelOptions: channelOptions?.map(opt => ({
                                        ...opt,
                                        status: opt.status, // ✅ propagate status into dropdown data
                                    }))
                                }
                            }
                            : n
                    )}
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
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                    <div style={modalBoxStyle}>
                        <h3 className="mb-5">{nodes.find((n) => n.id === selectedNodeId)?.data?.label}</h3>
                        <textarea
                            rows={10}
                            value={textareaValue}
                            onChange={(e) => setTextareaValue(e.target.value)}
                            style={{ width: '100%', resize: 'vertical', padding: 12, fontSize: 14 }}
                        />
                        <div className="mt-5 flex justify-end gap-4">
                            <button onClick={closeModal}>Cancel</button>
                            <button onClick={saveTextToNode} style={saveBtnStyle}>Save</button>
                        </div>
                    </div>
                </div>
            )}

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
};
