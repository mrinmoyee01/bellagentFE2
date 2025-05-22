const PageLoader = () => {


    return (
        <div className="fixed inset-0 z-[9999] flex -translate-x-2/4 -translate-y-2/4 left-2/4 top-2/4 items-center justify-center">
            <div className="w-16 h-16">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        </div>
    );
};

export default PageLoader;
