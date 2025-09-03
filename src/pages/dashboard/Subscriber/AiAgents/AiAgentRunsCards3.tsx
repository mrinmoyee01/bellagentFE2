import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Paper,
    Stack,
    Typography,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Pagination,
    Box,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { type Dayjs } from "dayjs";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { toast } from 'react-toastify';
import { Search as SearchIcon } from "lucide-react";

import BackButton from '@/components/ui/BackButton';
import { useGetAgentRunsQuery, } from '@/store/api/aiAgentApi';
import { pagePaths } from '@/configs/pagePaths';
import SectionLazyLoader from '@/components/SectionLazyLoader';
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

    // server-side pagination
    const [page, setPage] = useState(1);
    const limit = 12;
    const { data: runs, isLoading } = useGetAgentRunsQuery({ ...queryArgs, page, limit }, { skip: !agentId });
    const totalPages = useMemo(() => runs?.pagination?.totalPages ?? 1, [runs]);

    const applyAndResetPage = () => {
        setPage(1);
        onApply();
    };

    if (isLoading) return <div className="min-h-[400px] flex items-center justify-center">
        <SectionLazyLoader />
    </div>

    return (
        <>
            
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="flex flex-wrap items-start gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
                    <div className="relative pl-9.5">
                        <BackButton/>
                        <div className="inline-flex flex-col">
                            <h2 className="text-gray-900 dark:text-white text-lg font-semibold">
                                All Runs
                            </h2>
                            <span className="text-sm text-gray-600 dark:text-gray-400 mt-1">{runs?.pagination?.total ?? runs?.data?.length ?? 0} total</span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrapflex flex-wrap -mx-2 py-4">
                    <div className="w-1/2 lg:w-full lg:flex-1 p-2">
                        <DatePicker label="Start" value={start} onChange={setStart} slotProps={{ textField: { size: "small" } }}  className="w-full"/>
                    </div>
                    <div className="w-1/2 lg:w-full lg:flex-1 p-2">
                        <DatePicker label="End" value={end} onChange={setEnd} slotProps={{ textField: { size: "small" } }}  className="w-full"/>
                    </div>
                    <div className="w-1/2 lg:w-full lg:flex-1 p-2">
                        <FormControl size="small" className="w-full">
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
                    </div>
                    <div className="p-2">
                        <button onClick={applyAndResetPage} disabled={rangeInvalid || !agentId} className="py-2 px-3 min-h-11 min-w-25 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">
                            Apply
                        </button>
                    </div>
                </div>
            </LocalizationProvider>
            {/* Empty state */}
            {!isLoading && (runs?.data?.length ?? 0) === 0 && (
                <div className="w-full py-12 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                        <SearchIcon className="w-7 h-7 text-gray-500 dark:text-gray-400" />
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 font-medium">No runs found</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try a different date range.</p>
                </div>
            )}
            <div className="flex flex-wrap -m-2 lg:-m-4">
                {
                    (runs?.data ?? []).map((node, idx) => (
                        <div key={idx} className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4">
                            <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded-[10px] p-3 lg:p-5.5">
                                <div className="flex gap-2 md:flex-col lg:flex-row items-start">
                                    <div className="d-inline-block relative min-w-10.5 w-10.5 h-10.5">
                                        <div className="d-block w-full h-full rounded-full border-1 border-gray-200 overflow-hidden">
                                            <img src={node.agent.profilePic ?? "/images/dummy/user-2.png"} alt="" className="w-full h-full object-cover object-[top_center]" />
                                        </div>
                                    </div>
                                    <div className="flex w-full flex-nowrap items-start relative">
                                        <div className="inline-flex flex-col pl-2 pr-2 gap-1">
                                            <span className="text-gray-900 dark:text-white text-md xl:text-lg font-semibold break-all">{node.agent.name}</span>
                                            <span className="text-gray-600 dark:text-gray-300 text-[13px] md:text-sm">{`Run Id: ${node.id}`}</span>
                                            <span className="text-success-700 text-[13px] md:text-sm font-semibold">{node.agent.name}</span>
                                        </div>
                                        <div className='ml-auto'>
                                            <span
                                                className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </span>
                                            <div className="min-w-21 bg-white rounded-[10px] shadow-lg absolute top-0 right-0 hidden">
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
                                    <span className={`text-[13px] text-center rounded-full px-2 py-2 flex-1 ${node.agent.isPublished ? 'bg-success-100 dark:bg-[var(--success-200)] text-success-700 dark:text-[var(--success-900)]' : 'bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-white'}`}>{node.agent.isPublished ? 'Active' : 'Inactive'}</span>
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
            {(runs?.data?.length ?? 0) > 0 && (
                <Box display="flex" justifyContent="center" mt={4}>
                    <Pagination count={totalPages} page={page} onChange={(_, v) => setPage(v)} color="primary" />
                </Box>
            )}
        </>
    );
};


export default AiAgentRunsCards3
