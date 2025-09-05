import { Tooltip } from "@mui/material";

type FlowRunPeriod = "hour" | "day" | "week";

type AgentTotals = {
    id: string;
    name: string;
    isPublished?: boolean;
    total: number;
    breakdown?: Array<{ label: string; count: number }>;
    statusCounts?: { [status: string]: number };
};

type Props = {
    loading: boolean;
    error: boolean;
    period: FlowRunPeriod;
    data?: { period: FlowRunPeriod; agents: AgentTotals[] };
    onRetry: () => void;
    onChangePeriod: (p: FlowRunPeriod) => void;
    topN?: number; // optional
};

const PALETTE = [
    "#7C3AED", // 1
    "#A78BFA", // 2
    "#C4B5FD", // 3
    "#DDD6FE", // 4
    "#EDE9FE", // 5
    "#F5F3FF", // 6
];

function buildSegments(agent: AgentTotals): Array<{ label: string; count: number }> {
    if (agent.breakdown && agent.breakdown.length) return agent.breakdown;
    if (agent.statusCounts && Object.keys(agent.statusCounts).length) {
        return Object.entries(agent.statusCounts).map(([label, count]) => ({
            label,
            count: Number(count ?? 0),
        }));
    }
    return [{ label: "Total", count: agent.total ?? 0 }];
}

export default function AgentTotalsBar({
    loading,
    error,
    data,
    onRetry,
    topN = 5,
}: Props) {
    if (loading) {
        return <div className="h-72 grid place-items-center text-sm text-gray-500">Loading...</div>;
    }
    if (error) {
        return (
            <div className="h-72 grid place-items-center">
                <div className="text-center">
                    <p className="text-sm text-red-600 mb-2">Failed to load totals.</p>
                    <button onClick={onRetry} className="px-3 py-1 text-sm rounded-md border border-gray-300 hover:bg-gray-50">
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const agents = (data?.agents ?? []).slice();
    if (!agents.length) {
        return <div className="h-72 grid place-items-center text-sm text-gray-500">No data</div>;
    }

    // sort + take topN
    agents.sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
    const visible = agents.slice(0, topN);

    // Y ticks (0, 25%, 50%, 75%, 100% of max)
    const maxTotal = Math.max(...visible.map((a) => a.total || 0), 1);
    const rawTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(t * maxTotal));
    const yTicks = Array.from(new Set(rawTicks)).sort((a, b) => a - b);

    return (
        <div className="w-full">
            {/* Section title */}
            <h3 className="text-sm font-medium text-gray-900 mb-5">Agent runs</h3>

            {/* Chart frame: left/bottom border = axes */}
            <div className="relative">
                <div className="relative h-72 border-l border-b border-gray-200 dark:border-gray-700 px-4 pt-2">
                    {/* Plot area (bars + grid) */}
                    <div className="relative h-52">
                        {/* Y-axis grid lines + tick labels (highlighted max line) */}
                        <div className="pointer-events-none absolute inset-0">
                            {yTicks.map((tick, idx) => {
                                const pct = Math.max(0, Math.min(100, (tick / maxTotal) * 100));
                                const isMax = tick === maxTotal;
                                return (
                                    <div key={idx} className="absolute left-0 right-0" style={{ bottom: `${pct}%` }}>
                                        {tick !== 0 && (
                                            <div
                                                className={
                                                    "absolute left-4 right-0 border-t " +
                                                    (isMax
                                                        ? "border-gray-300 dark:border-gray-600"
                                                        : "border-gray-100 dark:border-gray-800")
                                                }
                                            />
                                        )}
                                        {/* tick label near Y-axis */}
                                        <div className={"absolute -top-1.75 left-0 text-[10px] text-gray-400 dark:text-gray-100 " + (tick === 0 ? "-top-3" : "")}>{tick}</div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Bars */}
                        <div className="relative h-full flex items-end gap-6 pl-5">
                            {visible.map((agent) => {
                                const segments = buildSegments(agent);
                                const total =
                                    agent.total || segments.reduce((s, x) => s + (x.count || 0), 0);
                                const heightPct = (v: number) =>
                                    `${Math.max(0, Math.min(100, (v / maxTotal) * 100))}%`;

                                return (
                                    <div key={agent.id} className="relative w-16 h-full">
                                        {/* total above bar (positioned at bar top) */}
                                        <div
                                            className="absolute left-1/2 -translate-x-1/2 text-[10px] text-gray-700 dark:text-gray-300"
                                            style={{ bottom: heightPct(total) }}
                                        >
                                            {total}
                                        </div>
                                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-full rounded-md overflow-hidden flex flex-col-reverse">
                                            {segments.map((seg, idx) => (
                                                <div
                                                    key={idx}
                                                    title={`${agent.name} — ${seg.label}: ${seg.count}`}
                                                    style={{ height: heightPct(seg.count || 0), background: PALETTE[idx % PALETTE.length] }}
                                                    className="transition-all duration-500"
                                                />
                                            ))}
                                        </div>
                                        {/* X label moved below plot area */}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* X-axis labels */}
                    <div className="mt-1 flex items-start gap-6 pl-5">
                        {visible.map((agent) => (
                            <Tooltip title={agent.name} placement="top" arrow>
                                <div key={agent.id} className="w-16 text-[10px] text-gray-600 dark:text-gray-100 text-center truncate cursor-default">
                                    {agent.name}
                                </div>
                            </Tooltip>
                        ))}
                    </div>
                </div>

                {/* Simple legend from visible segments */}
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-gray-600 dark:text-gray-100">
                    {Array.from(
                        new Map(
                            visible
                                .flatMap((a) => buildSegments(a))
                                .map((s, i) => [s.label, i])
                        ).keys()
                    ).map((label, i) => (
                        <div key={label} className="flex items-center gap-1">
                            <span className="inline-block w-3 h-3 rounded-[3px]" style={{ background: PALETTE[i % PALETTE.length] }} />
                            <span>{label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
