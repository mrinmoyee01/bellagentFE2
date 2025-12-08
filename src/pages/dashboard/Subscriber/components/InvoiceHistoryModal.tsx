import { Dialog, DialogTitle, DialogContent, IconButton, CircularProgress } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const InvoiceHistoryModal = (props: any) => {
	const {
		invoiceHistoryModalOpen,
		handleCloseInvoiceHistoryModal,
		isLoadingTransactions,
		transactionsError,
		billingTransactions,
		formatDate,
	} = props;
	return (
		<Dialog
			open={invoiceHistoryModalOpen}
			onClose={handleCloseInvoiceHistoryModal}
			maxWidth="lg"
			fullWidth
			PaperProps={{
				className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl",
			}}
		>
			<DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
				<div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
					<h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Invoice History</h2>
					<IconButton
						onClick={handleCloseInvoiceHistoryModal}
						className="!absolute !top-4 !right-4 !bg-blue-600 hover:!bg-blue-700 !text-white !w-8 !h-8"
					>
						<CloseIcon fontSize="small" />
					</IconButton>
				</div>
			</DialogTitle>
			<DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
				{isLoadingTransactions ? (
					<div className="flex justify-center items-center py-8">
						<CircularProgress />
					</div>
				) : transactionsError ? (
					<div className="text-center py-8">
						<p className="text-red-600 dark:text-red-400">Failed to load invoice history</p>
					</div>
				) : billingTransactions && billingTransactions.length > 0 ? (
					<div className="overflow-x-auto">
						<table className="w-full border-collapse">
							<thead>
								<tr className="border-b border-gray-200 dark:border-gray-600">
									<th className="text-left p-3 text-gray-900 dark:text-white font-semibold">
										Invoice ID
									</th>
									<th className="text-left p-3 text-gray-900 dark:text-white font-semibold">
										Status
									</th>
									<th className="text-left p-3 text-gray-900 dark:text-white font-semibold">
										Amount
									</th>
									<th className="text-left p-3 text-gray-900 dark:text-white font-semibold">
										Period
									</th>
									<th className="text-left p-3 text-gray-900 dark:text-white font-semibold">Date</th>
									<th className="text-left p-3 text-gray-900 dark:text-white font-semibold">
										Action
									</th>
								</tr>
							</thead>
							<tbody>
								{billingTransactions.map((transaction: any) => (
									<tr
										key={transaction.id}
										className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-neutral-700"
									>
										<td className="p-3 text-gray-800 dark:text-gray-200 font-mono text-sm">
											{transaction.id}
										</td>
										<td className="p-3">
											<span
												className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
													transaction.status === "paid"
														? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
														: transaction.status === "pending"
															? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
															: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
												}`}
											>
												{transaction.status.toUpperCase()}
											</span>
										</td>
										<td className="p-3 text-gray-800 dark:text-gray-200 font-semibold">
											${(transaction.total / 100).toFixed(2)} {transaction.currency.toUpperCase()}
										</td>
										<td className="p-3 text-gray-600 dark:text-gray-300 text-sm">
											{formatDate(transaction.periodStart)} - {formatDate(transaction.periodEnd)}
										</td>
										<td className="p-3 text-gray-600 dark:text-gray-300 text-sm">
											{formatDate(transaction.created)}
										</td>
										<td className="p-3">
											<a
												href={transaction.hostedInvoiceUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="inline-flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
											>
												View Invoice
												<svg
													className="ml-1 w-4 h-4"
													fill="none"
													stroke="currentColor"
													viewBox="0 0 24 24"
												>
													<path
														strokeLinecap="round"
														strokeLinejoin="round"
														strokeWidth={2}
														d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
													/>
												</svg>
											</a>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				) : (
					<div className="text-center py-8">
						<p className="text-gray-500 dark:text-gray-400">No invoices found</p>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default InvoiceHistoryModal;
