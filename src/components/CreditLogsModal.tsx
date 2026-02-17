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
		data: creditLogsData,
		isLoading,
		isFetching,
		error,
	} = useGetMonthlyCreditSummaryQuery({ limit: 10, month: selectedMonth }, { skip: !open });

	const creditLogs = creditLogsData?.data;
	// const pagination = creditLogsData?.meta;

	// console.log(creditLogs, "==creditLogs", pagination);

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

				<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
					<TableContainer>
						<Table className="default v3 with-height">
							<TableHead>
								<TableRow>
									<TableCell>Agent</TableCell>
									<TableCell className="min-w-50">Framework</TableCell>
									<TableCell>Total Credits Used</TableCell>
								</TableRow>
							</TableHead>

							<TableBody>
								{isLoading || isFetching ? (
									<TableRow>
										<TableCell colSpan={3} align="center">
											<div className="py-8 flex justify-center">
												<CircularProgress size={24} />
											</div>
										</TableCell>
									</TableRow>
								) : error ? (
									<TableRow>
										<TableCell colSpan={3} align="center">
											<div className="py-8 text-red-600 text-sm">Failed to load credit logs</div>
										</TableCell>
									</TableRow>
								) : creditLogs && creditLogs.length > 0 ? (
									creditLogs.map((row) => (
										<TableRow key={row.agentId}>
											<TableCell>{row.agentName}</TableCell>
											<TableCell>{row.frameworkType}</TableCell>
											<TableCell>{row.creditsUsed}</TableCell>
										</TableRow>
									))
								) : (
									<TableRow>
										<TableCell colSpan={3} align="center">
											<div className="py-8 text-gray-500 dark:text-gray-400 text-sm">
												No credit logs found for this month.
											</div>
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</TableContainer>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default CreditLogsModal;
