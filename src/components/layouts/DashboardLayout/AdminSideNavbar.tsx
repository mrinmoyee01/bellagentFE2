import * as React from "react";
import { type ReactNode, useMemo } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import adminMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import { performLogout } from "@/store/authHelpers";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { usePermissions } from "@/hooks/usePermissions";

interface AdminLayoutProps {    
    children: ReactNode;
    title?: string;
    showLogout?: boolean;
}

const AdminLayout = ({ children, showLogout = true }: AdminLayoutProps) => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const user = useSelector((state: RootState) => state.auth.user);
    const { hasPermission, hasAnyPermission } = usePermissions();

    const filteredMenuList = useMemo(() => {
        return adminMenuList.filter((menuItem) => {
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
        await performLogout(dispatch);
    };


    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);

    return (
        <div className="flex">
            {/* Sidebar */}
            <div className="flex flex-col left-0 z-50 border-r-1 border-r-gray-200 dark:border-r-gray-700 overflow-y-auto overflow-x-hidden top-0 h-screen w-85">
                {/* Logo + Search */}
                <div className="block pb-3 pt-5 px-4 bg-[var(--background)] sticky top-0 z-1">
                    <div className="flex items-center justify-between">
                        <Link className="inline-flex items-center space-x-2" to="/">
                        {/* {title} */}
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
                        {/* <ThemeSwitcher2/> */}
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
                                {/* <img src={icon} alt={label} className="w-5" /> */}
                                {icon}
                                <span className="pl-2.5">{text}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* USER PROFILE */}
                <div className="mt-auto p-4 pt-0">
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
                                    {user?.email || 'User'}
                                </span>
                                <span className="text-gray-600 dark:text-gray-400 text-sm truncate">
                                    emailaddress@email.com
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

                                {/* Conditional Logout Section */}
                                {showLogout && (
                                    <>
                                        <MenuItem onClick={handleLogout} className="danger">
                                            Logout
                                        </MenuItem>                                        
                                    </>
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

export default AdminLayout;