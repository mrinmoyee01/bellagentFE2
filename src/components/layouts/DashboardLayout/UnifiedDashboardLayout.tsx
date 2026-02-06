import React, { useState, useMemo, useEffect, useCallback } from "react";
import { type ReactNode } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
	LinearProgress,
	Tooltip,
	Dialog,
	DialogTitle,
	DialogContent,
	CircularProgress,
	Avatar,
	Select,
	Table,
	TableContainer,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	TableSortLabel,
} from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { IconButton } from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import CloseIcon from "@mui/icons-material/Close";
import { PanelLeft, Check, Search } from "lucide-react";

import unifiedMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import { performLogout } from "@/store/authHelpers";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import AddonsModal from "@/components/billing/AddonsModal";
import UpgradeModal from "@/components/modals/UpgradeModal";
import { useGetPlansCatalogQuery, useGetCreditLogsQuery, useChangePlanMutation } from "@/store/api/subscriptionApi";
// import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { setLastRoute } from "@/utils/lastRouteStorage";
import { isPathAllowedByMenu } from "@/utils/menuAccess";
import BusinessPlanGateModal from "@/components/modals/BusinessPlanGateModal";
import { getBillingCancelUrl, getDashboardBillingSuccessUrl } from "@/configs/env";

interface UnifiedDashboardLayoutProps {
	children: ReactNode;
	title?: string;
	showLogout?: boolean;
}

const UnifiedDashboardLayout = ({ children, showLogout = true }: UnifiedDashboardLayoutProps) => {
	const location = useLocation();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const user = useSelector((state: RootState) => state.auth.user);
	const currentSubscription = useSelector((state: RootState) => state.auth.subscription);
	const { hasPermission, hasAnyPermission } = usePermissions();
	const isFirstTimeSubscriber = useSelector((state: RootState) => state.auth.isFirstTimeSubscriber);

	// billing success banner logic

	const PLAN_WELCOME_MESSAGE_MAP: Record<string, string> = {
		starter: "You’re now on the Starter plan! Your Bellagent Studio now includes more agents and credits.",
		pro: "You’re now on the Pro plan! You now have expanded capacity to automate even more workflows.",
		business:
			"You’re now on the Business plan! Your team now has the scale and performance needed for high-volume automation.",
	};

	const planWelcomeMessage =
		isFirstTimeSubscriber && currentSubscription?.planKey && sessionStorage.getItem("planWelcomeShown") !== "true"
			? PLAN_WELCOME_MESSAGE_MAP[currentSubscription.planKey]
			: null;

	const PLAN_UPGRADE_MESSAGE_MAP: Record<string, string> = {
		pro: "You’ve upgraded to the Pro plan! You now have expanded capacity to automate even more workflows.",
		business:
			"You’ve upgraded to the Business plan! Your team now has the scale and performance needed for high-volume automation.",
	};

	const [successMessage, setSuccessMessage] = useState(() => {
		return sessionStorage.getItem("billingSuccessMessage");
	});

	const [showSuccessBanner, setShowSuccessBanner] = useState(() => {
		return sessionStorage.getItem("billingBannerClosed") === "true" ? false : true;
	});

	// ✅ THIS useEffect SHOULD BE PLACED RIGHT HERE

	useEffect(() => {
		const params = new URLSearchParams(location.search);

		const upgradedPlan = params.get("planUpgrade");
		const billingInfo = params.get("billingInfo");

		let msg: string | null = null;

		// ✅ 1. Plan upgrade has higher priority
		if (upgradedPlan) {
			msg = PLAN_UPGRADE_MESSAGE_MAP[upgradedPlan] ?? null;
			params.delete("planUpgrade");
		}

		// ✅ 2. Billing info (only if no upgrade message)
		if (!msg && billingInfo) {
			const billingMap: Record<string, string> = {
				credit_pack_10k: "Your credits have been added!",
				additional_agent: "Your agent limit has been increased!",
				additional_user_seat: "Your licenses have been updated!",
			};

			msg = billingMap[billingInfo] ?? null;
			params.delete("billingInfo");
		}

		if (!msg) return;

		// ✅ set banner
		sessionStorage.setItem("billingSuccessMessage", msg);
		sessionStorage.removeItem("billingBannerClosed");

		setSuccessMessage(msg);
		setShowSuccessBanner(true);

		// ✅ clean URL once
		navigate(
			{
				pathname: location.pathname,
				search: params.toString(),
			},
			{ replace: true }
		);
	}, [location.search, navigate, location.pathname]);

	const closeBanner = () => {
		setShowSuccessBanner(false);
		sessionStorage.setItem("billingBannerClosed", "true");
		if (planWelcomeMessage) {
			sessionStorage.setItem("planWelcomeShown", "true");
		}
	};

	// ⬇️ INSERT AUTO CLOSE TIMER HERE
	useEffect(() => {
		if ((!successMessage && !planWelcomeMessage) || !showSuccessBanner) return;

		const timer = setTimeout(() => {
			setShowSuccessBanner(false);
			sessionStorage.setItem("billingBannerClosed", "true");

			if (planWelcomeMessage) {
				sessionStorage.setItem("planWelcomeShown", "true");
			}
		}, 20000);

		return () => clearTimeout(timer);
	}, [successMessage, planWelcomeMessage, showSuccessBanner]);

	// end of billing success banner logic

	// Wrap permission calls to be safe if permissions are still loading or undefined.
	// These wrappers ensure we always return a boolean.
	const safeHasPermission = (slug?: string | null) => {
		if (!slug) return false;
		return Boolean(typeof hasPermission === "function" && hasPermission(slug));
	};
	const safeHasAnyPermission = (slugs?: string[] | null) => {
		if (!slugs || !Array.isArray(slugs) || slugs.length === 0) return false;
		return Boolean(typeof hasAnyPermission === "function" && hasAnyPermission(slugs));
	};

	const safeHasAllPermission = (slugs?: string[] | null) => {
		if (!slugs || !Array.isArray(slugs) || slugs.length === 0) return false;
		// Checks that every permission in the array is allowed
		return Boolean(typeof hasPermission === "function" && slugs.every((slug) => hasPermission(slug)));
	};

	const isMenuItemVisible = useCallback(
		(menuItem: (typeof unifiedMenuList)[number]) => {
			// Exclude certain bottom-only items from the main menu
			const excludedItems = ["Need Help", "Help Center", "Settings"];
			if (excludedItems.includes(menuItem.text)) {
				return false;
			}

			return true;
		},
		[user?.roleWithPermission?.slug]
	);

	// Persist the last allowed dashboard route (for post-login restore)
	useEffect(() => {
		const fullPath = `${location.pathname}${location.search}${location.hash}`;
		const allowed = isPathAllowedByMenu(
			fullPath,
			{
				hasPermission: safeHasPermission,
				hasAnyPermission: safeHasAnyPermission,
				hasAllPermission: safeHasAllPermission,
			},
			isMenuItemVisible
		);
		if (user && allowed) {
			setLastRoute(fullPath);
		}
	}, [
		location.pathname,
		location.search,
		location.hash,
		user,
		safeHasPermission,
		safeHasAnyPermission,
		safeHasAllPermission,
		isMenuItemVisible,
	]);

	const [showAddons, setShowAddons] = useState(false);
	const [showUpgradeModal, setShowUpgradeModal] = useState(false);
	const [showCreditLogs, setShowCreditLogs] = useState(false);

	const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
	const [searchQuery, setSearchQuery] = useState("");

	const { data: plansCatalog, isLoading: plansLoading } = useGetPlansCatalogQuery();
	const [changePlan, { isLoading: isChangingPlan }] = useChangePlanMutation();
	const [showBusinessGate, setShowBusinessGate] = useState(false);

	// Get credit logs when modal is open
	const {
		data: creditLogs,
		isLoading: creditLogsLoading,
		error: creditLogsError,
	} = useGetCreditLogsQuery({ limit: 50 }, { skip: !showCreditLogs });

	// Get credit usage from subscription data
	const used = currentSubscription?.usage?.creditsUsed ?? 0;
	const limit = currentSubscription?.limits?.creditsLimit ?? 0;
	const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
	const remainingPercent = 100 - percent; // remaining percentage
	const isLowCredit = remainingPercent <= 10; // 10% or less remaining

	// Find current plan object from plansCatalog (safe)
	const currentPlan = useMemo(() => {
		if (!currentSubscription || !plansCatalog) return null;
		const currentPlanKey = currentSubscription.planKey;
		return plansCatalog.find((plan) => plan.key === currentPlanKey) || null;
	}, [currentSubscription, plansCatalog]);

	const isBusinessPlan = useMemo(() => {
		if (!currentPlan) return false;
		return currentPlan.key === "business";
	}, [currentPlan]);

	// Compute next upgrade plan
	const nextUpgradePlan = useMemo(() => {
		if (!currentPlan || !plansCatalog || !currentSubscription) return null;

		const subscriptionStatus = currentSubscription.status;

		// If trialing => upgrade to same plan to convert trial to paid
		if (subscriptionStatus === "trialing") {
			return currentPlan;
		}

		// If active => find next higher plan (by sortOrder)
		if (subscriptionStatus === "active") {
			const availablePlans = plansCatalog
				.filter((plan) => plan.isActive && plan.sortOrder > currentPlan.sortOrder)
				.sort((a, b) => a.sortOrder - b.sortOrder);

			return availablePlans[0] || null;
		}

		// For other statuses, return current plan as fallback
		return currentPlan;
	}, [currentPlan, plansCatalog, currentSubscription]);

	const handleUpgradeClick = () => {
		navigate("/dashboard/profile", {
			state: {
				activeTab: "plan",
				openCreditModal: true,
			},
		});
	};

	const handleUpgradeModalClose = () => {
		setShowUpgradeModal(false);
	};

	const handleUpgradeCancel = () => {
		setShowUpgradeModal(false);
	};

	const handleUpgradeUpdate = () => {
		if (nextUpgradePlan) {
			setShowUpgradeModal(false);
			navigate(`/dashboard/subscription-plans?upgrade=${nextUpgradePlan.key}`);
		}
	};

	// Helper function to format dates
	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	// Helper function to format credit log reasons
	const formatReason = (reason: string) => {
		switch (reason) {
			case "agent_infer_v2":
				return "AI Agent Inference";
			case "agent_run":
				return "Agent Run";
			case "template_usage":
				return "Template Usage";
			default:
				return reason.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
		}
	};

	// Filter main menu list based on permissions, search and current plan
	const filteredMenuList = useMemo(() => {
		return unifiedMenuList.filter((menuItem) => {
			// console.log("AA => ", menuItem.text);
			// Exclude certain bottom-only items from the main menu
			const excludedItems = ["Need Help", "Help Center", "Settings", "Contact Sales"];
			if (excludedItems.includes(menuItem.text)) {
				return false;
			}
			// console.log("AA => 1");

			// Admin menu visibility is controlled by permissions, not plan.

			// Filter by search query
			if (searchQuery.trim() && !menuItem.text.toLowerCase().includes(searchQuery.toLowerCase())) {
				return false;
			}

			// console.log("AA => 2");
			// Permission checks (use safe wrappers)
			if (menuItem.permission) {
				const hasPermission = safeHasPermission(menuItem.permission);
				if (hasPermission) {
					console.log(`vv-> has permission => ${menuItem.permission}`);
				}
				return hasPermission;
			}
			// console.log("AA => 3");
			if (menuItem.permissions && menuItem.permissions.length > 0) {
				const hasAllPermissions = safeHasAllPermission(menuItem.permissions);
				const hasAnyPermissions = safeHasAnyPermission(menuItem.permissions);

				if (hasAnyPermissions) {
					// console.log(`vv-> has any permission`);
				}

				// 👇 Special rule for Agent Performance: require ALL permissions
				if (menuItem.text === "Agent Performance") {
					if (hasAllPermissions) {
						// console.log(`vv-> has all permission`);
					}
					return hasAllPermissions;
				}

				// 👇 For all other menus: require ANY permission
				return hasAnyPermissions;
			}
			// console.log("AA => 4");
			// If no permission requirements, show the item
			return true;
		});
	}, [currentSubscription, user, hasPermission, hasAnyPermission, searchQuery, currentPlan]);

	// Bottom items: Settings, Need Help, Help Center (and any items that are meant for bottom)
	const bottomMenuItems = useMemo(() => {
		return unifiedMenuList.filter((menuItem) => {
			// Include only Settings, Need Help, and Help Center in this group
			const includedItems = [
				"Need Help",
				"Help Center",
				"Contact Sales",
				// "Settings"
			];
			if (!includedItems.includes(menuItem.text)) {
				return false;
			}

			// Filter by search query
			if (searchQuery.trim() && !menuItem.text.toLowerCase().includes(searchQuery.toLowerCase())) {
				return false;
			}

			// Permission checks (use safe wrappers)
			if (menuItem.permission) {
				return safeHasPermission(menuItem.permission);
			}
			if (menuItem.permissions && menuItem.permissions.length > 0) {
				return safeHasAnyPermission(menuItem.permissions);
			}
			// If no permission requirements, show the item
			return true;
		});
	}, [currentSubscription, user, hasPermission, hasAnyPermission, searchQuery, currentPlan]); // include currentPlan so re-compute happens when plan updates

	const handleLogout = async () => {
		await performLogout(dispatch, navigate);
	};

	const open = Boolean(anchorEl);
	const anchorRef = React.useRef<HTMLDivElement | null>(null);
	const userDropdownClick = () => {
		setAnchorEl(anchorRef.current);
	};
	const handleClose = () => setAnchorEl(null);

	const [isActive, setIsActive] = useState(false);
	const [smisActive, setsmIsActive] = useState(false);

	// Generate initials from full_name
	const getInitials = (name: string) => {
		if (!name) return "";
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase();
	};

	const handleBusinessUpgradeFromModal = async () => {
		try {
			await changePlan({
				targetPlanKey: "business",
				cadence: "quarterly",
				addonLines: [],
				templateIntents: [],
				successUrl: getDashboardBillingSuccessUrl(),
				cancelUrl: getBillingCancelUrl(),
			}).unwrap();

			setShowBusinessGate(false);
			navigate("/dashboard/profile", {
				state: { activeTab: "plan" },
			});
		} catch (err) {
			console.error(err);
			// toast.error("Failed to upgrade plan. Please try again.");
		}
	};

	// Don't render if user is not available
	if (!user) {
		return <div>Loading...</div>;
	}

	const initialData = [
		{ agent: "QualifyBot", framework: "Inbound Qualification Flow", credits: 500 },
		{ agent: "SupportPilot", framework: "Advance Support Flow", credits: 1000 },
		{ agent: "SalesSight", framework: "Sales Intelligence Flow", credits: 500 },
		{ agent: "LeadFilter", framework: "Advance Support Flow", credits: 500 },
	];
	const [order, setOrder] = useState("asc");
	const handleSortClick = () => {
		setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
	};

	const sortedData = [...initialData].sort((a, b) => {
		if (order === "asc") return a.agent.localeCompare(b.agent);
		return b.agent.localeCompare(a.agent);
	});

	return (
		<>
			<div className="flex flex-col h-screen">
				{(successMessage || planWelcomeMessage) && showSuccessBanner && (
					<div className="flex flex-wrap items-center justify-center text-center bg-[var(--success-500)] text-white min-h-13 pl-4 pr-10 py-2.5 w-full z-[999999]">
						{/* <span className="font-semibold">You’ve upgraded to the Business plan!</span> Your team now has the
					scale and performance needed for high-volume automation. */}
						{successMessage || planWelcomeMessage}
						<button
							className="icon-btn absolute top-2.5 right-1.5 hover:!bg-black/10 !p-0 !w-7 !min-w-7 !h-7"
							onClick={closeBanner}
						>
							<img
								src="/images/icons/cross-icon-2.svg"
								alt=""
								className="w-5 h-auto filter brightness-0 invert"
							/>
						</button>
					</div>
				)}

				<div className="flex h-full flex-1 overflow-hidden">
					{/* Sidebar overlay for mobile */}
					<div
						className={`block md:hidden fixed top-0 left-0 w-full h-full z-49 bg-gray-900/80 dark:bg-white/40 transition-all duration-400 ${smisActive ? "opacity-100 visible" : "opacity-0 invisible"} ${smisActive ? "left-0 w-64" : "-left-74 w-64"}`}
					>
						&nbsp;
					</div>

					{/* Sidebar */}
					<div
						className={`flex flex-col z-50 border-r-1 border-r-gray-200 dark:border-r-gray-700 h-full transition-all duration-400 fixed top-0 md:!left-0 md:relative bg-[var(--background)]
					${isActive ? "md:!w-20" : " w-64 lg:w-74"} ${smisActive ? "left-0 w-64" : "-left-64 md:left-0 w-64 md:w-64"}`}
					>
						{/* Mobile menu toggle */}
						<button
							className="inline-flex md:hidden justify-center items-center absolute top-1 left-full bg-brand-500 rounded-tr-[4px] rounded-br-[4px] w-8 h-10 text-white cursor-pointer outline-none"
							onClick={() => setsmIsActive(!smisActive)}
						>
							{/* <LucideMenu size={26} /> */}
							<PanelLeft size={18} className="relative z-1 -left-0.25 text-white" />
						</button>

						{/* Scrollable content */}
						<div className="flex flex-col h-full overflow-y-auto overflow-x-hidden">
							{/* Logo + Search */}
							<div className="block pb-2.75 pt-3 px-3 bg-[var(--background)] sticky top-0 z-1">
								<div
									className={`flex items-center min-h-[30px] relative ${isActive ? "justify-center" : "justify-start gap-x-3"}`}
								>
									<Link className="inline-flex items-center space-x-2" to="/">
										<img
											src="/images/bellagent-logo.svg"
											alt=""
											className={`h-7.5 dark:hidden ${isActive ? "block md:hidden" : "block"}`}
										/>
										<img
											src="/images/bellagent-white-logo.svg"
											alt=""
											className={`h-7.5 hidden ${isActive ? "dark:block dark:md:hidden" : "dark:block"}`}
										/>
										<img
											src="/images/bellagent-logo-icon.svg"
											alt=""
											className={`h-7.5 ${isActive ? "hidden md:block" : "hidden"}`}
										/>
									</Link>

									<button
										className={`hidden md:inline-flex justify-center items-center rounded-[6px] p-0 w-9 h-9 cursor-pointer transition-all duration-400 absolute right-0 ${isActive ? " bg-gray-100 dark:bg-gray-700 w-13.25 opacity-0 hover:opacity-100 top-0 right-0" : "-top-0.75 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
										onClick={() => setIsActive(!isActive)}
									>
										{isActive ? (
											<PanelLeft
												size={18}
												className="relative z-1 -left-0.25 text-gray-500 dark:text-gray-400"
											/>
										) : (
											<PanelLeft
												size={18}
												className="relative z-1 -left-0.25 text-gray-500 dark:text-gray-400"
											/>
										)}
									</button>
								</div>

								{/* Search input */}
								<div className={`block w-full relative mt-3 ${isActive ? "md:invisible" : ""}`}>
									<button className="absolute right-0 top-0 w-11 h-full flex items-center justify-center">
										{/* <img
											src="/images/search-icon-thin.svg"
											alt=""
											className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert"
										/> */}
										<Search
											size={16}
											strokeWidth={3}
											className="text-[#A4A7AE] dark:text-gray-300"
										/>
									</button>
									<input
										type="text"
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										className="w-full h-10 px-3 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
										placeholder="Search menu items..."
										name="q"
										autoComplete="off"
										autoCorrect="off"
										spellCheck={false}
										inputMode="search"
									/>
									{searchQuery && (
										<button
											onClick={() => setSearchQuery("")}
											className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
										>
											<svg
												className="w-4 h-4"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M6 18L18 6M6 6l12 12"
												/>
											</svg>
										</button>
									)}
								</div>
							</div>

							{/* MENU */}
							<div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden mb-2.75 min-h-[82px]">
								<div className="px-2.75 flex flex-col flex-1">
									<div className="flex-1 space-y-0.5">
										{filteredMenuList.length > 0
											? filteredMenuList.map(({ text, icon, to }) => (
													<button
														key={text}
														onClick={() => {
															if (
																text === "Admin" &&
																!isBusinessPlan &&
																user?.roleWithPermission?.slug === "subscriber"
															) {
																setShowBusinessGate(true);
																return;
															}
															navigate(to);
														}}
														className={`flex w-full items-center text-left py-2 h-10 rounded-[6px] text-sm font-medium transition-all duration-300 cursor-pointer outline-none overflow-hidden relative [&_svg]:text-[#A4A7AE] dark:[&_svg]:text-gray-400 ${isActive ? "md:justify-center" : "pl-2.5 lg:pl-3 pr-8 lg:pr-8.5"} ${
															location.pathname === to
																? "bg-gray-50 dark:bg-gray-800 text-foreground"
																: "text-gray-800 dark:text-white hover:bg-gray-50 hover:dark:bg-gray-800"
														}`}
													>
														{icon}
														<span
															className={`transition-all duration-800 ${isActive ? "md:w-0 md:overflow-hidden pl-2 md:pl-0" : "pl-2 lg:pl-2.5"}`}
														>
															{text}
														</span>
														{location.pathname === to && !isActive && (
															<Check
																size={16}
																className="text-brand-600 absolute top-3 right-2.5"
															/>
														)}
													</button>
												))
											: searchQuery.trim() && (
													<div
														className={`flex items-center justify-center py-8 px-3 text-gray-500 dark:text-gray-400 text-sm ${isActive ? "hidden" : ""}`}
													>
														<div className="text-center">
															<svg
																className="w-8 h-8 mx-auto mb-2 opacity-50"
																fill="none"
																stroke="currentColor"
																viewBox="0 0 24 24"
															>
																<path
																	strokeLinecap="round"
																	strokeLinejoin="round"
																	strokeWidth={2}
																	d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
																/>
															</svg>
															<p>No menu items found</p>
															<p className="text-xs mt-1">Try a different search term</p>
														</div>
													</div>
												)}
									</div>
								</div>
							</div>

							{/* USER PROFILE / Credits section at bottom */}
							<div className="mt-auto p-2.75 pt-0">
								{/* Credit Usage Section - Show only if user has permission and not a subscriber with null subscription */}
								{safeHasPermission(PERMISSION_SLUGS.CREDITS.VIEW) &&
									user?.roleWithPermission?.slug === "subscriber" && (
										<div
											className={`bg-gray-100 dark:bg-[var(--gray-800)] p-4 -mx-2.75 ${isActive ? "md:hidden" : ""}`}
										>
											<div className="flex items-center justify-between">
												<span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">
													Credit Usage{" "}
												</span>
												<Tooltip title="View Credit Usage Logs" arrow>
													<IconButton
														size="small"
														onClick={() => setShowCreditLogs(true)}
														className="!bh-white"
													>
														<HistoryIcon fontSize="small" className="dark:!fill-white" />
													</IconButton>
												</Tooltip>
											</div>
											<Tooltip title={percent}>
												<LinearProgress
													variant="determinate"
													value={percent}
													className={`
											!h-1 rounded-full my-1.5
											!bg-gray-300 dark:!bg-gray-700   // ✅ track (background)

											[&>.MuiLinearProgress-bar]:rounded-full
											[&>.MuiLinearProgress-bar]:transition-colors [&>.MuiLinearProgress-bar]:duration-300
											${
												percent >= 95
													? "[&>.MuiLinearProgress-bar]:!bg-red-500" // 🔴 Critical
													: percent >= 70
														? "[&>.MuiLinearProgress-bar]:!bg-yellow-500" // 🟡 Warning
														: "[&>.MuiLinearProgress-bar]:!bg-green-500" // 🟢 Normal
											}
										`}
												/>
											</Tooltip>
											<span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">
												{`${used.toLocaleString()} / ${limit.toLocaleString()}`}
											</span>

											{/* Upgrade Button - Show only if user has manage credits permission and next plan exists */}
											{safeHasPermission(PERMISSION_SLUGS.CREDITS.MANAGE) &&
												// nextUpgradePlan &&
												user?.roleWithPermission?.slug === "subscriber" && (
													<button
														onClick={handleUpgradeClick}
														disabled={plansLoading}
														className={`w-full py-2 px-3 mt-4 min-h-11 font-semibold rounded-[8px] transition cursor-pointer outline-none disabled:opacity-50 disabled:cursor-not-allowed
											${
												isLowCredit
													? "bg-brand-600 hover:bg-[var(--brand-500)] text-white"
													: "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white"
											}`}
													>
														{plansLoading ? "Loading..." : "Boost Credit"}
													</button>
												)}
										</div>
									)}

								{/* Bottom Menu Items (Settings, Need Help, Help Center) */}
								{bottomMenuItems.length > 0 && (
									<div className="space-y-0.5 mt-4">
										{bottomMenuItems.map(({ text, icon, to }) => {
											const isExternal = text === "Contact Sales";

											if (isExternal) {
												return (
													<a
														key={text}
														href={to}
														target="_blank"
														rel="noopener noreferrer"
														className={`flex w-full items-center text-left py-2 h-10 rounded-[6px] text-sm font-medium transition-all duration-300 cursor-pointer outline-none overflow-hidden relative [&_svg]:text-[#A4A7AE] dark:[&_svg]:text-gray-400 ${
															isActive ? "md:justify-center" : "px-2.5 lg:px-3"
														} text-gray-800 dark:text-white hover:bg-gray-50 hover:dark:bg-gray-800`}
													>
														{icon}
														<span
															className={`transition-all duration-800 ${
																isActive
																	? "md:w-0 md:overflow-hidden pl-2 md:pl-0"
																	: "pl-2.5 lg:pl-3 pr-8 lg:pr-8.5"
															}`}
														>
															{text}
														</span>
													</a>
												);
											}

											// 🔹 Internal navigation
											return (
												<button
													key={text}
													onClick={() => navigate(to)}
													className={`flex w-full items-center text-left py-2 h-10 rounded-[6px] text-sm font-medium transition-all duration-300 cursor-pointer outline-none overflow-hidden relative [&_svg]:text-[#A4A7AE] dark:[&_svg]:text-gray-400 ${
														isActive ? "md:justify-center" : "pl-2.5 lg:pl-3 pr-8 lg:pr-8.5"
													} ${
														location.pathname === to
															? "bg-gray-50 dark:bg-gray-800 text-foreground"
															: "text-gray-800 dark:text-white hover:bg-gray-50 hover:dark:bg-gray-800"
													}`}
												>
													{icon}
													<span
														className={`transition-all duration-800 ${
															isActive
																? "md:w-0 md:overflow-hidden pl-2 md:pl-0"
																: "pl-2 lg:pl-2.5"
														}`}
													>
														{text}
													</span>
													{location.pathname === to && !isActive && (
														<Check
															size={16}
															className="text-brand-600 absolute top-3 right-2.5"
														/>
													)}
												</button>
											);
										})}
									</div>
								)}

								{/* User card / avatar */}
								<div
									ref={anchorRef}
									onClick={userDropdownClick}
									className={`flex items-center border border-gray-200 dark:border-gray-500 rounded-[12px] mt-4 relative cursor-pointer ${isActive ? "p-3 md:p-1.5" : "p-3"}`}
								>
									<div className="relative min-w-10 h-10">
										<div className="w-full h-full rounded-full overflow-hidden ">
											<Avatar
												alt={getInitials(user?.fullName || "")}
												src={user?.avatarUrl || ""}
												className="w-full h-full object-cover object-center !bg-[var(--brand-800)] border border-black/8"
											>
												{getInitials(user?.fullName || "")}
											</Avatar>
										</div>
										<span className="w-3.5 h-3.5 bg-success-500 rounded-full border-2 border-[var(--background)] absolute -bottom-[2px] -right-[2px]" />
									</div>

									<div className="flex items-start w-[calc(100%-40px)]">
										<div
											className={`flex flex-col w-[calc(100%-16px)] overflow-hidden ${isActive ? "md:w-0 md:h-0 px-2 md:px-0" : "px-2"}`}
										>
											<span className="text-gray-900 dark:text-gray-200 text-sm font-semibold capitalize overflow-hidden text-nowrap text-ellipsis">
												{user?.fullName?.toLowerCase() || "N/A"}
											</span>
											<span className="text-gray-600 dark:text-gray-400 text-sm truncate">
												{currentPlan?.name}
											</span>
										</div>

										<img src="/images/icons/up-down-arrow.svg" alt="" className="w-4" />
									</div>
								</div>

								{/* Dropdown menu */}
								<Menu
									id="basic-menu"
									anchorEl={anchorEl}
									open={open}
									onClose={handleClose}
									anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
									transformOrigin={{ vertical: "bottom", horizontal: "right" }}
								>
									{(safeHasPermission(PERMISSION_SLUGS.PROFILE.VIEW) ||
										safeHasPermission(PERMISSION_SLUGS.PROFILE.MANAGE)) && (
										<MenuItem
											onClick={() => {
												handleClose();

												if (user?.roleWithPermission?.slug === "admin") {
													navigate("/dashboard/settings");
												} else {
													navigate("/dashboard/profile", {
														state: {
															activeTab: "account",
															openCreditModal: false,
														},
													});
												}
											}}
										>
											<img
												src="/images/icons/menu-setting-icon.svg"
												alt="Settings"
												className="w-5 h-auto mr-2"
											/>
											Account Settings
										</MenuItem>
									)}
									{showLogout && (
										<MenuItem onClick={handleLogout}>
											<img
												src="/images/icons/log-out-icon.svg"
												alt="Settings"
												className="w-5 h-auto mr-2"
											/>
											Sign Out
										</MenuItem>
									)}
								</Menu>

								{/* <div className="flex items-center justify-start gap-2 mt-4">
									<ThemeSwitcher2 />
								</div> */}
							</div>
						</div>
					</div>

					<div className="w-full flex-1 h-full overflow-auto">
						{/* <AppHeader /> */}
						{/* Main Content Area */}
						<div className="w-full px-3 md:px-9 pt-14 pb-3 md:pb-6 md:pt-6 flex flex-col min-h-full">
							{children}
						</div>
					</div>

					{/* Modals */}
					<AddonsModal open={showAddons} onClose={() => setShowAddons(false)} />
					<UpgradeModal
						open={showUpgradeModal}
						onClose={handleUpgradeModalClose}
						currentPlan={currentPlan}
						nextPlan={nextUpgradePlan}
						onUpdate={handleUpgradeUpdate}
						onCancel={handleUpgradeCancel}
					/>

					<BusinessPlanGateModal
						open={showBusinessGate}
						onClose={() => setShowBusinessGate(false)}
						onUpgrade={handleBusinessUpgradeFromModal}
						loading={isChangingPlan}
					/>

					{/* Credit Logs Modal */}
					<Dialog
						open={showCreditLogs}
						onClose={() => setShowCreditLogs(false)}
						maxWidth="md"
						fullWidth
						PaperProps={{
							sx: {
								width: "100%",
								maxWidth: "568px",
								borderRadius: "10px",
							},
						}}
					>
						<DialogTitle>
							<div className="flex flex-col font-medium">
								Credit Usage Logs
								<span className="text-sm text-gray-700 dark:text-gray-300 mt-1">
									Recent credit activity
								</span>
							</div>
							<IconButton
								onClick={() => setShowCreditLogs(false)}
								className="!absolute !top-4 !right-4 icon-btn"
							>
								<CloseIcon fontSize="small" className="dark:filter dark:brightness-0 dark:invert" />
							</IconButton>
						</DialogTitle>

						<DialogContent>
							<div className="w-full mb-4">
								<Select
									value={"January"}
									size="small"
									// onChange={(e) => setValue(e.target.value)}
									className="field !w-[140px] max-w-full"
								>
									<MenuItem value="January">January</MenuItem>
									<MenuItem value="February">February</MenuItem>
									<MenuItem value="March">March</MenuItem>
									<MenuItem value="April">April</MenuItem>
									<MenuItem value="May">May</MenuItem>
									<MenuItem value="June">June</MenuItem>
									<MenuItem value="July">July</MenuItem>
									<MenuItem value="August">August</MenuItem>
									<MenuItem value="September">September</MenuItem>
									<MenuItem value="October">October</MenuItem>
									<MenuItem value="November">November</MenuItem>
									<MenuItem value="December">December</MenuItem>
								</Select>
							</div>
							{creditLogsLoading ? (
								<div className="flex justify-center items-center py-8">
									<CircularProgress />
								</div>
							) : creditLogsError ? (
								<div className="text-center py-8">
									<p className="text-red-600 dark:text-red-400">Failed to load credit logs</p>
								</div>
							) : creditLogs && creditLogs.length > 0 ? (
								<>
									<div className="w-full border border-[#E9EAEB] dark:border-gray-600 rounded-[10px]">
										<TableContainer>
											<Table className="default v3 with-height">
												<TableHead>
													<TableRow>
														<TableCell>
															<TableSortLabel
																active={true}
																direction={order}
																onClick={handleSortClick}
															>
																Agent
															</TableSortLabel>
														</TableCell>
														<TableCell className="min-w-50">
															<span className="inline-flex gap-1 items-center">
																Framework{" "}
																<img
																	src="/images/icons/chevron-selector.svg"
																	alt=""
																	className="h-3 w-3 dark:filter dark:brightness-0 dark:invert dark:opacity-70"
																/>
															</span>
														</TableCell>
														<TableCell>
															<span className="inline-flex gap-1 items-center">
																Total Credits Used{" "}
																<img
																	src="/images/icons/chevron-selector.svg"
																	alt=""
																	className="h-3 w-3 dark:filter dark:brightness-0 dark:invert dark:opacity-70"
																/>
															</span>
														</TableCell>
													</TableRow>
												</TableHead>

												<TableBody>
													{sortedData.map((row) => (
														<TableRow key={row.agent}>
															<TableCell>{row.agent}</TableCell>
															<TableCell>{row.framework}</TableCell>
															<TableCell>{row.credits}</TableCell>
														</TableRow>
													))}
												</TableBody>
											</Table>
										</TableContainer>
									</div>
									{/* <div className="overflow-x-auto">
										<table className="w-full border-collapse">
											<thead>
												<tr className="border-b border-gray-200 dark:border-gray-600">
													<th className="text-left p-3 text-gray-900 dark:text-white font-semibold">
														Date & Time
													</th>
													<th className="text-left p-3 text-gray-900 dark:text-white font-semibold">
														Reason
													</th>
													<th className="text-right p-3 text-gray-900 dark:text-white font-semibold">
														Credits Used
													</th>
												</tr>
											</thead>
											<tbody>
												{creditLogs.map((log, index) => (
													<tr
														key={index}
														className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-neutral-700"
													>
														<td className="p-3 text-gray-800 dark:text-gray-200 text-sm">
															{formatDate(log.at)}
														</td>
														<td className="p-3">
															<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
																{formatReason(log.reason)}
															</span>
														</td>
														<td className="p-3 text-gray-800 dark:text-gray-200 font-semibold text-right">
															{log.amount.toLocaleString()}
														</td>
													</tr>
												))}
											</tbody>
										</table>
									</div> */}
								</>
							) : (
								<div className="text-center py-8">
									<p className="text-gray-500 dark:text-gray-400">No credit usage logs found</p>
								</div>
							)}
						</DialogContent>
					</Dialog>
				</div>
			</div>
		</>
	);
};

export default UnifiedDashboardLayout;
