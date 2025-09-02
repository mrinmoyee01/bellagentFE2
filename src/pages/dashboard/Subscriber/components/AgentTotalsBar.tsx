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
    // priority: breakdown[] -> statusCounts -> single total segment
    if (agent.breakdown && agent.breakdown.length) {
        return agent.breakdown;
    }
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
                    <button
                        onClick={onRetry}
                        className="px-3 py-1 text-sm rounded-md border border-gray-300 hover:bg-gray-50"
                    >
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

    // sort by total desc and pick topN to keep clean like screenshot
    agents.sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
    const visible = agents.slice(0, topN);

    const maxTotal = Math.max(...visible.map((a) => a.total || 0), 1);
    // Build simple Y-axis ticks at 0/25/50/75/100% of max
    const rawTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(t * maxTotal));
    const yTicks = Array.from(new Set(rawTicks)).sort((a, b) => a - b);

    return (
        <div className="w-full">
            {/* Header / controls */}
            <h3 className="text-sm font-medium text-gray-900">Agent runs</h3>

            {/* Chart */}
            <div className="relative">
                <div className="relative h-72 border-l border-b border-gray-200 dark:border-gray-700 px-4 pt-2">
                    {/* Y-axis grid lines and labels */}
                    <div className="pointer-events-none absolute inset-0">
                        {yTicks.map((tick, idx) => {
                            const pct = Math.max(0, Math.min(100, (tick / maxTotal) * 100));
                            return (
                                <div key={idx} className="absolute left-0 right-0" style={{ bottom: `${pct}%` }}>
                                    {tick !== 0 && (
                                        <div className="absolute left-4 right-0 border-t border-gray-100 dark:border-gray-800" />
                                    )}
                                    <div className="absolute left-0 translate-y-1/2 text-[10px] text-gray-400">{tick}</div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="relative h-full flex items-end gap-6">
                        {visible.map((agent) => {
                            const segments = buildSegments(agent);
                            const total = agent.total || segments.reduce((s, x) => s + (x.count || 0), 0);
                            const heightPct = (v: number) => `${Math.max(0, Math.min(100, (v / maxTotal) * 100))}%`;

                            return (
                                <div key={agent.id} className="flex flex-col items-center w-16">
                                    {/* Show total above the bar for quick read */}
                                    <div className="text-[10px] text-gray-700 dark:text-gray-300 mb-1">{total}</div>
                                    <div className="w-12 h-52 rounded-md overflow-hidden flex flex-col-reverse">
                                        {segments.map((seg, idx) => (
                                            <div
                                                key={idx}
                                                title={`${agent.name} — ${seg.label}: ${seg.count}`}
                                                style={{
                                                    height: heightPct(seg.count || 0),
                                                    background: PALETTE[idx % PALETTE.length],
                                                }}
                                                className="transition-all duration-500"
                                            />
                                        ))}
                                    </div>
                                    <div className="mt-1 text-[10px] text-gray-600 text-center truncate w-16">{agent.name}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Legend (from first visible agent’s segments, or union) */}
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-gray-600">
                    {Array.from(
                        new Map(
                            visible
                                .flatMap((a) => buildSegments(a))
                                .map((s) => [s.label, s.label] as const)
                        ).keys()
                    ).map((label, idx) => (
                        <div key={label} className="flex items-center gap-1">
                            <span
                                className="inline-block w-3 h-3 rounded-sm"
                                style={{ background: PALETTE[idx % PALETTE.length] }}
                            />
                            <span>{label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
