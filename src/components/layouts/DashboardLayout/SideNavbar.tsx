import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { LinearProgress, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { Settings, CreditCard, Gift, X } from "lucide-react";

import { performLogout } from "@/store/authHelpers";
import { cn } from "@/libs/utils";
import type { RootState } from "@/store/store";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { usePermissions } from "@/hooks/usePermissions";

// Menu Config
const menuItems = [
    {
        label: "Dashboard",
        path: "/dashboard/subscriber",
        icon: "/images/icons/dashboard-icon.svg",
        exact: true,
    },
    {
        label: "My AI Agents",
        path: "/dashboard/subscriber/ai-agents",
        icon: "/images/icons/ai-agent-icon.svg",
    },
    {
        label: "Agent Performance",
        path: " ",
        icon: "/images/icons/agent-performance-icon.svg",
    },
    // {
    //     label: "Template Management",
    //     path: "/dashboard/subscriber/templates-management",
    //     icon: "/images/icons/template-icon.svg",
    // },
    {
        label: "Roles",
        path: "/dashboard/subscriber-roles",
        icon: "/images/icons/pie-chart-icon.svg",
    },
    {
        label: "Users",
        path: "/dashboard/subscriber-users",
        icon: "/images/icons/users-icon.svg",
    },
    {
        label: "Settings",
        path: "/dashboard/settings",
        icon: "/images/icons/settings-icon.svg",
    },
    {
        label: "Need Help?",
        path: "/dashboard/help-center",
        icon: "/images/icons/settings-icon.svg",
    },
];

const SideNavbar = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const { getResourcePermissions } = usePermissions();
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();

    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const [purchaseDialogOpen, setPurchaseDialogOpen] = React.useState(false);
    const [grantDialogOpen, setGrantDialogOpen] = React.useState(false);
    const [selectedCreditPack, setSelectedCreditPack] = React.useState<number | null>(null);
    const [grantAmount, setGrantAmount] = React.useState('');
    const [grantReason, setGrantReason] = React.useState('');
    
    const open = Boolean(anchorEl);
    
    // Get credits permissions
    const creditsPermissions = getResourcePermissions('credits');
    
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);
    const handleLogout = async () => {
        handleClose();
        await performLogout(dispatch, navigate);
    };

    // Credit packs for purchase
    const creditPacks = [
        { id: 1, credits: 100, price: 9.99, popular: false },
        { id: 2, credits: 500, price: 39.99, popular: true },
        { id: 3, credits: 1000, price: 69.99, popular: false },
        { id: 4, credits: 2500, price: 149.99, popular: false },
    ];

    const handlePurchaseCredits = () => {
        if (selectedCreditPack) {
            console.log('Purchasing credit pack:', selectedCreditPack);
            setPurchaseDialogOpen(false);
            setSelectedCreditPack(null);
        }
    };

    const handleGrantCredits = () => {
        if (grantAmount && grantReason) {
            console.log('Granting credits:', { amount: grantAmount, reason: grantReason });
            setGrantDialogOpen(false);
            setGrantAmount('');
            setGrantReason('');
        }
    };

    const isActive = (itemPath: string, exact = false) =>
        exact
            ? location.pathname === itemPath
            : location.pathname.startsWith(itemPath);

    return (
        <div className="flex flex-col left-0 z-50 border-r-1 border-r-gray-200 dark:border-r-gray-700 overflow-y-auto overflow-x-hidden top-0 h-screen w-85">
            {/* Logo + Search */}
            <div className="block pb-3 pt-5 px-4 bg-[var(--background)] sticky top-0 z-1">
                <div className="flex items-center justify-between">
                    <Link className="inline-flex items-center space-x-2" to="/">
                        <img
                            src="/images/bellagent-logo.svg"
                            alt=""
                            className="max-w-[140px] block dark:hidden"
                        />
                        <img
                            src="/images/bellagent-white-logo.svg"
                            alt=""
                            className="max-w-[140px] hidden dark:block"
                        />
                    </Link>
                    <ThemeSwitcher2/>
                </div>
                <div className="block w-full relative mt-3">
                    <button className="absolute left-0 top-0 w-11 h-full flex items-center justify-center">
                        <img
                            src="/images/search-icon-thin.svg"
                            alt=""
                            className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert"
                        />
                    </button>
                    <input
                        type="text"
                        className="w-full h-11 px-4 py-2 pr-10 pl-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                        placeholder="Search"
                    />
                </div>
            </div>

            {/* MENU */}
            <div className="pb-5 px-4 flex flex-col flex-1">
                <div className="flex-1 space-y-0.5">
                    {menuItems.map(({ label, path, icon, exact }) => (
                        <Link
                            key={path}
                            to={path}
                            className={cn(
                                "flex items-center px-3 py-2 min-h-10 rounded-[6px] text-sm font-medium transition duration-300",
                                isActive(path, exact)
                                    ? "bg-gray-50 dark:bg-gray-800 text-foreground"
                                    : "text-gray-800 dark:text-white hover:bg-gray-50 hover:dark:bg-gray-800"
                            )}
                        >
                            <img src={icon} alt={label} className="w-5" />
                            <span className="pl-2.5">{label}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* USER PROFILE */}
            <div className="mt-auto p-4 pt-0">
                {creditsPermissions.canView && (
                    <div className="bg-gray-100 dark:bg-[var(--gray-800)] p-4 -mx-4">
                        <span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">Credit Usage</span>
                        <LinearProgress 
                            variant="determinate"
                            value={Number(100)}
                            className="
                                !h-0.75
                                rounded-full
                                !bg-gray-300
                                my-1.25
                                [&>.MuiLinearProgress-bar]:rounded-full 
                                [&>.MuiLinearProgress-bar]:!bg-[#5FC859]
                            "
                        />
                        <span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">1,250 / 2,500</span>
                        
                        {creditsPermissions.canManage ? (
                            <div className="flex gap-2 mt-4">
                                <button 
                                    onClick={() => setPurchaseDialogOpen(true)}
                                    className="flex-1 py-2 px-3 min-h-11 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none text-sm"
                                >
                                    <CreditCard className="w-4 h-4 mr-1 inline" />
                                    Purchase
                                </button>
                                <button 
                                    onClick={() => setGrantDialogOpen(true)}
                                    className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
                                    title="Grant Credits"
                                >
                                    <Gift className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <button className="w-full py-2 px-3 mt-4 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">
                                Upgrade
                            </button>
                        )}
                    </div>
                )}

                <div className="flex items-center border border-gray-200 dark:border-gray-500 rounded-[12px] p-3 mt-4">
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
                        <div className="flex flex-col pl-2 pr-2 max-w-[calc(100%-16px)]">
                            <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold">
                                {user?.fullName}
                            </span>
                                            <span className="text-gray-600 dark:text-gray-400 text-sm truncate">
                                {user?.email}
                            </span>
                        </div>
                        <button
                            className="flex justify-center items-center ml-auto w-6 h-6 min-w-6 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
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
                            <MenuItem onClick={handleClose}>My Profile</MenuItem>
                            <MenuItem onClick={handleLogout} className="danger">
                                Logout
                            </MenuItem>
                        </Menu>
                    </div>
                </div>
            </div>

            {/* Purchase Credits Dialog */}
            <Dialog 
                open={purchaseDialogOpen} 
                onClose={() => setPurchaseDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-lg flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                        </div>
                        <span>Purchase Credits</span>
                    </div>
                    <button
                        onClick={() => setPurchaseDialogOpen(false)}
                        className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>
                </DialogTitle>
                <DialogContent>
                    <div className="space-y-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Choose a credit pack to add to your account balance.
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            {creditPacks.map((pack) => (
                                <div
                                    key={pack.id}
                                    onClick={() => setSelectedCreditPack(pack.id)}
                                    className={`relative p-3 border rounded-lg cursor-pointer transition-all ${
                                        selectedCreditPack === pack.id
                                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                    }`}
                                >
                                    {pack.popular && (
                                        <div className="absolute -top-2 left-3">
                                            <span className="px-2 py-1 bg-brand-600 text-white text-xs font-medium rounded">
                                                Popular
                                            </span>
                                        </div>
                                    )}
                                    <div className="text-center">
                                        <div className="text-xl font-bold text-gray-900 dark:text-white">
                                            {pack.credits.toLocaleString()}
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">credits</div>
                                        <div className="mt-1 text-lg font-semibold text-brand-600 dark:text-brand-400">
                                            ${pack.price}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={() => setPurchaseDialogOpen(false)}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handlePurchaseCredits}
                        disabled={!selectedCreditPack}
                        className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Purchase
                    </button>
                </DialogActions>
            </Dialog>

            {/* Grant Credits Dialog */}
            <Dialog 
                open={grantDialogOpen} 
                onClose={() => setGrantDialogOpen(false)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                            <Gift className="w-5 h-5 text-green-600 dark:text-green-400" />
                        </div>
                        <span>Grant Credits</span>
                    </div>
                    <button
                        onClick={() => setGrantDialogOpen(false)}
                        className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>
                </DialogTitle>
                <DialogContent>
                    <div className="space-y-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Grant free credits to this account.
                        </p>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Amount
                            </label>
                            <input
                                type="number"
                                value={grantAmount}
                                onChange={(e) => setGrantAmount(e.target.value)}
                                placeholder="Enter amount"
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Reason
                            </label>
                            <textarea
                                value={grantReason}
                                onChange={(e) => setGrantReason(e.target.value)}
                                placeholder="Reason for grant"
                                rows={2}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                            />
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={() => setGrantDialogOpen(false)}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleGrantCredits}
                        disabled={!grantAmount || !grantReason}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Grant
                    </button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default SideNavbar;
