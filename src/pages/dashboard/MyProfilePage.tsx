import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

// import SubscriptionPage from "./SubscriptionPage";

import type { RootState } from "@/store/store";
import AccountTab from "@/components/mySettings/AccountTab";
import PlanTab from "@/components/mySettings/PlanTab";
import BillingTab from "@/components/mySettings/BillingTab";
import CouponTab from "@/components/mySettings/CouponTab";

const MyProfilePage = () => {
	const user = useSelector((state: RootState) => state.auth.user);
	const location = useLocation();
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const toastShownRef = useRef(false);

	// Tab state derived from URL
	const activeTab = searchParams.get("tab")?.toLowerCase() || "account";
	const [openCreditModal, setOpenCreditModal] = useState(false);

	const isSubscriber = user?.roleWithPermission?.slug === "subscriber";

	const setActiveTab = (tab: string) => {
		const newParams = new URLSearchParams(searchParams);
		newParams.set("tab", tab);
		setSearchParams(newParams, { replace: true });
	};

	useEffect(() => {
		if (!user) return;

		const role = user.roleWithPermission?.slug;

		// Only block restricted tabs
		if (role !== "subscriber" && (activeTab === "plan" || activeTab === "billing")) {
			navigate("/dashboard", { replace: true });
		}
	}, [user, activeTab, navigate]);

	// 🔐 ROLE GUARD
	useEffect(() => {
		if (!user) return;

		if (user.roleWithPermission?.slug === "admin") {
			navigate("/dashboard/settings", { replace: true });
		}
	}, [user, navigate]);

	// Preserve state-based tab opening (Legacy support)
	useEffect(() => {
		if (location.state?.activeTab) {
			const newParams = new URLSearchParams(searchParams);
			newParams.set("tab", location.state.activeTab);
			setSearchParams(newParams, { replace: true });
			// Clear state to prevent loop? React router handles state separately.
			// But sticking to URL param is safer now.
		}

		if (location.state?.openCreditModal) {
			setOpenCreditModal(true);
		}
	}, [location.state, setSearchParams, searchParams]);

	// Toast for payment failure
	useEffect(() => {
		const status = searchParams.get("payment_status");
		const msg = searchParams.get("message");

		if (status === "failed" && msg && !toastShownRef.current) {
			toast.error(msg);
			toastShownRef.current = true;
		}
	}, [searchParams]);

	return (
		<>
			{/* Header */}
			<div className="flex justify-between items-center mb-5">
				<h2 className="text-xl font-semibold text-gray-900 dark:text-white">Settings</h2>
			</div>

			{/* Tabs */}
			<div className="border border-[#E9EAEB] bg-gray-50 dark:border-gray-600 dark:bg-gray-700 rounded-[10px] mb-8">
				<nav className="flex gap-1">
					{["account", "plan", "billing", "Coupon"]
						.filter((type) => {
							if (type === "plan" || type === "billing") {
								return isSubscriber;
							}
							return true; // account always visible
						})
						.map((type) => (
							<button
								key={type}
								onClick={() => setActiveTab(type === "plan" ? "Plan" : type)}
								className={`text-sm leading-[16px] font-semibold border rounded-[10px] min-h-9 -my-0.25 px-3.5 transition-all duration-500 capitalize ${
									activeTab === type.toLowerCase()
										? "text-gray-700 dark:text-gray-50 border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-800 cursor-default"
										: "text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-50 border-transparent cursor-pointer"
								}`}
							>
								{type}
								{/* {type === "subscription" && "Subscription"} */}
							</button>
						))}
				</nav>
			</div>

			{/* Tab Content */}
			{activeTab === "account" && user && <AccountTab key={user.fullName} user={user} />}
			{activeTab === "plan" && (
				<PlanTab openCreditModal={openCreditModal} onCreditModalConsumed={() => setOpenCreditModal(false)} />
			)}
			{activeTab === "billing" && <BillingTab />}
			{/* {activeTab === "subscription" && <SubscriptionPage />} */}
			{activeTab === "coupon" && <CouponTab />}
		</>
	);
};

export default MyProfilePage;
