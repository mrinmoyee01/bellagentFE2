import React, { useState, Fragment } from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

type JsonViewerProps = {
    data: any;
    collapsed?: number;
};

// Utility: detect simple primitives
const isPrimitive = (v: any) =>
    v === null || ["string", "number", "boolean"].includes(typeof v);

// Utility: pretty print primitives with small styling
const Primitive = ({ value }: { value: any }) => {
    if (value === null) return <span className="text-gray-500">null</span>;
    if (typeof value === "string")
        return <span className="text-emerald-700 break-words">{`"${value}"`}</span>;
    if (typeof value === "number")
        return <span className="text-indigo-700">{String(value)}</span>;
    if (typeof value === "boolean")
        return <span className="text-fuchsia-700">{String(value)}</span>;
    return <span className="text-gray-800">{String(value)}</span>;
};

type NodeProps = {
    name?: string | number | null;
    value: any;
    depth: number;
    collapsed: number;
};

const Indent = ({ depth }: { depth: number }) => (
    <span style={{ paddingLeft: depth * 14 }} />
);

const JsonNode: React.FC<NodeProps> = ({ name, value, depth, collapsed }) => {
    const isObj = value && typeof value === "object" && !Array.isArray(value);
    const isArr = Array.isArray(value);

    // Open if current depth is less than collapsed threshold
    const defaultOpen = depth < (collapsed ?? 1);
    const [open, setOpen] = useState<boolean>(defaultOpen);

    // Key label
    const KeyLabel = () =>
        name !== null && name !== undefined ? (
            <span className="text-sky-700 mr-1">{typeof name === "number" ? `[${name}]` : `"${name}"`}:</span>
        ) : null;

    if (isPrimitive(value)) {
        return (
            <div className="font-mono text-sm leading-6">
                <Indent depth={depth} />
                <KeyLabel />
                <Primitive value={value} />
            </div>
        );
    }

    if (isArr || isObj) {
        // Type entries explicitly as tuples so destructuring in .map is type-safe
        const entries: Array<[string | number, any]> = isArr
            ? (value as any[]).map((v: any, i: number) => [i, v] as [number, any])
            : (Object.entries(value) as Array<[string, any]>);

        const bracketOpen = isArr ? "[" : "{";
        const bracketClose = isArr ? "]" : "}";

        return (
            <div className="font-mono text-sm">
                <div className="flex items-center">
                    <Indent depth={depth} />
                    <button
                        type="button"
                        className="inline-flex items-center gap-1 text-gray-700 dark:text-gray-200 hover:opacity-80"
                        onClick={() => setOpen((p) => !p)}
                        aria-label={open ? "Collapse" : "Expand"}
                    >
                        {open ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                        <KeyLabel />
                        <span className="text-gray-500">
                            {bracketOpen}
                            {!open && ` … ${entries.length} item${entries.length === 1 ? "" : "s"} `}
                            {bracketClose}
                        </span>
                    </button>
                </div>

                {open && (
                    <Fragment>
                        <div className="border-l border-gray-200 dark:border-neutral-700 ml-[10px]">
                            {entries.length === 0 ? (
                                <div className="font-mono text-sm">
                                    <Indent depth={depth + 1} />
                                    <span className="text-gray-400 italic">empty</span>
                                </div>
                            ) : (
                                entries.map(([k, v]) => (
                                    <JsonNode
                                        key={String(k)}
                                        name={k}
                                        value={v}
                                        depth={depth + 1}
                                        collapsed={collapsed}
                                    />
                                ))
                            )}
                        </div>
                        <div className="font-mono text-sm">
                            <Indent depth={depth} />
                            <span className="text-gray-500">{bracketClose}</span>
                        </div>
                    </Fragment>
                )}
            </div>
        );
    }

    // Fallback (shouldn't usually reach here)
    return (
        <div className="font-mono text-sm">
            <Indent depth={depth} />
            <KeyLabel />
            <span className="text-gray-800">{String(value)}</span>
        </div>
    );
};

const JsonViewer: React.FC<JsonViewerProps> = ({ data, collapsed = 1 }) => {
    return (
        <div className="font-mono text-sm text-gray-900 dark:text-gray-100">
            <JsonNode name={null} value={data} depth={0} collapsed={collapsed} />
        </div>
    );
};

export default JsonViewer;