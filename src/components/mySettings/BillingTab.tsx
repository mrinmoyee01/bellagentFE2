const BillingTab = () => {
	return (
		<div className="space-y-8">
			{/* Page Title */}
			<div>
				<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Renewal Plan</h3>
				<p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
					View your billing cycle, renewal status, and invoice details.
				</p>
			</div>

			{/* Renewal Information */}
			<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
				<h4 className="text-base font-semibold text-gray-900 dark:text-white">Renewal Details</h4>

				<div className="mt-4 space-y-2 text-gray-700 dark:text-gray-300">
					<p>
						<span className="font-medium">Renewal Date:</span> {"N/A"}
					</p>

					<p>
						<span className="font-medium">Next Invoice:</span> {"N/A"}
					</p>
				</div>
			</div>

			{/* Invoice History */}
			<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
				<h4 className="text-base font-semibold text-gray-900 dark:text-white">Invoice History</h4>

				<p className="text-gray-600 dark:text-gray-400 mt-1">You have no invoices yet.</p>
			</div>
		</div>
	);
};

export default BillingTab;
