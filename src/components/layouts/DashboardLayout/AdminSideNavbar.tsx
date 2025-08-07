import React, { useState } from 'react';
import { type ReactNode } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import adminMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import { performLogout } from "@/store/authHelpers";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Menu as LucideMenu } from 'lucide-react';

// chevron-right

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

    const handleLogout = async () => {
        await performLogout(dispatch);
    };


    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);

    const [isActive, setIsActive] = useState(false);
    const [smisActive, setsmIsActive] = useState(false);

    return (
        <div className="flex">
            {/* Sidebar */}
            <div className={`block md:hidden fixed top-0 left-0 w-full h-full z-49 bg-gray-900/80 dark:bg-white/40 transition-all duration-400 ${smisActive ? 'opacity-100 visible' : 'opacity-0 invisible'} ${smisActive ? 'left-0 w-64' : '-left-74 w-64'}`}></div>
            <div
                className={`flex flex-col z-50 border-r-1 border-r-gray-200 dark:border-r-gray-700 top-0 h-screen transition-all duration-400 
                fixed top-0 md:relative md:left-0 bg-[var(--background)]
                ${isActive ? 'md:w-20' : 'w-64 lg:w-74'} ${smisActive ? 'left-0 w-64' : '-left-64 w-64'}`}
            >
                <button className="hidden md:inline-flex justify-center items-center absolute top-1 left-full bg-brand-500 rounded-tr-[4px] rounded-br-[4px] w-8 h-10 text-white cursor-pointer outline-none"
                    onClick={() => setIsActive(!isActive)}
                >
                    {isActive
                        ? <ChevronRight size={26} />
                        : <ChevronLeft size={26} />
                    }
                </button>
                <button className="inline-flex md:hidden justify-center items-center absolute top-1 left-full bg-brand-500 rounded-tr-[4px] rounded-br-[4px] w-8 h-10 text-white cursor-pointer outline-none"
                    onClick={() => setsmIsActive(!smisActive)}
                >
                    <LucideMenu size={26}/>
                </button>
                <div className="flex flex-col h-full overflow-y-auto overflow-x-hidden">
                    {/* Logo + Search */}
                    <div className="block pb-3 pt-5 px-3 bg-[var(--background)] sticky top-0 z-1">
                        <div className={`flex items-center min-h-[30px] ${isActive ? 'justify-center' : 'justify-between'}`}>
                            <Link className="inline-flex items-center space-x-2" to="/">
                            {/* {title} */}
                                <img
                                    src="/images/bellagent-logo.svg"
                                    alt=""
                                    className={`h6 dark:hidden ${isActive ? 'hidden' : 'block'}`}
                                />
                                <img
                                    src="/images/bellagent-white-logo.svg"
                                    alt=""
                                    className={`h-6 hidden ${isActive ? 'hidden' : 'dark:block'}`}
                                />

                                <img 
                                    src="/images/bellagent-logo-icon.svg" 
                                    alt="" 
                                    className={`h-6 ${isActive ? 'block' : 'hidden'}`}
                                />
                            </Link>
                            <ThemeSwitcher2 className={`${isActive ? 'hidden' : ''}`}/>
                        </div>
                    </div>
                    {/* MENU */}
                    <div className="pb-5 px-3 flex flex-col flex-1">
                        <div className="flex-1 space-y-0.5">
                            {adminMenuList.map(({ text, icon, to }) => (
                                <button key={text}
                                    onClick={() => navigate(to)}
                                    className={`flex w-full items-center px-3 py-2 h-10 rounded-[6px] text-sm font-medium transition duration-300 cursor-pointer outline-none overflow-hidden ${isActive ? ' ' : ''} ${
                                        location.pathname === to
                                            ? "bg-gray-50 dark:bg-gray-800 text-foreground"
                                            : "text-gray-800 dark:text-white hover:bg-gray-50 hover:dark:bg-gray-800"
                                    }`}
                                >
                                    {/* <img src={icon} alt={label} className="w-5" /> */}
                                    {icon}
                                    <span className={`pl-2.5 ${isActive ? 'w-0 overflow-hidden' : ''}`}>{text}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* USER PROFILE */}
                    <div className="mt-auto p-3 pt-0">
                        <div className={`flex items-center border border-gray-200 dark:border-gray-500 rounded-[12px] mt-4 ${isActive ? 'p-1.5' : 'p-3'}`}>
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
                                <div className={`flex flex-col pl-2 pr-2 max-w-[calc(100%-16px)] ${isActive ? 'hidden' : ' '}`}>
                                    <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold">
                                        {user?.email || 'User'}
                                    </span>
                                    <span className="text-gray-600 dark:text-gray-400 text-sm truncate">
                                        emailaddress@email.com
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
            </div>
            

            {/* Main Content Area */}
            <main className="w-full h-screen overflow-auto px-3 md:px-9 pt-14 pb-3 md:pb-6 md:pt-6 flex flex-col bg-[#FBFAFF] dark:bg-gray-900">
                {children}
            </main>
        </div>
    );
};

export default AdminLayout;