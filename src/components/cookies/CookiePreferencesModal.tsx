import React, { useState } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Switch,
	FormControlLabel,
	Accordion,
	AccordionSummary,
	AccordionDetails,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { X } from "lucide-react";

import { ReactButton } from "@/components/ui/ReactButton";
import { useCookieConsent } from "@/contexts/CookieConsentContext";
import type { CookiePreferences, CookieInfo } from "@/types/cookieConsentTypes";

const cookieDetails: Record<keyof CookiePreferences, CookieInfo[]> = {
	necessary: [
		{
			name: "Authentication Token",
			category: "necessary",
			description: "Stores user authentication status to keep you logged in.",
			duration: "30 days",
			provider: "Bellagent",
		},
		{
			name: "Session Storage",
			category: "necessary",
			description: "Maintains your session state and preferences during your visit.",
			duration: "Session",
			provider: "Bellagent",
		},
		{
			name: "Cookie Consent",
			category: "necessary",
			description: "Remembers your cookie preferences.",
			duration: "1 year",
			provider: "Bellagent",
		},
	],
	analytics: [
		{
			name: "Google Analytics",
			category: "analytics",
			description: "Helps us understand how visitors interact with our website.",
			duration: "2 years",
			provider: "Google",
		},
		{
			name: "Performance Monitoring",
			category: "analytics",
			description: "Monitors application performance and errors.",
			duration: "30 days",
			provider: "Bellagent",
		},
	],
	marketing: [
		{
			name: "Facebook Pixel",
			category: "marketing",
			description: "Enables targeted advertising and conversion tracking.",
			duration: "3 months",
			provider: "Meta",
		},
		{
			name: "Marketing Automation",
			category: "marketing",
			description: "Personalizes marketing content and tracks campaign effectiveness.",
			duration: "1 year",
			provider: "Bellagent",
		},
	],
	preferences: [
		{
			name: "Theme Preference",
			category: "preferences",
			description: "Remembers your dark/light mode preference.",
			duration: "1 year",
			provider: "Bellagent",
		},
		{
			name: "Language Setting",
			category: "preferences",
			description: "Stores your preferred language setting.",
			duration: "1 year",
			provider: "Bellagent",
		},
	],
};

const categoryDescriptions = {
	necessary: "These cookies are essential for the website to function properly and cannot be disabled.",
	analytics: "These cookies help us understand how visitors use our website by collecting anonymous information.",
	marketing: "These cookies are used to deliver personalized advertisements and track marketing campaigns.",
	preferences: "These cookies remember your settings and preferences to enhance your experience.",
};

export const CookiePreferencesModal: React.FC = () => {
	const { showPreferencesModal, closePreferences, consentState, updatePreferences } = useCookieConsent();

	const [localPreferences, setLocalPreferences] = useState<CookiePreferences>(consentState.preferences);

	const handlePreferenceChange = (category: keyof CookiePreferences, value: boolean) => {
		if (category === "necessary") return; // Cannot disable necessary cookies

		setLocalPreferences((prev) => ({
			...prev,
			[category]: value,
		}));
	};

	const handleSavePreferences = () => {
		updatePreferences(localPreferences);
	};

	const handleAcceptAll = () => {
		const allAccepted: CookiePreferences = {
			necessary: true,
			analytics: true,
			marketing: true,
			preferences: true,
		};
		setLocalPreferences(allAccepted);
		updatePreferences(allAccepted);
	};

	const handleRejectAll = () => {
		const allRejected: CookiePreferences = {
			necessary: true,
			analytics: false,
			marketing: false,
			preferences: false,
		};
		setLocalPreferences(allRejected);
		updatePreferences(allRejected);
	};

	const renderCookieCategory = (category: keyof CookiePreferences, title: string, enabled: boolean) => (
		<Accordion
			key={category}
			className="!bg-white dark:!bg-gray-800 border !border-gray-200 dark:!border-gray-700 !rounded-[10px] !shadow-none before:!hidden !m-0 !mt-4"
		>
			<AccordionSummary
				expandIcon={<ExpandMoreIcon className="text-gray-600 dark:text-gray-400" />}
				className="bg-gray-50 dark:bg-gray-700 rounded-t-xl hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
			>
				<div className="flex flex-col sm:flex-row sma:items-center sma:justify-between w-full pr-4">
					<div className="flex-1 pb-4 sm:pb-0 sm:pr-4">
						<h4 className="font-semibold text-gray-800 dark:text-white text-base">{title}</h4>
						<p className="text-gray-600 dark:text-gray-300 mt-1 text-sm">
							{categoryDescriptions[category]}
						</p>
					</div>
					<FormControlLabel
						control={
							<Switch
								checked={enabled}
								onChange={(e) => handlePreferenceChange(category, e.target.checked)}
								disabled={category === "necessary"}
								color="primary"
								className="sm-circle"
							/>
						}
						label=""
						className="!ml-0 cursor-pointer !mr-0"
						onClick={(e) => e.stopPropagation()}
					/>
				</div>
			</AccordionSummary>
			<AccordionDetails className="bg-white dark:bg-gray-800">
				<div className="space-y-3">
					{cookieDetails[category].map((cookie, index) => (
						<div
							key={index}
							className="border border-gray-200 dark:border-gray-600 rounded-lg p-3 bg-gray-50 dark:bg-gray-700"
						>
							<div className="flex justify-between items-start mb-2">
								<h5 className="font-medium text-gray-800 dark:text-white text-sm">{cookie.name}</h5>
								<span className="text-gray-500 dark:text-gray-400 text-xs">{cookie.provider}</span>
							</div>
							<p className="text-gray-600 dark:text-gray-300 mb-2 text-xs leading-relaxed">
								{cookie.description}
							</p>
							<span className="text-gray-500 dark:text-gray-400 text-xs">
								Duration: {cookie.duration}
							</span>
						</div>
					))}
				</div>
			</AccordionDetails>
		</Accordion>
	);

	return (
		<Dialog
			open={showPreferencesModal}
			onClose={closePreferences}
			maxWidth="md"
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "900px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="flex items-center justify-between">
				<h2>Cookie Preferences</h2>
				<button
					onClick={closePreferences}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>

			<DialogContent dividers className="p-0 bg-white dark:bg-gray-900">
				<div className="">
					<p className="text-gray-600 dark:text-gray-300 mb-6 text-sm leading-relaxed">
						We use cookies to enhance your browsing experience and provide personalized content. You can
						choose which types of cookies to allow. Note that disabling some cookies may impact your
						experience on our website.
					</p>

					<div className="space-y-2">
						{renderCookieCategory("necessary", "Strictly Necessary Cookies", localPreferences.necessary)}
						{renderCookieCategory("preferences", "Preference Cookies", localPreferences.preferences)}
						{renderCookieCategory("analytics", "Analytics Cookies", localPreferences.analytics)}
						{renderCookieCategory("marketing", "Marketing Cookies", localPreferences.marketing)}
					</div>
				</div>
			</DialogContent>

			<DialogActions className="flex flex-wrap gap-3 justify-between p-6 bg-white dark:bg-gray-900">
				<div className="flex gap-3">
					<ReactButton
						variant="outline"
						size="sm"
						onClick={handleRejectAll}
						className="border-gray-300 dark:border-[#BABABA] text-gray-800 dark:text-white"
					>
						Reject All
					</ReactButton>
					<ReactButton
						variant="ghost"
						size="sm"
						onClick={handleAcceptAll}
						className="text-gray-800 dark:text-white"
					>
						Accept All
					</ReactButton>
				</div>
				<ReactButton variant="default" size="sm" onClick={handleSavePreferences}>
					Save Preferences
				</ReactButton>
			</DialogActions>
		</Dialog>
	);
};
