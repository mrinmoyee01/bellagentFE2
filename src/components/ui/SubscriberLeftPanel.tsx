import * as React from 'react';
import { pagePaths } from "@/configs/pagePaths";
import type { RootState } from "@/store/store";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useDispatch } from "react-redux";
import { logout } from "@/store/slices/authSlice";
import { ThemeSwitcher2 } from '../ThemeSwitcher2';


const SubscriberLeftPanel = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const dispatch = useDispatch();

    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleClose()
        dispatch(logout());
    };

    return (
        <div className="flex flex-col left-0 z-50 border-r-1 border-r-gray-200 dark:border-r-gray-700 overflow-y-auto overflow-x-hidden top-0 h-screen w-85">
            <div className="block pb-3 pt-5 px-4 bg-[var(--background)] sticky top-0 z-1">
                <div className="flex items-center justify-between">
                    <Link className="inline-flex items-center space-x-2" to="/">
                        <img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden"/>
                        <img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block"/>
                    </Link>
                    <ThemeSwitcher2/>
                </div>   
                <div className="block w-full relative mt-3">
                    <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                        <img src="/images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert" />
                    </button>
                    <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11 shadow-xs" placeholder="Search" />
                </div>             
            </div>

            <div className="pb-5 px-4 flex flex-col flex-1">
                {/* MENU */}
                <div className="block flex-1">
                    <Link to={pagePaths.dashboard.subscriber}
                        className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                        <img src="/images/icons/dashboard-icon.svg" className="inline-block w-5" />
                        <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Dashboard</span>
                    </Link>

                    <Link to='/dashboard/subscriber/ai-agents'
                        className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                        <img src="/images/icons/ai-agent-icon.svg" className="inline-block w-5" />
                        <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">My AI Agents</span>
                    </Link>

                    <Link to="/dashboard/subscriber/templates"
                        className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                        <img src="/images/icons/template-icon.svg" className="inline-block w-5" />
                        <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Template Management</span>
                    </Link>

                    <Link to="/dashboard/subscriber/roles"
                        className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                        <img src="/images/icons/pie-chart-icon.svg" className="inline-block w-5" />
                        <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Roles</span>
                    </Link>

                    <Link to="/dashboard/subscriber/users"
                        className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                        <img src="/images/icons/users-icon.svg" className="inline-block w-5" />
                        <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Users</span>
                    </Link>
                </div>

                <div className="block mt-auto pt-3">
                    <Link to="/dashboard/subscriber/settings"
                        className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                        <img src="/images/icons/settings-icon.svg" className="inline-block w-5" />
                        <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Settings</span>
                    </Link>

                    <div className="flex items-center border border-gray-200 dark:border-gray-500 rounded rounded-[12px] p-3 mt-4">
                        <div className="d-inline-block relative min-w-10 h-10">
                            <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                <img src="/images/dummy/user-1.jpg" alt="" className="w-full h-full object-cover object-top object-center" />
                            </div>
                            <span className="w-3.5 h-3.5 bg-success-500 rounded rounded-full border-2 border-white absolute -bottom-[2px] -right-[2px]"></span>
                        </div>
                        <div className="flex w-full flex-nowrap items-start max-w-[calc(100%-40px)]">
                            <div className="inline-flex flex-col pl-2 pr-2 max-w-[calc(100%-16px)]">
                                <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold">{user?.fullName} </span>
                                <span className="text-gray-600 dark:text-gray-400 text-sm overflow-hidden whitespace-nowrap text-ellipsis"> {user?.email} </span>
                            </div>
                            <button className="flex items-center justify-center p-0 w-6 h-6 min-w-6 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700"
                            aria-controls={open ? 'basic-menu' : undefined}
                            aria-haspopup="true"
                            aria-expanded={open ? 'true' : undefined}
                            onClick={userDropdownClick}>
                                <img src="/images/icons/up-down-arrow.svg" alt=""  className="w-4" />
                            </button>
                            <Menu
                                id="basic-menu"
                                anchorEl={anchorEl}
                                open={open}
                                onClose={handleClose}
                                slotProps={{
                                    list: {
                                        'aria-labelledby': 'basic-button',
                                    },
                                }}
                                anchorOrigin={{
                                    vertical: 'bottom',
                                    horizontal: 'right',
                                }}
                                transformOrigin={{
                                    vertical: 'bottom',
                                    horizontal: 'right',
                                }}
                            >
                                <MenuItem onClick={handleClose}>My Profile</MenuItem>
                                <MenuItem onClick={handleLogout} className="danger">Logout</MenuItem>
                            </Menu>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SubscriberLeftPanel