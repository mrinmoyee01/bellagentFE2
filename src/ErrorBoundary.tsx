import React from "react";

interface ErrorFallbackProps {
	error: Error | null;
}

function ErrorFallback({ error }: ErrorFallbackProps) {
	const handleGoHome = () => {
		window.location.href = window.location.origin;
	};

	const handleRefresh = () => {
		window.location.reload();
	};

	return (
		<div className="p-8 text-center" role="alert" aria-live="assertive">
			<h1 className="text-2xl font-bold text-red-600">Something went wrong.</h1>
			<p className="mt-2 text-gray-700">{error?.message}</p>
			<div className="mt-4 space-x-4">
				<button
					type="button"
					onClick={handleRefresh}
					className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
				>
					Refresh Page
				</button>
				<button
					type="button"
					onClick={handleGoHome}
					className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition"
				>
					Go Home
				</button>
			</div>
		</div>
	);
}

export class ErrorBoundary extends React.Component<
	React.PropsWithChildren<{}>,
	{ hasError: boolean; error: Error | null }
> {
	state = { hasError: false, error: null };

	static getDerivedStateFromError(error: Error) {
		return { hasError: true, error };
	}

	componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
		console.error("Global ErrorBoundary caught:", error, errorInfo);
	}

	render() {
		if (this.state.hasError) {
			return <ErrorFallback error={this.state.error} />;
		}
		return this.props.children;
	}
}
