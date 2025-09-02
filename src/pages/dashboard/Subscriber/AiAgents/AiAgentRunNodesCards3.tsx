import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box,
    Typography,
    CircularProgress,
    LinearProgress,
    Paper,
    Stack,
    Pagination,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material';

import { useGetFlowNodeRunsByFlowRunQuery } from '@/store/api/agentNodeApi';
import { pagePaths } from '@/configs/pagePaths';
import BackButton from '@/components/ui/BackButton';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { type Dayjs } from "dayjs";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { Search as SearchIcon } from "lucide-react";
dayjs.extend(utc);
dayjs.extend(timezone);

const AiAgentRunNodesCards3: React.FC = () => {
    const { rundId, agentId } = useParams<{ rundId: string, agentId: string }>();
    const navigate = useNavigate();
    const { data: nodeRuns, isLoading, isError } = useGetFlowNodeRunsByFlowRunQuery(rundId!);

    // Filters (client-side)
    const userTz = useMemo(() => {
        try { return dayjs.tz.guess(); } catch { return "UTC"; }
    }, []);
    const defaultStart = useMemo(() => dayjs().subtract(1, "month").startOf("month"), []);
    const defaultEnd = useMemo(() => dayjs(), []);
    const [start, setStart] = useState<Dayjs | null>(defaultStart);
    const [end, setEnd] = useState<Dayjs | null>(defaultEnd);
    const [sortOrder, setSortOrder] = useState<"DESC" | "ASC">("DESC");
    const startLocalDate = useMemo(() => (start ? start.format("YYYY-MM-DD") : undefined), [start]);
    const endLocalDate = useMemo(() => (end ? end.format("YYYY-MM-DD") : undefined), [end]);
    const [appliedFilters, setAppliedFilters] = useState<{ startDate?: string; endDate?: string; tz?: string; sortOrder: "DESC" | "ASC" } | null>(null);
    const rangeInvalid = useMemo(() => {
        if (!startLocalDate || !endLocalDate) return false;
        return dayjs(startLocalDate).isAfter(dayjs(endLocalDate));
    }, [startLocalDate, endLocalDate]);
    const onApply = () => {
        if (rangeInvalid) return;
        setAppliedFilters({ startDate: startLocalDate, endDate: endLocalDate, tz: userTz, sortOrder });
        setPage(1);
    };

    // Apply filtering + order on client
    const filteredSorted = useMemo(() => {
        const items = (nodeRuns ?? []).slice();
        const s = (appliedFilters?.startDate ?? defaultStart.format("YYYY-MM-DD"));
        const e = (appliedFilters?.endDate ?? defaultEnd.format("YYYY-MM-DD"));
        const sDate = dayjs(s);
        const eDate = dayjs(e).endOf("day");
        const within = items.filter((nr: any) => {
            const t = nr?.startedAt ? dayjs(nr.startedAt) : (nr?.createdAt ? dayjs(nr.createdAt) : null);
            if (!t) return false;
            return (t.isAfter(sDate) || t.isSame(sDate, 'day')) && (t.isBefore(eDate) || t.isSame(eDate, 'day'));
        });
        within.sort((a: any, b: any) => {
            const ta = a?.startedAt ? new Date(a.startedAt).getTime() : new Date(a?.createdAt ?? 0).getTime();
            const tb = b?.startedAt ? new Date(b.startedAt).getTime() : new Date(b?.createdAt ?? 0).getTime();
            return (appliedFilters?.sortOrder ?? 'DESC') === 'DESC' ? tb - ta : ta - tb;
        });
        return within;
    }, [nodeRuns, appliedFilters, defaultStart, defaultEnd]);

    // Pagination
    const [page, setPage] = useState(1);
    const limit = 12;
    const totalPages = useMemo(() => Math.max(1, Math.ceil((filteredSorted.length ?? 0) / limit)), [filteredSorted]);
    const paged = useMemo(() => {
        const startIdx = (page - 1) * limit;
        return filteredSorted.slice(startIdx, startIdx + limit);
    }, [filteredSorted, page]);

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography color="error">Error fetching flow node runs.</Typography>
            </Box>
        );
    }

    // continue to render components for empty state below to keep filters visible

    return (
        <Box>
            <BackButton />
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    alignItems={{ md: "center" }}
                    justifyContent="space-between"
                    sx={{ mb: 3 }}
                >
                    <Paper elevation={0} sx={{ p: 2, borderRadius: 3 }} className="bg-gradient-to-r from-indigo-500 to-violet-500">
                        <Typography variant="h6" fontWeight={700}>All Nodes</Typography>
                        <Typography variant="body2">{filteredSorted.length ?? 0} total</Typography>
                    </Paper>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems="center">
                        <DatePicker label="Start" value={start} onChange={setStart} slotProps={{ textField: { size: "small" } }} />
                        <DatePicker label="End" value={end} onChange={setEnd} slotProps={{ textField: { size: "small" } }} />
                        <FormControl size="small" sx={{ minWidth: 140 }}>
                            <InputLabel id="node-sort-by-label">Sort</InputLabel>
                            <Select
                                labelId="node-sort-by-label"
                                label="Sort"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value as any)}
                            >
                                <MenuItem value="DESC">Newest</MenuItem>
                                <MenuItem value="ASC">Oldest</MenuItem>
                            </Select>
                        </FormControl>
                        <button onClick={onApply} disabled={rangeInvalid}>
                            Apply
                        </button>
                    </Stack>
                </Stack>
            </LocalizationProvider>

            {/* Empty state */}
            {!isLoading && (filteredSorted.length ?? 0) === 0 && (
                <div className="w-full py-12 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                        <SearchIcon className="w-7 h-7 text-gray-500 dark:text-gray-400" />
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 font-medium">No nodes found</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try a different date range.</p>
                </div>
            )}

            <div className='flex flex-wrap -m-2 lg:-m-4'>
                {paged.map((nodeRun, idx) => (
                    <div key={idx} className='flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4'>
                        <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-3 lg:p-5.5">
                            <div className="inline-flex flex-col gap-1">
                                <div
                                    className='text-gray-900 dark:text-white text-md xl:text-lg font-semibold text-wrap-force'>
                                    {nodeRun.nodeKey}
                                </div>
                                <div className='text-success-700 text-sm font-semibold'>
                                    Status: {nodeRun.status}
                                </div>
                            </div>
                            {/* {run.errorMessage && (
                                <Typography variant="body2" color="error">
                                    Error: {run.errorMessage}
                                </Typography>
                            )} */}
                            <Box mt={2}>
                                <LinearProgress variant="determinate" value={nodeRun.percentage} className='rounded-xl' />
                                <div className='text-sm font-medium text-gray-800 dark:text-white'>
                                    Progress: {nodeRun.percentage}%
                                </div>
                            </Box>
                            <Box className="flex flex-col items-start gap-2 mt-4">
                                <div className='text-gray-600 dark:text-white text-sm text-center
                                     bg-gray-100 dark:bg-gray-600 rounded rounded-full px-3 py-2.5 flex-1'>
                                    Started: {new Date(nodeRun.startedAt).toLocaleString()}
                                </div>
                                {nodeRun.finishedAt && (
                                    <div className='text-gray-600 dark:text-white text-sm text-center 
                                        bg-gray-100 dark:bg-gray-600 rounded rounded-full px-3 py-2.5 flex-1'>
                                        Finished: {new Date(nodeRun.finishedAt).toLocaleString()}
                                    </div>
                                )}
                            </Box>
                            <div className="mt-auto"></div>
                            <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 
                                my-5"></div>
                            <button type='button'
                                className='w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none'
                                onClick={() => navigate(pagePaths.aiAgent.showNodeLogsTable3(rundId!, nodeRun.id, agentId!))}
                            >
                                View Details
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            {filteredSorted.length > 0 && (
                <Box display="flex" justifyContent="center" mt={4}>
                    <Pagination count={totalPages} page={page} onChange={(_, v) => setPage(v)} color="primary" />
                </Box>
            )}
        </Box>
    );
};

export default AiAgentRunNodesCards3;
