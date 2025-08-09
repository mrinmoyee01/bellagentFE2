import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { LinearProgress } from "@mui/material";

import { performLogout } from "@/store/authHelpers";
import { cn } from "@/libs/utils";
import type { RootState } from "@/store/store";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";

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
    // {
    //     label: "Roles",
    //     path: "/dashboard/subscriber/roles",
    //     icon: "/images/icons/pie-chart-icon.svg",
    // },
    // {
    //     label: "Users",
    //     path: "/dashboard/subscriber/users",
    //     icon: "/images/icons/users-icon.svg",
    // },
    {
        label: "Settings",
        path: "/dashboard/subscriber/settings",
        icon: "/images/icons/settings-icon.svg",
    },
    {
        label: "Need Help?",
        path: "/dashboard/subscriber/help-center",
        icon: "/images/icons/settings-icon.svg",
    },
];

const SideNavbar = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();

    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);
    const handleLogout = async () => {
        handleClose();
        await performLogout(dispatch, navigate);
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
                    <span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">400 / 400</span>
                    <button className="w-full py-2 px-3 mt-4 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Upgrade</button>
                </div>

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
        </div>
    );
};

export default SideNavbar;
