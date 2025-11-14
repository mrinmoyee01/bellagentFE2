import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

// import { themeColor } from "@/helpers/constants";

export type SimpleNodeType = "dropdown" | "text";

export interface SimpleFlowNode {
	id: string;
	type: SimpleNodeType;
	// data: shape is free-form; component will read what it needs
	data: any;
}

export interface SimpleEdge {
	id: string;
	source: string;
	target: string;
}

interface SimpleDagCanvasProps {
	nodes: SimpleFlowNode[];
	edges: SimpleEdge[];
	renderNode: (node: SimpleFlowNode) => React.ReactNode;
	onNodeClick?: (node: SimpleFlowNode) => void;
	className?: string;
}

/**
 * Renders nodes in a single row with equal spacing and draws connectors
 * using an absolutely-positioned SVG. No pan/zoom/drag.
 */
export const SimpleDagCanvas: React.FC<SimpleDagCanvasProps> = ({
	nodes,
	edges,
	renderNode,
	onNodeClick,
	// className,
}) => {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
	const [links, setLinks] = useState<Array<{ id: string; x1: number; y1: number; x2: number; y2: number }>>([]);

	const setNodeRef = (id: string) => (el: HTMLDivElement | null) => {
		nodeRefs.current[id] = el;
	};

	const computeLinks = () => {
		const container = containerRef.current;
		if (!container) return;
		const cr = container.getBoundingClientRect();

		const getLeftCenter = (el: HTMLDivElement) => {
			const r = el.getBoundingClientRect();
			return { x: r.left - cr.left, y: r.top - cr.top + r.height / 2 };
		};
		const getRightCenter = (el: HTMLDivElement) => {
			const r = el.getBoundingClientRect();
			return { x: r.right - cr.left, y: r.top - cr.top + r.height / 2 };
		};

		const next: Array<{ id: string; x1: number; y1: number; x2: number; y2: number }> = [];
		edges.forEach((e) => {
			const sEl = nodeRefs.current[e.source];
			const tEl = nodeRefs.current[e.target];
			if (!sEl || !tEl) return;
			const s = getRightCenter(sEl);
			const t = getLeftCenter(tEl);
			next.push({ id: e.id, x1: s.x, y1: s.y, x2: t.x, y2: t.y });
		});
		setLinks(next);
	};

	// recompute on mount, resize, nodes length change
	useLayoutEffect(() => {
		computeLinks();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [nodes.length, edges.length]);

	useEffect(() => {
		const ro = new ResizeObserver(() => computeLinks());
		if (containerRef.current) ro.observe(containerRef.current);
		Object.values(nodeRefs.current).forEach((el) => el && ro.observe(el));
		const onWin = () => computeLinks();
		window.addEventListener("resize", onWin);
		return () => {
			window.removeEventListener("resize", onWin);
			ro.disconnect();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [nodes.length, edges.length]);

	return (
		<div
			ref={containerRef}
			// className={className ?? ""}
			className="flex flex-col relative w-full overflow-auto py-8 min-h-full flex-1"
			// style={{ position: "relative", width: "100%", minHeight: 340 }}
		>
			{/* connectors */}
			<svg
				width="100%"
				height="100%"
				style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
				viewBox={`0 0 ${containerRef.current?.clientWidth ?? 0} ${containerRef.current?.clientHeight ?? 0}`}
				preserveAspectRatio="none"
			>
				{/* <defs>
					<marker
						id="arrow"
						markerWidth="10"
						markerHeight="10"
						refX="8"
						refY="3"
						orient="auto"
						markerUnits="strokeWidth"
					>
						<path d="M0,0 L0,6 L9,3 z" fill={themeColor} />
					</marker>
				</defs> */}
				{links.map((l) => (
					<line
						key={l.id}
						x1={l.x1}
						y1={l.y1}
						x2={l.x2}
						y2={l.y2}
						// stroke={themeColor}
						strokeWidth={2}
						markerEnd="url(#arrow)"
						className="stroke-[var(--brand-200)]"
					/>
				))}
			</svg>

			{/* nodes */}
			<div
				className="flex gap-6 md:gap-[38px] items-center justify-start mt-30"
				// style={{ position: "relative", padding: "40px 20px" }}
			>
				{nodes.map((n) => (
					<div
						key={n.id}
						ref={setNodeRef(n.id)}
						onClick={() => onNodeClick?.(n)}
						// style={{ position: "relative" }}
						className="relative flex-1"
					>
						{renderNode(n)}
					</div>
				))}
			</div>
		</div>
	);
};
