import * as React from "react";
import { MenuItem, LinearProgress, Menu, Avatar, } from '@mui/material';

const Subscription = () => {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);
    // -----------------
    const [anchorEl1, setAnchorEl1] = React.useState<null | HTMLElement>(null);
    const open1 = Boolean(anchorEl1);
    const handleClick1 = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl1(event.currentTarget);
    };
    const handleClose1 = () => setAnchorEl1(null);

    return (
        <>
            <div className="flex">

                {/* LEFT PANEL */}
                <div className="flex flex-col left-0 z-50 py-5 px-4 border-r-1 border-r-gray-200 dark:border-r-gray-700 overflow-y-auto overflow-x-hidden top-0 min-h-screen w-85">
                    <div className="block pb-3">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden" />
                            <img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block" />

                        </a>
                        <div className="block w-full relative mt-3">
                            <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                                <img src="/images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert" />
                            </button>
                            <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11 shadow-xs" placeholder="Search" />
                        </div>
                    </div>

                    {/* MENU */}
                    <div className="block flex-1">
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/dashboard-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Dashboard</span>
                        </a>

                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/ai-agent-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">My AI Agents</span>
                        </a>

                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/template-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Template Management</span>
                        </a>

                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/pie-chart-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Roles</span>
                        </a>

                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/users-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Users</span>
                        </a>
                    </div>

                    <div className="block mt-auto pt-3">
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
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/settings-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Settings</span>
                        </a>
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/need-help-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Need Help?</span>
                        </a>



                        <div className="flex items-center border border-gray-200 dark:border-gray-500 rounded rounded-[12px] p-3 mt-4">
                            <div className="d-inline-block relative min-w-10 h-10">
                                <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                    <img src="/images/dummy/user-1.jpg" alt="" className="w-full h-full object-cover object-top object-center" />
                                </div>
                                <span className="w-3.5 h-3.5 bg-success-500 rounded rounded-full border-2 border-white absolute -bottom-[2px] -right-[2px]"></span>
                            </div>
                            <div className="flex w-full flex-nowrap items-start">
                                <div className="inline-flex flex-col pl-2 pr-2">
                                    <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold">Olivia Rhye</span>
                                    <span className="text-gray-600 dark:text-gray-400 text-sm">olivia@untitledui.com</span>
                                </div>
                                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                    <img src="/images/icons/up-down-arrow.svg" alt="" className="w-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                </div>

                {/* RIGHT PANEL */}
                <div className="w-full max-h-screen overflow-auto px-8 py-6 bg-[#FBFAFF] dark:bg-transparent">
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Account Settings</h2>
                        <div className="ml-auto inline-flex items-start gap-2">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200"
                                onClick={userDropdownClick}
                                aria-controls={open ? "basic-menu" : undefined}
                                aria-haspopup="true"
                                aria-expanded={open ? "true" : undefined}                            
                            >
                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                            <Menu
                                anchorEl={anchorEl}
                                open={open}
                                onClose={handleClose}
                                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                transformOrigin={{ vertical: "bottom", horizontal: "right" }}
                            >
                                <MenuItem>Menu - 1</MenuItem>
                                <MenuItem>Menu - 2</MenuItem>
                                <MenuItem>Menu - 3</MenuItem>
                            </Menu>
                        </div>
                    </div>

                    <div className="mt-4">
                        <div className="flex flex-wrap -m-3">

                            <div className="flex flex-col w-1/3 p-3 gap-6">
                                <div className="wh-box flex flex-col items-center">
                                    <Avatar 
                                        alt="J" 
                                        src="/static/images/avatar/1.jpg"
                                        className="!w-36 !h-36 !bg-[#1EADEF] !text-[68px] font-semibold"
                                    />
                                    <h2 className="text-gray-900 dark:text-white text-[28px] leading-[36px] font-semibold text-center mt-2.5 first:mt-0">John Doe</h2>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] text-center mt-1">john.doe@email.com</span>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] text-center mt-5">Business Plan</span>
                                    <span className="text-gray-600 text-sm bg-gray-100 rounded rounded-[20px] px-3 py-2.5 mt-1">Member Since - 15 Jan 2025</span>
                                </div>
                                <div className="wh-box flex flex-col items-start">
                                    <h2 className="text-gray-900 dark:text-white text-[28px] leading-[36px] font-semibold mt-2.5 first:mt-0">Danger Zone</h2>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-3">Irreversible and destructive actions</span>
                                    <button className="w-full py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none mt-5">Delete Account</button>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-4">This will permanently delete your account and all associated data.</span>
                                </div>
                            </div>

                            <div className="flex flex-col w-2/3 p-3 gap-6">
                                
                                <div className="wh-box">
                                    <h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">My Current Plan</h3>
                                    <div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
                                        <div className="inline-flex flex-wrap gap-3">
                                            <span className="inline-flex items-center text-brand-600 text-md leading-[20px] font-semibold text-center bg-[#E5DDFF] rounded-[10px] px-3 py-1 min-h-[34px]">Starter</span>
                                            <span className="inline-flex items-center text-gray-600 text-sm bg-gray-100 rounded-[10px] px-3 py-1 min-h-[34px]">Since - 15 Jan 2025</span>
                                        </div>
                                        <div className="inline-flex flex-wrap gap-3 ml-auto">
                                            <span className="inline-flex items-center text-gray-600 text-sm bg-gray-100 rounded-[10px] px-3 py-1 min-h-[34px]">Expire On - 14 Jan 2026</span>
                                        </div>                                        
                                    </div>
                                    <div className="flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200">
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                1 Premium AI Agent
                                                <button className="inline-flex items-center gap-1 w-auto h-7 pl-2 pr-1 py-1 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:border-blue-500 text-sm self-center cursor-pointer" onClick={handleClick1}>Select 1 agent <img src="/images/icons/down-arrow.svg" alt="" className="h-5 w-auto"/>
                                                </button>
                                                <Menu anchorEl={anchorEl1} open={open1} onClose={handleClose1}>
                                                    <MenuItem>
                                                        <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                            <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                            <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                            
                                                            before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Inbound Lead Qualifier
                                                        </label>
                                                    </MenuItem>
                                                    <MenuItem>
                                                        <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                            <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                            <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                            
                                                            before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Outbound Prospecting Agent
                                                        </label>
                                                    </MenuItem>                                                    
                                                    <MenuItem>
                                                        <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                            <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                            <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                            
                                                            before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> LinkedIn Lead Researcher
                                                        </label>
                                                    </MenuItem>                                                    
                                                    <MenuItem>
                                                        <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                            <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                            <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                            
                                                            before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Lifecycle Nurture Agent for Post-Signup Email Automation
                                                        </label>
                                                    </MenuItem>                                                   
                                                    <MenuItem>
                                                        <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                            <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                            <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                            
                                                            before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Intercom Auto-Responder for AI-Driven Customer Support
                                                        </label>
                                                    </MenuItem>
                                                </Menu>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Access Integrations</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">6,000 Credits (Tasks ran)</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Basic support</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Knowledge Templates</div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap justify-between mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700">
                                        <button className="py-2 px-3 min-h-11 text-[#616161] font-semibold rounded-[8px] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80 transition cursor-pointer outline-none">Addon services</button>
                                        <button className="py-2 px-3 min-h-11 text-[#FF1A1A] font-semibold rounded-[8px] border-1 border-[#FF1A1A] hover:text-white hover:bg-[#FF1A1A] shadow-[0px_1px_2px_0px_rgba(255,26,26,1)] transition cursor-pointer outline-none">Stop Subscription</button>
                                    </div>                                    
                                </div>

                                <div className="wh-box">
                                    <h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">Pro</h3>
                                    <div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
                                        <span className="text-gray-900 dark:text-white text-[36px] leading-[38px]">$158.99 <small className="text-gray-500 dark:text-gray-300 text-[24px]">/month</small></span>                                      
                                    </div>
                                    <div className="flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200">
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-purple.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                3 Premium AI Agents
                                                <select name="" id="" className="w-auto h-7 px-2 py-1 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm self-center">
                                                    <option value="">Select 3 agent</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-purple.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Access Integrations</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-purple.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">45,000 Credits (Tasks ran)</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-purple.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Audit Logs & Reporting</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-purple.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Knowledge Templates</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                            <img src="/images/icons/check-icon-purple.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Premium support </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap justify-end mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700">                                        
                                        <button className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Buy Now</button>
                                    </div>                                    
                                </div>

                                <div className="wh-box">
                                    <h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">Business</h3>
                                    <div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
                                        <span className="text-gray-900 dark:text-white text-[36px] leading-[38px]">$286.99 <small className="text-gray-500 dark:text-gray-300 text-[24px]">/month</small></span>                                      
                                    </div>
                                    <div className="flex flex-wrap mb-3">
                                        <div className="inline-flex flex-wrap items-start gap-2 bg-brand-50 dark:bg-white/5 border-1 border-brand-200 dark:border-[var(--brand-500)]/40 p-0.75 pr-3 rounded-full text-brand-700 text-[12px] leading-[16px] font-medium">
                                            <span className="bg-white dark:bg-white/80 border-1 border-brand-200 px-1.5 py-0.5 rounded-full">Just for you</span>
                                            <span className="self-center">30% discount for annual signup</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200">
                                        <div className="flex items-start gap-3 p-2 w-[50%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                Unlimited Premium AI Agents
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[50%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Audit Logs &amp; Reporting</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[50%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">70,000 Credits</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[50%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Admin Controls</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[50%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Knowledge Templates</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[50%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">5 users (can add more at checkout)</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[50%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Access Integrations</div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-[50%]">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex flex-wrap">Dedicated support team</div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap justify-end mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700">                                        
                                        <button className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Buy Now</button>
                                    </div>                                    
                                </div>

                                <div className="wh-box">
                                    <h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">Custom Plan</h3>
                                    <div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
                                        <span className="text-gray-600 dark:text-gray-200 text-[16px] leading-[20px]">
                                            Flexible Pricing Options
                                        </span>                                      
                                    </div>
                                    <div className="flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200">
                                        <div className="flex items-start gap-3 p-2 w-full">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                Unlimited agent capacity
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-full">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                Personalized setup of intelligent agents tailored to your workflows
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-full">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                One-on-one support from a dedicated customer success expert
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-full">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                Assurance your workflows will meet expectations or we’ll make it right
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 p-2 w-full">
                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                Real-time assistance and hands-on onboarding
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700">                                        
                                        <button className="w-full py-2 px-3 min-h-11 text-[#616161] font-semibold rounded-[8px] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80 transition cursor-pointer outline-none">Speak with Sales</button>
                                    </div>                                    
                                </div>

                                {/* =================== */}
                                <div>
                                    <div className="mb-4">
                                        <span className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Full Name</span>
                                        <div className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-300 text-md">John Doe</div>
                                    </div>
                                    <div className="mb-4">
                                        <span className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Email <span className="text-brand-600">*</span></span>
                                        <div className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-300 text-md">
                                            <img src="/images/icons/email-icon.svg" alt="" className="w-5 h-auto"/>
                                            <span>olivia@untitledui.com</span>
                                        </div>
                                    </div>
                                    <span className="text-sm leading-[20px] text-black dark:text-white">Contact support to change your email address</span>
                                    <div className="w-full mt-6">
                                        <button className="py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Change Password</button>
                                    </div>

                                </div>

                            </div>



                        </div>
                    </div>                    
                </div>
            </div>

        </>
    );
};

export default Subscription;
