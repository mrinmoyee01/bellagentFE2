import * as React from "react";
import { type ReactNode, useMemo } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import unifiedMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import { performLogout } from "@/store/authHelpers";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { LinearProgress } from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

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

    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

    const filteredMenuList = useMemo(() => {
        return unifiedMenuList.filter((menuItem) => {
            if (menuItem.permission) {
                return hasPermission(menuItem.permission);
            }
            if (menuItem.permissions && menuItem.permissions.length > 0) {
                return hasAnyPermission(menuItem.permissions);
            }
            // If no permission requirements, show the item
            return true;
        });
    }, [hasPermission, hasAnyPermission]);

    const handleLogout = async () => {
        await performLogout(dispatch, navigate);
    };

    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);

    // Don't render if user is not available
    if (!user) {
        return <div>Loading...</div>;
    }

    return (
        <div className="flex">
            {/* Sidebar */}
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
                        {filteredMenuList.map(({ text, icon, to }) => (
                            <button key={text}
                                onClick={() => navigate(to)}
                                className={`flex w-full items-center px-3 py-2 min-h-10 rounded-[6px] text-sm font-medium transition duration-300 cursor-pointer outline-none ${
                                    location.pathname === to
                                        ? "bg-gray-50 dark:bg-gray-800 text-foreground"
                                        : "text-gray-800 dark:text-white hover:bg-gray-50 hover:dark:bg-gray-800"
                                }`}
                            >
                                {icon}
                                <span className="pl-2.5">{text}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* USER PROFILE */}
                <div className="mt-auto p-4 pt-0">
                    {/* Credit Usage Section - Show only if user has permission */}
                    {hasPermission(PERMISSION_SLUGS.CREDITS.VIEW) && (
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
                            {/* Upgrade Button - Show only if user has permission */}
                            {hasPermission(PERMISSION_SLUGS.SUBSCRIPTION.MANAGE_UPDATE_BUTTON) && (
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
                                    {user?.fullName || 'N/A'}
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
            
            {/* Main Content Area */}
            <main className="w-full max-h-screen overflow-auto px-8 py-6 flex flex-col">
                {children}
            </main>
        </div>
    );
};

export default UnifiedDashboardLayout;