const SectionLazyLoader = () => {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center text-foreground space-y-4">
            {/* Spinner */}
            <div className="relative w-10 h-10">
                <div className="absolute inset-0 rounded-full border-[4px] border-t-transparent border-purple-500 animate-spin"></div>
                <div className="absolute inset-1 rounded-full bg-background"></div>
            </div>

            {/* Brand Title */}
            <h2 className="text-lg font-semibold bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 text-transparent bg-clip-text drop-shadow-sm text-center">
                Bellagent AI
            </h2>

            {/* Subtitle */}
            <p className="text-sm font-medium bg-gradient-to-r from-purple-400 to-indigo-500 bg-clip-text text-transparent animate-pulse text-center px-4">
                Loading your no-code agent builder... Preparing workspace for you.
            </p>
        </div>
    );
};

export default SectionLazyLoader;
