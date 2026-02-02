import React from "react";

interface ErrorFallbackProps {
	error: Error | null;
}

import { GlobalError } from "@/components/GlobalError";

function ErrorFallback({ error }: ErrorFallbackProps) {
	return <GlobalError error={error} reset={() => window.location.reload()} />;
}

export class ErrorBoundary extends React.Component<
	React.PropsWithChildren<unknown>,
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
