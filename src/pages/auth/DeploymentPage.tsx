import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import {
  Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, Button
} from '@mui/material';
import React, { useState } from 'react';

const DeploymentPage = () => {
    const data = `{<scrip
src=”https://buildmaas/wijdch/agent_123.js”>
</script>}`;


    return (
        <>
            <div className="flex">

                {/* LEFT PANEL */}
                <div className="flex flex-col left-0 z-50 py-5 px-4 border-r-1 border-r-gray-200 dark:border-r-gray-700 overflow-y-auto overflow-x-hidden top-0 min-h-screen w-85">
                    <div className="block pb-3">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden"/>
                            <img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block"/>
                        
                        </a>
                        <div className="block w-full relative mt-3">
                            <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                                <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert" />
                            </button>
                            <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11 shadow-xs" placeholder="Search" />
                        </div>
                    </div>

                    {/* MENU */}
                    <div className="block flex-1">
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="../images/icons/dashboard-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Dashboard</span>
                        </a>
                        
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="../images/icons/ai-agent-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">My AI Agents</span>
                        </a>
                        
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="../images/icons/template-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Template Management</span>
                        </a>
                        
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="../images/icons/pie-chart-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Roles</span>
                        </a>
                        
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="../images/icons/users-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Users</span>
                        </a>
                    </div>

                    <div className="block mt-auto pt-3">
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="../images/icons/settings-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Settings</span>
                        </a>

                        <div className="flex items-center border border-gray-200 dark:border-gray-500 rounded rounded-[12px] p-3 mt-4">
                            <div className="d-inline-block relative min-w-10 h-10">
                                <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                    <img src="../images/dummy/user-1.jpg" alt="" className="w-full h-full object-cover object-top object-center"/>
                                </div>
                                <span className="w-3.5 h-3.5 bg-success-500 rounded rounded-full border-2 border-white absolute -bottom-[2px] -right-[2px]"></span>
                            </div>
                            <div className="flex w-full flex-nowrap items-start">
                                <div className="inline-flex flex-col pl-2 pr-2">
                                    <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold">Olivia Rhye</span>
                                    <span className="text-gray-600 dark:text-gray-400 text-sm">olivia@untitledui.com</span>
                                </div>
                                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                    <img src="../images/icons/up-down-arrow.svg" alt="" className="w-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
                
                {/* RIGHT PANEL */}
                <div className="w-full max-h-screen overflow-auto px-8 pt-2 pb-8">
                    <div className="flex justify-end">
                        <ThemeSwitcher2 />
                    </div>
                    <div className="flex items-center border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
                        <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex items-start justify-center border-b-1 border-b-gray-200 dark:border-b-gray-700 py-5 gap-4">
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-700 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-700 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-700 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Deployment</button>                        
                    </div>
                    <div className="flex gap-8 mt-8">
                        <div className="flex flex-col basis-1/2 border border-gray-400 rounded rounded-2.5 p-6">
                            <h2 className="flex items-start text-gray-900 dark:text-white text-md font-semibold mb-2.5">
                                <img src="/images/icons/chat-widget-icon.svg" alt="" className="w-5 h-auto mr-2 mt-0.5"/>
                                <span>Chat Widget</span>
                            </h2>
                            <div className="mb-4">
                                <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Add a chat  widget to your website that opens in the corner</label>                        
                                <div>
                                    <div className="w-full h-24 overflow-auto px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <pre className="text-gray-500 dark:text-gray-200 text-sm font-normal !leading-[24px] whitespace-pre-wrap">{data}</pre>
                                    </div>
                                </div>
                            </div>
                            <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none mt-auto">Copy Code (Available After Creation)</button>
                        </div>

                        <div className="flex flex-col basis-1/2 border border-gray-400 rounded rounded-2.5 p-6">
                            <h2 className="flex items-start text-gray-900 dark:text-white text-md font-semibold mb-2.5">
                                <img src="/images/icons/chat-widget-icon.svg" alt="" className="w-5 h-auto mr-2 mt-0.5"/>
                                <span>Share Link</span>
                            </h2>
                            <div className="mb-4">
                                <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Share this link for users to chat with your agent</label>                        
                                <div>
                                    <input
                                    name=""
                                    type="text"
                                    placeholder="Enter link"
                                    value="https://buildmaas/wijdch/agent_123.js”"
                                    className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                                </div>
                            </div>
                            <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none mt-auto">Copy Link (Available After Creation)</button>
                        </div>
                    </div>

                    <div className="flex justify-between gap-4 mt-8">
                        <button 
                        type="button"
                        className="py-2 px-3 min-h-11 min-w-30 border border-gray-400 text-gray-600 font-semibold hover:bg-gray-300 hover:border-gray-300 hover:text-gray-800 dark:text-gray-400 rounded-[8px] transition cursor-pointer outline-none">Back</button>
                        <button 
                        type="button"
                        className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Create Agent</button>
                    </div>                    
                </div>
            </div>
            
        </>
    );
};

export default DeploymentPage;
