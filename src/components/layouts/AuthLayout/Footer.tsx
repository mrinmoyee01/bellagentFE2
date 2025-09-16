import { useCookieConsent } from "@/contexts/CookieConsentContext";

export const Footer = () => {
	const { openPreferences } = useCookieConsent();

	return (
		<footer className="w-full border-t bg-white dark:bg-gray-900 dark:border-neutral-700 mt-auto">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex flex-col sm:flex-row items-center justify-between py-4 gap-4">
					<span className="text-sm text-gray-600 dark:text-gray-400">
						© {new Date().getFullYear()} Bellagent. All rights reserved.
					</span>
					<div className="flex items-center gap-4">
						<button
							onClick={openPreferences}
							className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline transition-colors"
						>
							Cookie Settings
						</button>
					</div>
				</div>
			</div>
		</footer>
	);
};
