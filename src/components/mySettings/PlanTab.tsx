const PlanTab = () => {
	return (
		<div className="space-y-8">
			{/* Page Title */}
			<div>
				<h3 className="text-lg font-semibold text-gray-900 dark:text-white">Your Plan</h3>
				<p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
					View your current subscription and manage plan upgrades or add-ons.
				</p>
			</div>

			{/* Current Plan Card */}
			<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
				<h4 className="text-base font-semibold text-gray-900 dark:text-white">Current Plan</h4>

				<p className="mt-2 text-gray-700 dark:text-gray-300 capitalize">{"Starter Plan"}</p>

				<div className="mt-4 flex flex-wrap gap-3">
					<button className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-500">
						Upgrade Plan
					</button>
					<button className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">
						Downgrade Plan
					</button>
				</div>
			</div>

			{/* Add-ons Section */}
			<div className="wh-box p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
				<h4 className="text-base font-semibold text-gray-900 dark:text-white">Add-ons</h4>
				<p className="text-gray-600 dark:text-gray-400 mt-1">
					Purchase additional agents or credits as needed.
				</p>

				<div className="mt-4 flex flex-wrap gap-3">
					<button className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-500">
						Buy Agents
					</button>
					<button className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-500">
						Buy Credits
					</button>
				</div>
			</div>
		</div>
	);
};

export default PlanTab;
