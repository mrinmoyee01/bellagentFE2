interface PageLoaderProps {
	title?: string;
	description?: string;
}

const PageLoader = ({ title, description }: PageLoaderProps) => {
	return (
		<div className="w-full h-full min-h-screen flex flex-col items-center justify-center bg-background text-foreground space-y-4">
			{/* Spinner */}
			<div className="relative w-16 h-16">
				<div className="absolute inset-0 rounded-full border-[5px] border-t-transparent border-purple-500 animate-spin"></div>
				<div className="absolute inset-1 rounded-full bg-background"></div>
			</div>

			{/* Title with subtle glow */}
			<h1 className="text-2xl font-bold bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 text-transparent bg-clip-text animate-pulse drop-shadow-md">
				{title || "Bellagent AI"}
			</h1>

			<p className="text-sm font-medium bg-gradient-to-r from-purple-400 to-indigo-500 bg-clip-text text-transparent text-center px-4 animate-pulse">
				{description || "Launching your intelligent no-code agent builder..."}
			</p>
		</div>
	);
};

export default PageLoader;
