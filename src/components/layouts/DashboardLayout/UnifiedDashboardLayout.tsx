import React, { useState } from 'react';
import { type ReactNode, useMemo } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { LinearProgress, Tooltip } from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Menu as LucideMenu } from 'lucide-react';
import { IconButton } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

import unifiedMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import { performLogout } from "@/store/authHelpers";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import AddonsModal from "@/components/billing/AddonsModal";
import UpgradeModal from "@/components/modals/UpgradeModal";
import { useGetCurrentSubscriptionQuery, useGetPlansCatalogQuery } from "@/store/api/subscriptionApi";


interface UnifiedDashboardLayoutProps {
    children: ReactNode;
    title?: string;
    showLogout?: boolean;
}

const UnifiedDashboardLayout = ({ children, showLogout = true }: UnifiedDashboardLayoutProps) => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const user = useSelector((state: RootState) => state.auth.user);
    const { hasPermission, hasAnyPermission } = usePermissions();
    const [showAddons, setShowAddons] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);

    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Get current subscription and plans catalog
    const { data: currentSubscription, isLoading: subscriptionLoading } = useGetCurrentSubscriptionQuery();
    const { data: plansCatalog, isLoading: plansLoading } = useGetPlansCatalogQuery();

    // Get credit usage from subscription data
    const used = currentSubscription?.subscription?.usage?.creditsUsed ?? 0;
    const limit = currentSubscription?.subscription?.limits?.creditsLimit ?? 0;
    const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
    const usageFetching = subscriptionLoading;

    // Find current and next upgrade plan based on current subscription
    const currentPlan = useMemo(() => {
        if (!currentSubscription?.subscription || !plansCatalog) return null;
        const currentPlanKey = currentSubscription.subscription.planKey;
        return plansCatalog.find(plan => plan.key === currentPlanKey) || null;
    }, [currentSubscription, plansCatalog]);

    const nextUpgradePlan = useMemo(() => {
        if (!currentPlan || !plansCatalog || !currentSubscription?.subscription) return null;

        const subscriptionStatus = currentSubscription.subscription.status;

        // Special case: If subscription status is "trialing", upgrade to the same plan (convert trial to paid)
        if (subscriptionStatus === 'trialing') {
            return currentPlan; // Same plan, just converting from trial to paid
        }

        // If subscription status is "active", find next higher plan for upgrade  
        if (subscriptionStatus === 'active') {
            // Find the next plan with higher sortOrder
            const availablePlans = plansCatalog
                .filter(plan => plan.isActive && plan.sortOrder > currentPlan.sortOrder)
                .sort((a, b) => a.sortOrder - b.sortOrder);
            
            return availablePlans[0] || null;
        }

        // For all other statuses (past_due, canceled, etc.), upgrade to current plan
        return currentPlan;
    }, [currentPlan, plansCatalog, currentSubscription]);

    const handleUpgradeClick = () => {
        if (nextUpgradePlan) {
            setShowUpgradeModal(true);
        }
    };

    const handleUpgradeModalClose = () => {
        setShowUpgradeModal(false);
    };

    const handleUpgradeCancel = () => {
        setShowUpgradeModal(false);
    };

    const handleUpgradeUpdate = () => {
        // TODO: Implement upgrade logic here
        console.log('Upgrade to plan:', nextUpgradePlan?.key);
        setShowUpgradeModal(false);
        // This is where you would call the subscription update API
    };

    const filteredMenuList = useMemo(() => {
        return unifiedMenuList.filter((menuItem) => {
            // Exclude Settings, Need Help, and Help Center from main menu
            const excludedItems = ['Need Help', 'Help Center', 'Settings'];
            if (excludedItems.includes(menuItem.text)) {
                return false;
            }

            // Filter by search query
            if (searchQuery.trim() && !menuItem.text.toLowerCase().includes(searchQuery.toLowerCase())) {
                return false;
            }

            if (menuItem.permission) {
                return hasPermission(menuItem.permission);
            }
            if (menuItem.permissions && menuItem.permissions.length > 0) {
                return hasAnyPermission(menuItem.permissions);
            }
            // If no permission requirements, show the item
            return true;
        });
    }, [hasPermission, hasAnyPermission, searchQuery]);

    const bottomMenuItems = useMemo(() => {
        return unifiedMenuList.filter((menuItem) => {
            // Include only Settings, Need Help, and Help Center
            const includedItems = ['Need Help', 'Help Center', 'Settings'];
            if (!includedItems.includes(menuItem.text)) {
                return false;
            }

            // Filter by search query
            if (searchQuery.trim() && !menuItem.text.toLowerCase().includes(searchQuery.toLowerCase())) {
                return false;
            }

            if (menuItem.permission) {
                return hasPermission(menuItem.permission);
            }
            if (menuItem.permissions && menuItem.permissions.length > 0) {
                return hasAnyPermission(menuItem.permissions);
            }
            // If no permission requirements, show the item
            return true;
        });
    }, [hasPermission, hasAnyPermission, searchQuery]);

    const handleLogout = async () => {
        await performLogout(dispatch, navigate);
    };

    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);


    const [isActive, setIsActive] = useState(false);
    const [smisActive, setsmIsActive] = useState(false);

    // Don't render if user is not available
    if (!user) {
        return <div>Loading...</div>;
    }

    return (
        <div className="flex">
            {/* Sidebar */}
            <div className={`block md:hidden fixed top-0 left-0 w-full h-full z-49 bg-gray-900/80 dark:bg-white/40 transition-all duration-400 ${smisActive ? 'opacity-100 visible' : 'opacity-0 invisible'} ${smisActive ? 'left-0 w-64' : '-left-74 w-64'}`}></div>
            <div
                className={`flex flex-col z-50 border-r-1 border-r-gray-200 dark:border-r-gray-700 top-0 h-screen transition-all duration-400 fixed top-0 md:relative md:left-0 bg-[var(--background)]
                ${isActive ? 'md:w-20' : 'w-64 lg:w-74'} ${smisActive ? 'left-0 w-64' : '-left-64 w-64'}`}
            >
                <div className="hidden md:inline-flex justify-center items-center absolute top-1/2 translate-y-[-50%] left-full rounded-tr-[100px] rounded-br-[100px] w-8 h-36 text-gray-800 dark:text-white outline-none overflow-hidden"
                    
                >
                    <button className="inline-flex justify-end items-center bg-gray-200 dark:bg-gray-800 w-36 h-full absolute top-0 right-0 z-0 rounded-full cursor-pointer" onClick={() => setIsActive(!isActive)}>
                        {isActive
                        ? <ChevronRight size={26} className="relative z-1 -left-1"/>
                        : <ChevronLeft size={26} className="relative z-1 -left-1"/>
                        }
                    </button>
                </div>
                <button className="inline-flex md:hidden justify-center items-center absolute top-1 left-full bg-brand-500 rounded-tr-[4px] rounded-br-[4px] w-8 h-10 text-white cursor-pointer outline-none"
                    onClick={() => setsmIsActive(!smisActive)}
                >
                    <LucideMenu size={26} />
                </button>
                <div className="flex flex-col h-full overflow-y-auto overflow-x-hidden">
                    {/* Logo + Search */}
                    <div className="block pb-2.75 pt-5 px-3 bg-[var(--background)] sticky top-0 z-1">
                        <div className={`flex items-center min-h-[30px] ${isActive ? 'justify-center' : 'justify-between'}`}>
                            <Link className="inline-flex items-center space-x-2" to="/">
                                {/* {title} */}
                                <img
                                    src="/images/bellagent-logo.svg"
                                    alt=""
                                    className={`h-7.5 dark:hidden ${isActive ? 'hidden' : 'block'}`}
                                />
                                <img
                                    src="/images/bellagent-white-logo.svg"
                                    alt=""
                                    className={`h-7.5 hidden ${isActive ? 'hidden' : 'dark:block'}`}
                                />

                                <img
                                    src="/images/bellagent-logo-icon.svg"
                                    alt=""
                                    className={`h-7.5 ${isActive ? 'block' : 'hidden'}`}
                                />
                            </Link>
                            <ThemeSwitcher2 className={`${isActive ? 'hidden' : ''}`} />
                        </div>
                        <div className={`block w-full relative mt-3 ${isActive ? 'invisible' : ''}`}>
                            <button className="absolute left-0 top-0 w-11 h-full flex items-center justify-center">
                                <img
                                    src="/images/search-icon-thin.svg"
                                    alt=""
                                    className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert"
                                />
                            </button>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-11 px-4 py-2 pr-10 pl-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                                placeholder="Search menu items..."
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* MENU */}
                    <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden mb-2.75 min-h-[82px]">
                        <div className="px-2.75 flex flex-col flex-1">
                            <div className="flex-1 space-y-0.5">
                                {filteredMenuList.length > 0 ? (
                                    filteredMenuList.map(({ text, icon, to }) => (
                                        <button key={text}
                                            onClick={() => navigate(to)}
                                            className={`flex w-full items-center py-2 h-10 rounded-[6px] text-sm font-medium transition-all duration-300 cursor-pointer outline-none overflow-hidden ${isActive ? 'px-4' : 'px-3'} ${location.pathname === to
                                                ? "bg-gray-50 dark:bg-gray-800 text-foreground"
                                                : "text-gray-800 dark:text-white hover:bg-gray-50 hover:dark:bg-gray-800"
                                                }`}
                                        >
                                            {icon}
                                            <span className={`transition-all duration-300 ${isActive ? 'w-0 overflow-hidden' : 'pl-2.5'}`}>{text}</span>
                                        </button>
                                    ))
                                ) : searchQuery.trim() && (
                                    <div className={`flex items-center justify-center py-8 px-3 text-gray-500 dark:text-gray-400 text-sm ${isActive ? 'hidden' : ''}`}>
                                        <div className="text-center">
                                            <svg className="w-8 h-8 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                            </svg>
                                            <p>No menu items found</p>
                                            <p className="text-xs mt-1">Try a different search term</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* USER PROFILE */}
                    <div className="mt-auto p-2.75 pt-0">
                        {/* Credit Usage Section - Show only if user has permission */}
                        {hasPermission(PERMISSION_SLUGS.CREDITS.VIEW) && (
                            <div className={`bg-gray-100 dark:bg-[var(--gray-800)] p-4 -mx-2.75 ${isActive ? 'hidden' : ''}`}>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">Credit Usage </span>
                                    <Tooltip title="View Add on options" arrow>
                                        <IconButton size="small" onClick={() => setShowAddons(true)} className="!bh-white">
                                            <AddIcon fontSize="small" className="dark:!fill-white"/>
                                        </IconButton>
                                    </Tooltip>
                                </div>



                                <LinearProgress
                                    variant="determinate"
                                    value={percent}
                                    className="
                                        !h-0.75
                                        rounded-full
                                        !bg-gray-300
                                        my-1.25
                                        [&>.MuiLinearProgress-bar]:rounded-full 
                                        [&>.MuiLinearProgress-bar]:!bg-[#5FC859]
                                    "
                                />
                                {/* <span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">400 / 400</span> */}
                                <span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">
                                    {usageFetching ? 'Updating…' : `${used.toLocaleString()} / ${limit.toLocaleString()}`}
                                </span>
                                {/* Upgrade Button - Show only if user has permission and next plan exists */}
                                {hasPermission(PERMISSION_SLUGS.CREDITS.MANAGE) && nextUpgradePlan && (
                                    <button 
                                        onClick={handleUpgradeClick}
                                        disabled={subscriptionLoading || plansLoading}
                                        className="w-full py-2 px-3 mt-4 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {subscriptionLoading || plansLoading ? 'Loading...' : 'Upgrade'}
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Bottom Menu Items (Settings, Need Help, Help Center) - below credits */}
                        {bottomMenuItems.length > 0 && (
                            <div className={`space-y-0.5 mt-4 `}>
                                {bottomMenuItems.map(({ text, icon, to }) => (
                                    <button key={text}
                                        onClick={() => navigate(to)}
                                        className={`flex w-full items-center py-2 h-10 rounded-[6px] text-sm font-medium transition-all duration-300 cursor-pointer outline-none overflow-hidden ${isActive ? 'px-4' : 'px-3'} ${location.pathname === to
                                                ? "bg-gray-50 dark:bg-gray-800 text-foreground"
                                                : "text-gray-800 dark:text-white hover:bg-gray-50 hover:dark:bg-gray-800"
                                                }`}
                                    >
                                        {icon}
                                        <span className={`transition-all duration-300 ${isActive ? 'w-0 overflow-hidden' : 'pl-2.5'}`}>{text}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className={`flex items-center border border-gray-200 dark:border-gray-500 rounded-[12px] mt-4 relative ${isActive ? 'p-1.5' : 'p-3'}`}>
                            <div className="relative min-w-10 h-10">
                                <div className="w-full h-full rounded-full overflow-hidden border border-gray-200">
                                    <img
                                        src="/images/dummy/user-1.jpg"
                                        alt="User"
                                        className="w-full h-full object-cover object-center"
                                    />
                                </div>
                                <span className="w-3.5 h-3.5 bg-success-500 rounded-full border-2 border-white absolute -bottom-[2px] -right-[2px]" />
                            </div>
                            <div className="flex w-full items-start max-w-[calc(100%-40px)]">
                                <div className={`flex flex-col max-w-[calc(100%-16px)] overflow-hidden ${isActive ? 'w-0 h-0' : 'pl-2 pr-2'}`}>
                                    <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold">
                                        {user?.fullName || 'N/A'}
                                    </span>
                                    <span className="text-gray-600 dark:text-gray-400 text-sm truncate">
                                        {user?.email}
                                    </span>
                                </div>
                                <button
                                    className={`flex justify-center items-center ml-auto w-6 h-6 min-w-6 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none ${isActive ? 'absolute top-0 left-0 w-full h-full opacity-0' : ''}`}
                                    onClick={userDropdownClick}
                                    aria-controls={open ? "basic-menu" : undefined}
                                    aria-haspopup="true"
                                    aria-expanded={open ? "true" : undefined}
                                >
                                    <img src="/images/icons/up-down-arrow.svg" alt="" className="w-4" />
                                </button>
                                <Menu
                                    id="basic-menu"
                                    anchorEl={anchorEl}
                                    open={open}
                                    onClose={handleClose}
                                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                    transformOrigin={{ vertical: "bottom", horizontal: "right" }}
                                >
                                    {(hasPermission(PERMISSION_SLUGS.PROFILE.VIEW) || hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE)) && (
                                        <MenuItem onClick={() => {
                                            handleClose();
                                            navigate('/dashboard/profile');
                                        }}>My Profile</MenuItem>
                                    )}
                                    {showLogout && (
                                        <MenuItem onClick={handleLogout} className="danger">
                                            Logout
                                        </MenuItem>
                                    )}
                                </Menu>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="w-full max-h-screen overflow-auto px-3 md:px-9 pt-14 pb-3 md:pb-6 md:pt-6 flex flex-col bg-[#FBFAFF] dark:bg-gray-900">
                {children}
            </main>
            <AddonsModal open={showAddons} onClose={() => setShowAddons(false)} />
            <UpgradeModal
                open={showUpgradeModal}
                onClose={handleUpgradeModalClose}
                currentPlan={currentPlan}
                nextPlan={nextUpgradePlan}
                onUpdate={handleUpgradeUpdate}
                onCancel={handleUpgradeCancel}
            />
        </div>
    );
};

export default UnifiedDashboardLayout;