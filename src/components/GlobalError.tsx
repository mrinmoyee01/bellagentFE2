import React from "react";

interface GlobalErrorProps {
	error: unknown;
	reset?: () => void;
	className?: string;
}

export const GlobalError: React.FC<GlobalErrorProps> = ({ error, reset, className }) => {
	const isChunkLoadError = (error: unknown): boolean => {
		if (!error) return false;
		const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
		return (
			msg.includes("loading chunk") ||
			msg.includes("dynamically imported module") ||
			msg.includes("importing a module")
		);
	};

	const isChunkError = isChunkLoadError(error);

	const handleRefresh = () => {
		// Hard reload to clear cache and get fresh assets
		window.location.reload();
	};

	const handleReset = () => {
		if (reset) {
			reset();
		} else {
			handleRefresh();
		}
	};

	return (
		<div
			className={`flex flex-col items-center justify-center min-h-[60vh] p-6 text-center ${className || ""}`}
			role="alert"
			aria-live="assertive"
		>
			<div className="max-w-md w-full bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
				{isChunkError ? (
					<>
						<h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-3">Update Available</h2>
						<p className="text-gray-600 dark:text-gray-300 mb-6">
							We've updated the application to improve your experience. Please refresh the page to get the
							latest version.
						</p>
						<button
							onClick={handleRefresh}
							type="button"
							className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all transform active:scale-[0.98]"
						>
							Refresh Now
						</button>
					</>
				) : (
					<>
						<h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-3">
							Something went wrong
						</h2>
						<p className="text-gray-600 dark:text-gray-300 mb-6 font-mono text-sm bg-gray-50 dark:bg-gray-900 p-3 rounded-lg break-words text-left">
							{error instanceof Error ? error.message : "An unexpected error occurred"}
						</p>
						<div className="grid grid-cols-2 gap-4">
							<button
								onClick={() => (window.location.href = window.location.origin)}
								type="button"
								className="px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition-all"
							>
								Go Home
							</button>
							<button
								onClick={handleReset}
								type="button"
								className="px-4 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all"
							>
								Try Again
							</button>
						</div>
					</>
				)}
			</div>
		</div>
	);
};
