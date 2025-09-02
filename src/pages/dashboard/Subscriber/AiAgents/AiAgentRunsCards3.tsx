import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import SectionLazyLoader from '@/components/SectionLazyLoader';
import { pagePaths } from '@/configs/pagePaths';
import { useGetAgentRunsQuery, } from '@/store/api/aiAgentApi';
import BackButton from '@/components/ui/BackButton';
import {
    Paper,
    Stack,
    Typography,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
} from "@mui/material";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { type Dayjs } from "dayjs";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { toast } from 'react-toastify';
dayjs.extend(utc);
dayjs.extend(timezone);


const AiAgentRunsCards3: React.FC = () => {

    const { agentId } = useParams();
    const navigate = useNavigate();

    // Resolve user's timezone once
    const userTz = useMemo(() => {
        try {
            return dayjs.tz.guess();
        } catch {
            return "UTC";
        }
    }, []);

    // Defaults: start = last month's 1st day, end = today
    const defaultStart = useMemo(() => dayjs().subtract(1, "month").startOf("month"), []);
    const defaultEnd = useMemo(() => dayjs(), []);

    // UI state (Dayjs)
    const [start, setStart] = useState<Dayjs | null>(defaultStart);
    const [end, setEnd] = useState<Dayjs | null>(defaultEnd);
    const [sortBy, setSortBy] = useState<"DESC" | "ASC">("DESC");

    // derive local YYYY-MM-DD strings (or undefined)
    const startLocalDate = useMemo(() => (start ? start.format("YYYY-MM-DD") : undefined), [start]);
    const endLocalDate = useMemo(() => (end ? end.format("YYYY-MM-DD") : undefined), [end]);
    const [appliedPayload, setAppliedPayload] = useState<Record<string, any> | null>(null);


    // simple front-end validation
    const rangeInvalid = useMemo(() => {
        if (!startLocalDate || !endLocalDate) return false;
        return dayjs(startLocalDate).isAfter(dayjs(endLocalDate));
    }, [startLocalDate, endLocalDate]);

    // Build default payload so initial query uses defaults
    const defaultPayload = useMemo(() => ({
        startDate: defaultStart.format("YYYY-MM-DD"),
        endDate: defaultEnd.format("YYYY-MM-DD"),
        tz: userTz,
        sortOrder: "DESC" as const,
    }), [defaultStart, defaultEnd, userTz]);

    const onApply = () => {
        if (rangeInvalid) {
            toast.warning("Start date cannot be after End date");
            return;
        }
        const p: Record<string, any> = {};
        if (startLocalDate) p.startDate = startLocalDate;
        if (endLocalDate) p.endDate = endLocalDate;
        p.tz = userTz;
        p.sortOrder = sortBy;
        setAppliedPayload(p);
    };

    // Use defaults on mount; override after user clicks Apply
    const queryArgs = useMemo(() => ({
        id: agentId!,
        ...(appliedPayload ?? defaultPayload),
    }), [agentId, appliedPayload, defaultPayload]);

    const { data: runs, isLoading } = useGetAgentRunsQuery(queryArgs, { skip: !agentId });

    if (isLoading) return <div className="min-h-[400px] flex items-center justify-center">
        <SectionLazyLoader />
    </div>

    return (
        <>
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
                        <Typography variant="h6" fontWeight={700}>
                            All Runs
                        </Typography>
                        <Typography variant="body2">
                            {runs?.length ?? 0} total
                        </Typography>
                    </Paper>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems="center">
                        <DatePicker label="Start" value={start} onChange={setStart} slotProps={{ textField: { size: "small" } }} />
                        <DatePicker label="End" value={end} onChange={setEnd} slotProps={{ textField: { size: "small" } }} />
                        <FormControl size="small" sx={{ minWidth: 140 }}>
                            <InputLabel id="sort-by-label">Sort</InputLabel>
                            <Select
                                labelId="sort-by-label"
                                label="Sort"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                            >
                                <MenuItem value="DESC">Newest</MenuItem>
                                <MenuItem value="ASC">Oldest</MenuItem>
                            </Select>
                        </FormControl>
                        <button onClick={onApply} disabled={rangeInvalid || !agentId}>
                            Apply
                        </button>
                    </Stack>
                </Stack>
            </LocalizationProvider>

            {/* <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md">
                        <h1 className="text-xl font-bold tracking-tight">All Runs </h1>
                        <p className="text-sm opacity-90">{nodes?.length ?? 0} total</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                    <div className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-3 py-2 shadow-sm">
                        <label className="text-xs">Start</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="ml-2 bg-transparent outline-none text-sm"
                        />
                    </div>

                    <div className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-3 py-2 shadow-sm">
                        <label className="text-xs">End</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="ml-2 bg-transparent outline-none text-sm"
                        />
                    </div>

                    <div className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-3 py-2 shadow-sm">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="bg-transparent outline-none text-sm pr-6"
                        >
                            <option value="newest">Newest</option>
                            <option value="oldest">Oldest</option>
                        </select>
                        <ChevronDown size={16} />
                    </div>
                </div>
            </div> */}
            <div className="flex flex-wrap -m-2 lg:-m-4">
                {
                    (runs ?? []).map((node, idx) => (
                        <div key={idx} className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4">
                            <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-3 lg:p-5.5">
                                <div className="flex gap-2 md:flex-col lg:flex-row items-start">
                                    <div className="d-inline-block relative min-w-10.5 w-10.5 h-10.5">
                                        <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                            <img src={node.agent.profilePic ?? "/images/dummy/user-2.png"} alt="" className="w-full h-full object-cover object-top object-center" />
                                        </div>
                                    </div>
                                    <div className="flex w-full flex-nowrap items-start relative">
                                        <div className="inline-flex flex-col pl-2 pr-2 gap-1">
                                            <span className="text-gray-900 dark:text-white text-md xl:text-lg font-semibold">{node.agent.name}</span>
                                            <span className="text-gray-600 dark:text-gray-300 text-[13px] md:text-sm">{`Run Id: ${node.id}`}</span>
                                            <span className="text-success-700 text-[13px] md:text-sm font-semibold">{node.agent.name}</span>
                                        </div>
                                        <div className='ml-auto'>
                                            <span
                                                className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </span>
                                            <div className="min-w-21 bg-white rounded rounded-[10px] shadow-lg absolute top-0 right-0 hidden">
                                                <div className="">
                                                    <button className="flex w-full items-center text-xs text-gray-600 px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px] outline-none">
                                                        <img src="/images/icons/edit-icon.svg" alt="" className="w-3.5 mr-1.5" />
                                                        <span>Edit</span>
                                                    </button>
                                                    <button type="button" className="flex w-full items-center text-xs text-gray-600 px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px] outline-none">
                                                        <img src="/images/icons/preview-icon.svg" alt="" className="w-3.5 mr-1.5" />
                                                        <span>Preview</span>
                                                    </button>
                                                    <button
                                                        className="flex w-full items-center text-xs text-[#FF1A1A] px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px] outline-none">
                                                        <img src="/images/icons/delete-icon.svg" alt="" className="w-3.5 mr-1.5" />
                                                        <span>Delete</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-start gap-2 mt-4">
                                    <span className="text-gray-600 dark:text-white text-[13px] text-center bg-gray-100 dark:bg-gray-600 rounded rounded-full px-2 py-2 flex-1"> {new Date(node.createdAt).toLocaleString()}</span>
                                    <span className={`text-[13px] text-center rounded rounded-full px-2 py-2 flex-1 ${node.agent.isPublished ? 'bg-success-100 dark:bg-[var(--success-200)] text-success-700 dark:text-[var(--success-900)]' : 'bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-white'}`}>{node.agent.isPublished ? 'Active' : 'Inactive'}</span>
                                </div>
                                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => navigate(pagePaths.aiAgent.showRunNodesCard3(node.id, agentId!))} className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">View </button>
                                </div>

                            </div>
                        </div>
                    ))
                }
            </div>
        </>
    );
};


export default AiAgentRunsCards3
