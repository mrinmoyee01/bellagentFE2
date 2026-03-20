import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
	MenuItem,
	Select,
	FormControl,
	// InputLabel,
	Pagination,
	TableContainer,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	Chip,
	PaginationItem,
	CircularProgress,
	TableSortLabel,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { type Dayjs } from "dayjs";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
// import { toast } from "react-toastify";
import { Search as SearchIcon } from "lucide-react";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
// import { ListFilter } from "lucide-react";

import BackButton from "@/components/ui/BackButton";
import { useGetAgentRunsQuery } from "@/store/api/aiAgentApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
dayjs.extend(utc);
dayjs.extend(timezone);

const AiAgentRunsCards3: React.FC = () => {
	const { agentId } = useParams();

	// Resolve user's timezone once
	const userTz = useMemo(() => {
		try {
			return dayjs.tz.guess();
		} catch {
			return "UTC";
		}
	}, []);

	// Defaults: start = last month's 1st day, end = today
	// const defaultStart = useMemo(() => dayjs().subtract(1, "month").startOf("month"), []);
	// const defaultEnd = useMemo(() => dayjs(), []);

	// UI state (Dayjs)
	const [start, setStart] = useState<Dayjs | null>(null);
	const [end, setEnd] = useState<Dayjs | null>(null);
	const [sortBy, setSortBy] = useState<"" | "DESC" | "ASC">("");

	// Sirt by frontend

	const [headerSortBy, setHeaderSortBy] = useState<string | null>(null);
	const [headerSortOrder, setHeaderSortOrder] = useState<"ASC" | "DESC">("ASC");

	// derive local YYYY-MM-DD strings (or undefined)
	const startLocalDate = useMemo(() => (start ? start.format("YYYY-MM-DD") : undefined), [start]);
	const endLocalDate = useMemo(() => (end ? end.format("YYYY-MM-DD") : undefined), [end]);
	// const [appliedPayload, setAppliedPayload] = useState<Record<string, any> | null>(null);

	// simple front-end validation
	const rangeInvalid = useMemo(() => {
		if (!startLocalDate || !endLocalDate) return false;
		return dayjs(startLocalDate).isAfter(dayjs(endLocalDate));
	}, [startLocalDate, endLocalDate]);

	useEffect(() => {
		setPage(1);
	}, [start, end, sortBy]);

	// Build default payload so initial query uses defaults
	// const defaultPayload = useMemo(
	// 	() => ({
	// 		startDate: defaultStart.format("YYYY-MM-DD"),
	// 		endDate: defaultEnd.format("YYYY-MM-DD"),
	// 		tz: userTz,
	// 		sortOrder: "DESC" as const,
	// 	}),
	// 	[defaultStart, defaultEnd, userTz]
	// );

	// const onApply = () => {
	// 	if (rangeInvalid) {
	// 		toast.warning("Start date cannot be after End date");
	// 		return;
	// 	}
	// 	const p: Record<string, any> = {};
	// 	if (startLocalDate) p.startDate = startLocalDate;
	// 	if (endLocalDate) p.endDate = endLocalDate;
	// 	p.tz = userTz;
	// 	p.sortOrder = sortBy;
	// 	// setAppliedPayload(p);
	// };

	const handleHeaderSort = (field: string) => {
		if (headerSortBy === field) {
			setHeaderSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
		} else {
			setHeaderSortBy(field);
			setHeaderSortOrder("ASC");
		}
	};

	// console.log(sortBy)

	// Use defaults on mount; override after user clicks Apply
	// const queryArgs = useMemo(
	// 	() => ({
	// 		id: agentId!,
	// 		...(appliedPayload ?? defaultPayload),
	// 	}),
	// 	[agentId, appliedPayload, defaultPayload]
	// );

	// server-side pagination
	const [page, setPage] = useState(1);
	const limit = 10;

	const queryArgs = useMemo(() => {
		if (!agentId) return null;

		return {
			id: agentId,
			startDate: start ? start.format("YYYY-MM-DD") : undefined,
			endDate: end ? end.format("YYYY-MM-DD") : undefined,
			tz: userTz,
			sortOrder: sortBy || undefined, // ✅ important
			page,
			limit,
		};
	}, [agentId, start, end, sortBy, page, userTz]);

	const {
		data: runsData,
		isLoading,
		isFetching,
	} = useGetAgentRunsQuery(queryArgs!, {
		skip: !queryArgs || rangeInvalid,
	});
	const totalPages = useMemo(() => runsData?.pagination?.totalPages ?? 1, [runsData]);

	// const runs = runsData?.data.runs ?? [];
	// const agent = runsData?.data.agent ?? null;

	const runs = useMemo(() => {
		const base = runsData?.data.runs ?? [];

		if (!headerSortBy) return base;

		const sorted = [...base];

		sorted.sort((a: any, b: any) => {
			let aValue: any;
			let bValue: any;

			switch (headerSortBy) {
				case "started_at":
					aValue = dayjs(a.started_at).format("YYYY-MM-DD");
					bValue = dayjs(b.started_at).format("YYYY-MM-DD");
					break;
				case "start_time":
					aValue = new Date(a.started_at).getTime();
					bValue = new Date(b.started_at).getTime();
					break;

				case "finished_at":
					aValue = a.finished_at ? dayjs(a.finished_at).format("YYYY-MM-DD") : "";
					bValue = b.finished_at ? dayjs(b.finished_at).format("YYYY-MM-DD") : "";
					break;
				case "end_time":
					aValue = a.finished_at ? new Date(a.finished_at).getTime() : 0;
					bValue = b.finished_at ? new Date(b.finished_at).getTime() : 0;
					break;

				case "progress":
					aValue = Number(a.progress ?? 0);
					bValue = Number(b.progress ?? 0);
					break;

				case "status":
					aValue = a.status ?? "";
					bValue = b.status ?? "";
					break;

				default:
					return 0;
			}

			if (aValue < bValue) return headerSortOrder === "ASC" ? -1 : 1;
			if (aValue > bValue) return headerSortOrder === "ASC" ? 1 : -1;
			return 0;
		});

		return sorted;
	}, [runsData, headerSortBy, headerSortOrder]);

	// const applyAndResetPage = () => {
	// 	setPage(1);
	// 	onApply();
	// };

	const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
		setPage(value);
	};

	if (isLoading)
		return (
			<div className="min-h-[400px] flex items-center justify-center">
				<SectionLazyLoader />
			</div>
		);

	return (
		<>
			<LocalizationProvider dateAdapter={AdapterDayjs}>
				<div className="flex flex-wrap items-start gap-4 ">
					<div className="relative pl-9.5">
						<div className="inline-flex flex-col">
							<h2 className="text-gray-900 dark:text-white text-lg font-semibold"></h2>
							{/* <span className="text-sm text-gray-600 dark:text-gray-400 mt-1">
								{runsData?.pagination?.total ?? runs?.length ?? 0} total
							</span> */}
						</div>
					</div>
				</div>
				<div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
					<div className="agent-create-header-v2 !m-0">
						<h2 className="relative pl-8">
							<BackButton className="!top-0" /> Activity
						</h2>
					</div>
					{/* <div className="ml-auto">
						<button type="button" className="site-btn md2 border-btn gray v2 group">
							<ListFilter size={20} className="text-[#A4A7AE] group-hover:text-white" />
						</button>
					</div> */}
				</div>

				<div className="flex flex-wrapflex flex-wrap -mx-2 py-3">
					<div className="w-1/2 lg:w-full lg:flex-1 p-2">
						<DatePicker
							label="Start Date"
							value={start}
							onChange={setStart}
							maxDate={end || undefined} // cannot select after end date
							slotProps={{ textField: { size: "small" } }}
							className="w-full"
						/>
					</div>
					<div className="w-1/2 lg:w-full lg:flex-1 p-2">
						<DatePicker
							label="End Date"
							value={end}
							onChange={setEnd}
							minDate={start || undefined} // cannot select before start date
							slotProps={{ textField: { size: "small" } }}
							className="w-full"
						/>
					</div>
					<div className="w-1/2 lg:w-full lg:flex-1 p-2">
						<FormControl size="small" className="w-full">
							{/* <InputLabel id="sort-by-label">Sort By</InputLabel> */}
							<Select
								labelId="sort-by-label"
								label=""
								value={sortBy}
								displayEmpty
								onChange={(e) => setSortBy(e.target.value as any)}
							>
								<MenuItem value="">Sort By</MenuItem>
								<MenuItem value="DESC">Newest</MenuItem>
								<MenuItem value="ASC">Oldest</MenuItem>
							</Select>
						</FormControl>
					</div>
					{/* <div className="p-2">
						<button
							onClick={applyAndResetPage}
							disabled={rangeInvalid || !agentId}
							className="py-2 px-3 min-h-11 min-w-25 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
						>
							Apply
						</button>
					</div> */}
				</div>
			</LocalizationProvider>
			{/* Empty state */}
			{!isLoading && (runs?.length ?? 0) === 0 && (
				<div className="w-full py-12 flex flex-col items-center justify-center text-center">
					<div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
						<SearchIcon className="w-7 h-7 text-gray-500 dark:text-gray-400" />
					</div>
					<p className="text-gray-700 dark:text-gray-300 font-medium">No runs found</p>
					<p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try a different date range.</p>
				</div>
			)}

			{runs.length > 0 && (
				<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
					<TableContainer>
						<Table className="default v3 round-head">
							<TableHead>
								<TableRow>
									<TableCell
										sortDirection={
											headerSortBy === "started_at"
												? (headerSortOrder.toLowerCase() as "asc" | "desc")
												: false
										}
									>
										<TableSortLabel
											active={headerSortBy === "started_at"}
											direction={
												headerSortBy === "started_at"
													? (headerSortOrder.toLowerCase() as "asc" | "desc")
													: "asc"
											}
											onClick={() => handleHeaderSort("started_at")}
											IconComponent={UnfoldMoreIcon}
											sx={{
												"& .MuiTableSortLabel-icon": {
													opacity: 1,
												},
											}}
										>
											Start Date
										</TableSortLabel>
									</TableCell>
									{/* Start Time */}
									<TableCell
										sortDirection={
											headerSortBy === "start_time"
												? (headerSortOrder.toLowerCase() as "asc" | "desc")
												: false
										}
									>
										<TableSortLabel
											active={headerSortBy === "start_time"}
											direction={
												headerSortBy === "start_time"
													? (headerSortOrder.toLowerCase() as "asc" | "desc")
													: "asc"
											}
											onClick={() => handleHeaderSort("start_time")}
											IconComponent={UnfoldMoreIcon}
											sx={{ "& .MuiTableSortLabel-icon": { opacity: 1 } }}
										>
											Start Time
										</TableSortLabel>
									</TableCell>
									{/* End Date */}
									<TableCell
										sortDirection={
											headerSortBy === "finished_at"
												? (headerSortOrder.toLowerCase() as "asc" | "desc")
												: false
										}
									>
										<TableSortLabel
											active={headerSortBy === "finished_at"}
											direction={
												headerSortBy === "finished_at"
													? (headerSortOrder.toLowerCase() as "asc" | "desc")
													: "asc"
											}
											onClick={() => handleHeaderSort("finished_at")}
											IconComponent={UnfoldMoreIcon}
											sx={{ "& .MuiTableSortLabel-icon": { opacity: 1 } }}
										>
											End Date
										</TableSortLabel>
									</TableCell>

									{/* End Time */}
									<TableCell
										sortDirection={
											headerSortBy === "end_time"
												? (headerSortOrder.toLowerCase() as "asc" | "desc")
												: false
										}
									>
										<TableSortLabel
											active={headerSortBy === "end_time"}
											direction={
												headerSortBy === "end_time"
													? (headerSortOrder.toLowerCase() as "asc" | "desc")
													: "asc"
											}
											onClick={() => handleHeaderSort("end_time")}
											IconComponent={UnfoldMoreIcon}
											sx={{ "& .MuiTableSortLabel-icon": { opacity: 1 } }}
										>
											End Time
										</TableSortLabel>
									</TableCell>

									{/* Progress */}
									<TableCell
										sortDirection={
											headerSortBy === "progress"
												? (headerSortOrder.toLowerCase() as "asc" | "desc")
												: false
										}
									>
										<TableSortLabel
											active={headerSortBy === "progress"}
											direction={
												headerSortBy === "progress"
													? (headerSortOrder.toLowerCase() as "asc" | "desc")
													: "asc"
											}
											onClick={() => handleHeaderSort("progress")}
											IconComponent={UnfoldMoreIcon}
											sx={{ "& .MuiTableSortLabel-icon": { opacity: 1 } }}
										>
											Progress
										</TableSortLabel>
									</TableCell>

									{/* Current Status */}
									<TableCell
										sortDirection={
											headerSortBy === "status"
												? (headerSortOrder.toLowerCase() as "asc" | "desc")
												: false
										}
									>
										<TableSortLabel
											active={headerSortBy === "status"}
											direction={
												headerSortBy === "status"
													? (headerSortOrder.toLowerCase() as "asc" | "desc")
													: "asc"
											}
											onClick={() => handleHeaderSort("status")}
											IconComponent={UnfoldMoreIcon}
											sx={{ "& .MuiTableSortLabel-icon": { opacity: 1 } }}
										>
											Current Status
										</TableSortLabel>
									</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{(runs ?? []).map((run) => {
									const start = dayjs(run.started_at).tz(userTz);
									const end = run.finished_at ? dayjs(run.finished_at).tz(userTz) : null;

									return (
										<TableRow key={run.id}>
											<TableCell>{start.format("MM/DD/YYYY")}</TableCell>

											<TableCell>{start.format("hh:mm:ss A")}</TableCell>

											<TableCell>{end ? end.format("MM/DD/YYYY") : "--"}</TableCell>

											<TableCell>{end ? end.format("hh:mm:ss A") : "--"}</TableCell>

											<TableCell>
												{run.percentage != null ? `${run.percentage}%` : "0%"}
											</TableCell>

											<TableCell>
												<Chip
													label={run.status}
													size="small"
													className={`${
														run.status === "success"
															? "light-green"
															: run.status === "failed"
																? "light-red"
																: "light-yellow"
													} px-2 py-1 rounded-full text-xs font-semibold`}
												/>
											</TableCell>
										</TableRow>
									);
								})}
							</TableBody>
						</Table>
					</TableContainer>

					{isFetching && (
						<div className="absolute inset-0 bg-white/60 dark:bg-black/40 flex items-center justify-center z-10">
							<CircularProgress size={32} />
						</div>
					)}
					{/* Pagination here */}
					<Pagination
						count={totalPages}
						page={page}
						onChange={handlePageChange}
						variant="outlined"
						shape="rounded"
						className="pagination-v2"
						renderItem={(item) => (
							<PaginationItem slots={{ previous: ArrowBackIcon, next: ArrowForwardIcon }} {...item} />
						)}
					/>
				</div>
			)}

			{/* <div className="flex flex-wrap -m-2 lg:-m-4">
				{(runs ?? []).map((node) => (
					<div key={node.id} className="flex flex-col w-full sm:w-1/2 xl:w-1/3 p-2 lg:p-4">
						<div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded-[10px] p-3 lg:p-5.5">
							<div className="flex gap-2 md:flex-col lg:flex-row items-start">
								<div className="d-inline-block relative min-w-10.5 w-10.5 h-10.5">
									<AgentAvatar
										name={agent?.name}
										profilePic={agent?.profile_pic}
										colorCode={agent?.color_code}
										size={40}
										className="min-w-10"
										aria-label={agent?.name ? `${agent.name} avatar` : "Agent avatar"}
									/>
								</div>
								<div className="flex w-full flex-nowrap items-start relative">
									<div className="inline-flex flex-col pl-2 pr-2 gap-1">
										<span className="text-gray-900 dark:text-white text-md xl:text-lg font-semibold break-all">
											{agent?.name}
										</span>
									</div>
									<hr
										className="border-t border-gray-300"
										role="separator"
										aria-orientation="horizontal"
									/>
									<div className="ml-auto">
										<div className="min-w-21 bg-white rounded-[10px] shadow-lg absolute top-0 right-0 hidden">
											<div className="">
												<button className="flex w-full items-center text-xs text-gray-600 px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px] outline-none">
													<img
														src="/images/icons/edit-icon.svg"
														alt=""
														className="w-3.5 mr-1.5"
													/>
													<span>Edit</span>
												</button>
												<button
													type="button"
													className="flex w-full items-center text-xs text-gray-600 px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px] outline-none"
												>
													<img
														src="/images/icons/preview-icon.svg"
														alt=""
														className="w-3.5 mr-1.5"
													/>
													<span>Preview</span>
												</button>
												<button className="flex w-full items-center text-xs text-[#ff6060] px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px] outline-none">
													<img
														src="/images/icons/delete-icon-light.svg"
														alt=""
														className="w-3.5 mr-1.5"
													/>
													<span>Delete</span>
												</button>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div className="flex flex-wrap items-start gap-2 mt-4">
								<span className="text-gray-600 dark:text-white text-[13px] text-center bg-gray-100 dark:bg-gray-600 rounded rounded-full px-2 py-2 flex-1">
									{" "}
									{new Date(node.created_at).toLocaleString()}
								</span>
								<span
									className={`text-[13px] text-center rounded-full px-2 py-2 flex-1 ${agent?.isPublished ? "bg-success-100 dark:bg-[var(--success-200)] text-success-700 dark:text-[var(--success-900)]" : "bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-white"}`}
								>
									{agent?.isPublished ? "Active" : "Inactive"}
								</span>
							</div>
							<div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
							<div className="flex items-center gap-2">
								<button
									onClick={() => navigate(pagePaths.aiAgent.showRunNodesCard3(node.id, agentId!))}
									className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none"
								>
									View{" "}
								</button>
							</div>
						</div>
					</div>
				))}
			</div> */}
			{/* {(runs?.length ?? 0) > 0 && (
				<Box display="flex" justifyContent="center" mt={4}>
					<Pagination count={totalPages} page={page} onChange={(_, v) => setPage(v)} color="primary" />
				</Box>
			)} */}
		</>
	);
};

export default AiAgentRunsCards3;
