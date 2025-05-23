export const Footer = () => {
    return (
        <footer className="w-full py-4 border-t bg-white dark:bg-neutral-900 dark:border-neutral-700 mt-auto text-center text-sm text-gray-600 dark:text-gray-400">
            <div className="max-w-6xl mx-auto">
                © {new Date().getFullYear()} Bellagent. All rights reserved.
            </div>
        </footer>
    );
};
