import { useMemo, useState } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	IconButton,
	CircularProgress,
	Select,
	MenuItem,
	Table,
	TableContainer,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import { useGetMonthlyCreditSummaryQuery } from "@/store/api/subscriptionApi";

interface CreditLogsModalProps {
	open: boolean;
	onClose: () => void;
}

const CreditLogsModal = ({ open, onClose }: CreditLogsModalProps) => {
	const getCurrentMonth = () => {
		const now = new Date();
		const year = now.getFullYear();
		const month = String(now.getMonth() + 1).padStart(2, "0");
		return `${year}-${month}`;
	};

	const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

	const {
		data: creditLogs,
		isLoading,
		error,
	} = useGetMonthlyCreditSummaryQuery({ limit: 10, month: selectedMonth }, { skip: !open });

	console.log(creditLogs, "==creditLogs");

	const monthOptions = useMemo(() => {
		const now = new Date();
		const year = now.getFullYear();

		return Array.from({ length: 12 }, (_, i) => {
			const monthNumber = String(i + 1).padStart(2, "0");
			const value = `${year}-${monthNumber}`;

			const label = new Date(year, i).toLocaleString("default", {
				month: "long",
			});

			return { value, label };
		});
	}, []);

	const initialData = [
		{ agent: "QualifyBot", framework: "Inbound Qualification Flow", credits: 500 },
		{ agent: "SupportPilot", framework: "Advance Support Flow", credits: 1000 },
	];

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="md"
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "568px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>
				<div className="flex flex-col font-medium">
					Credit Usage Logs
					<span className="text-sm text-gray-700 dark:text-gray-300 mt-1">Recent credit activity</span>
				</div>
				<IconButton onClick={onClose} className="!absolute !top-4 !right-4 icon-btn">
					<CloseIcon fontSize="small" />
				</IconButton>
			</DialogTitle>

			<DialogContent>
				<div className="w-full mb-4">
					<Select
						value={selectedMonth}
						size="small"
						onChange={(e) => setSelectedMonth(e.target.value)}
						className="field !w-[160px]"
					>
						{monthOptions.map((month) => (
							<MenuItem key={month.value} value={month.value}>
								{month.label}
							</MenuItem>
						))}
					</Select>
				</div>

				{isLoading ? (
					<div className="flex justify-center items-center py-8">
						<CircularProgress />
					</div>
				) : error ? (
					<div className="text-center py-8">
						<p className="text-red-600">Failed to load credit logs</p>
					</div>
				) : (
					<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
						<TableContainer>
							<Table className="default v3 with-height">
								<TableHead>
									<TableRow>
										<TableCell>Agent</TableCell>
										<TableCell className="min-w-50">
											<span className="inline-flex gap-1 items-center">
												Framework{" "}
												<img
													src="/images/icons/chevron-selector.svg"
													alt=""
													className="h-3 w-3 dark:filter dark:brightness-0 dark:invert dark:opacity-70"
												/>
											</span>
										</TableCell>
										<TableCell>
											<span className="inline-flex gap-1 items-center">
												Total Credits Used{" "}
												<img
													src="/images/icons/chevron-selector.svg"
													alt=""
													className="h-3 w-3 dark:filter dark:brightness-0 dark:invert dark:opacity-70"
												/>
											</span>
										</TableCell>
									</TableRow>
								</TableHead>
								<TableBody>
									{initialData.map((row) => (
										<TableRow key={row.agent}>
											<TableCell>{row.agent}</TableCell>
											<TableCell>{row.framework}</TableCell>
											<TableCell>{row.credits}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TableContainer>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default CreditLogsModal;
