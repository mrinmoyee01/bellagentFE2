import React from "react";
import { Slide, IconButton } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

import { ReactButton } from "@/components/ui/ReactButton";
import { useCookieConsent } from "@/contexts/CookieConsentContext";

export const CookieBanner: React.FC = () => {
	const { showBanner, acceptAll, rejectAll, openPreferences, hideBanner } = useCookieConsent();

	const handleClose = () => {
		// Just hide banner temporarily without setting consent
		hideBanner();
	};

	if (!showBanner) return null;

	return (
		<Slide direction="up" in={showBanner} mountOnEnter unmountOnExit>
			<div className="fixed bottom-4 left-4 right-4 z-[9999]">
				<div className="max-w-7xl mx-auto">
					<div className="bg-white/40 dark:bg-gray-900/40 backdrop-blur-md rounded-xl border border-gray-200/50 dark:border-gray-700/50 shadow-lg p-4 md:p-6 relative">
						{/* Header with title and close button */}
						<div className="flex items-start justify-between mb-3">
							<h3 className="font-semibold text-gray-800 dark:text-white text-lg">We use cookies</h3>
							{/* Close Button */}
							<IconButton
								onClick={handleClose}
								size="small"
								className="!text-gray-500 dark:!text-gray-400 hover:!bg-gray-100 dark:!hover:bg-gray-800 -mt-1 -mr-1 cursor-pointer"
							>
								<CloseIcon fontSize="small" />
							</IconButton>
						</div>

						{/* Content and buttons */}
						<div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
							<div className="flex-1">
								<p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
									We use cookies and similar technologies to enhance your browsing experience, analyze
									site traffic, and provide personalized content. By clicking "Accept All", you
									consent to our use of cookies. You can manage your preferences or learn more about
									our cookie policy by clicking "Manage Preferences".
								</p>
							</div>
							<div className="flex flex-wrap gap-3 lg:ml-6 md:flex-shrink-0 justify-end">
								<button
									onClick={openPreferences}
									className="inline-flex items-center justify-center px-4 py-1 min-h-9 text-gray-700 bg-gray-200/80 dark:bg-white/10 hover:bg-[var(--brand-500)] dark:text-white hover:text-white rounded-[8px] text-[13px] font-medium transition cursor-pointer outline-none whitespace-nowrap flex-1 sm:flex-0"
								>
									Manage Preferences
								</button>
								<div className="w-full sm:w-auto inline-flex flex-wrap gap-3 md:flex-shrink-0 justify-end">
									<button
										onClick={rejectAll}
										className="inline-flex items-center justify-center px-4 py-1 min-h-9 bg-error-600 hover:bg-[var(--error-500)] text-white rounded-[8px] text-[13px] font-medium transition cursor-pointer outline-none whitespace-nowrap flex-1"
									>
										Reject All
									</button>
									<button
										onClick={acceptAll}
										className="inline-flex items-center justify-center px-4 py-1 min-h-9 bg-brand-600 hover:bg-[var(--brand-500)] text-white rounded-[8px] text-[13px] font-medium transition cursor-pointer outline-none whitespace-nowrap flex-1"
									>
										Accept All
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</Slide>
	);
};
