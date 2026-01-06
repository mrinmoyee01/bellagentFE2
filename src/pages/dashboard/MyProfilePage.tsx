import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

// import SubscriptionPage from "./SubscriptionPage";

import type { RootState } from "@/store/store";
import AccountTab from "@/components/mySettings/AccountTab";
import PlanTab from "@/components/mySettings/PlanTab";
import BillingTab from "@/components/mySettings/BillingTab";

const MyProfilePage = () => {
	const user = useSelector((state: RootState) => state.auth.user);
	const location = useLocation();
	const navigate = useNavigate();

	const [activeTab, setActiveTab] = useState("account");
	const [openCreditModal, setOpenCreditModal] = useState(false);

	// 🔐 ROLE GUARD
	useEffect(() => {
		if (!user) return;

		if (user.roleWithPermission?.slug === "admin") {
			navigate("/dashboard/settings", { replace: true });
		}
	}, [user, navigate]);

	// Preserve state-based tab opening
	useEffect(() => {
		if (location.state?.activeTab) {
			setActiveTab(location.state.activeTab);
		}

		if (location.state?.openCreditModal) {
			setOpenCreditModal(true);
		}
	}, [location.state]);

	return (
		<>
			{/* Header */}
			<div className="flex justify-between items-center mb-5">
				<h2 className="text-xl font-semibold text-gray-900 dark:text-white">Settings</h2>
			</div>

			{/* Tabs */}
			<div className="border border-[#E9EAEB] bg-gray-50 dark:border-gray-600 dark:bg-gray-700 rounded-[10px] mb-8">
				<nav className="flex gap-1">
					{["account", "plan", "billing"].map((type) => (
						<button
							key={type}
							onClick={() => setActiveTab(type)}
							className={`text-sm leading-[16px] font-semibold border rounded-[10px] min-h-9 -my-0.25 px-3.5 transition-all duration-500 ${
								activeTab === type
									? "text-gray-700 dark:text-gray-50 border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-800 cursor-default"
									: "text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-50 border-transparent cursor-pointer"
							}`}
						>
							{type === "account" && "Account"}
							{type === "plan" && "Plan"}
							{type === "billing" && "Billing"}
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
		</>
	);
};

export default MyProfilePage;
