import { lazy, Suspense, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import SectionLazyLoader from "@/components/SectionLazyLoader";

// Lazy load the settings components
const AdminSettingPage = lazy(() => import("@/pages/dashboard/Admin/AdminSettingPage"));
const SubscriberSettingsPage = lazy(() => import("@/pages/dashboard/Subscriber/SubscriberSettingsPage"));

const UnifiedSettingsPage = () => {
	const navigate = useNavigate();
	const { hasPermission } = usePermissions();

	const hasAdminSettings =
		hasPermission(PERMISSION_SLUGS.SETTINGS.VIEW) || hasPermission(PERMISSION_SLUGS.SETTINGS.MANAGE);

	/**
	 * 🔐 GUARD:
	 * Subscriber / non-admin user not stay in settings page
	 */
	useEffect(() => {
		if (!hasAdminSettings) {
			navigate("/dashboard/profile", { replace: true });
		}
	}, [hasAdminSettings, navigate]);

	/* const hasSubscriberSettings =
		hasPermission(PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW)
		|| hasPermission(PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE);
 */

	// Show admin settings if user has admin permissions
	if (hasAdminSettings) {
		return (
			<Suspense fallback={<SectionLazyLoader />}>
				<AdminSettingPage />
			</Suspense>
		);
	}

	// Show subscriber settings if user has subscriber permissions
	// if (hasSubscriberSettings) {

	//for now default settings
	return (
		<Suspense fallback={<SectionLazyLoader />}>
			<SubscriberSettingsPage />
		</Suspense>
	);
	// }

	// If no permissions, show access denied
	/* return (
		<div className="flex items-center justify-center h-64">
			<div className="text-center">
				<h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Denied</h2>
				<p className="text-gray-600 dark:text-gray-400">You don&apos;t have permission to view settings.</p>
			</div>
		</div>
	); */
};

export default UnifiedSettingsPage;
