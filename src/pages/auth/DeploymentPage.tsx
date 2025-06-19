import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import {
  Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, Button
} from '@mui/material';
import React, { useState } from 'react';

const DeploymentPage = () => {
    const data = `{You are an AI assistant designed to evaluate inbound sales inquiries.

Please analyze the following message and determine the sender's intent, interest level, and tone. Based on the analysis, return a structured response with the following fields: 1. qualification_status: "qualified" or "unqualified" 2. confidence_score: an integer from 0 to 100, reflecting how confident you are in the qualification 3. summary: a 1–2 sentence summary of the sender's message and inferred intent Instructions: - - If the confidence_score is greater than or equal to 85, mark the lead as "qualified". - If the confidence_score is below 85, mark the lead as "unqualified". - Use your best judgment based on the content and tone of the message. Context: - Channel: {{channel_name}} - Sender ID: {{sender_id}} - Message: "{{message_content}}" [USER_CUSTOM_INSTRUCTIONS]  Return the output as a valid JSON object with the fields: qualification_status, confidence_score, and summary.}`;

    const [open, whatsappDialogOpen] = useState(false);
    const whatsappDialogClose = () => whatsappDialogOpen(false);
    
    const [configureopen, configureDialogOpen] = useState(false);
    const configureDialogClose = () => configureDialogOpen(false);

    const [automateopen, automateDialogOpen] = useState(false);
    const automateDialogClose = () => automateDialogOpen(false);

    const [automateRecordopen, automateRecordDialogOpen] = useState(false);
    const automateRecordDialogClose = () => automateRecordDialogOpen(false);

    const [qualifiedopen, qualifiedDialogOpen] = useState(false);
    const qualifiedDialogClose = () => qualifiedDialogOpen(false);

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
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Start creating AI Agents</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex items-start justify-center border-b-1 border-b-gray-200 py-5 gap-4">
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Deployment</button>                        
                    </div>
                    <div className="flex gap-8 mt-8">
                        <div className="basis-1/2 border border-gray-400 rounded rounded-2.5 p-6">
                            
                        </div>
                        <div className="basis-1/2">Child 2</div>
                    </div>
                    
                </div>
            </div>


            {/* WHATSAPP DIALOG */}
            <Dialog 
                open={open}
                onClose={whatsappDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '328px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>WhatsApp Login</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Enter Phone number</label>
                        <div>
                            <input
                            name=""
                            type="number"
                            placeholder="+1  000 000 0000"
                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                            appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={whatsappDialogClose}>Submit</button>
                </DialogContent>
            </Dialog>

            
            {/* Configure DIALOG */}
            <Dialog 
                open={configureopen}
                onClose={configureDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '984px',
                        borderRadius: '10px',
                    }
                }}
            >
                <DialogTitle>Configure your AI Analyzer</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>
                        <div>
                            <div className="w-full h-86 overflow-auto px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <pre className="text-gray-500 dark:text-gray-200 text-sm font-normal !leading-[24px] whitespace-pre-wrap">{data}</pre>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-center">
                        <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={configureDialogClose}>Submit</button>
                    </div>
                </DialogContent>
            </Dialog>

            
            {/* AUTOMATE DIALOG */}
            <Dialog 
                open={automateopen}
                onClose={automateDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '328px',
                        borderRadius: '10px',
                    }
                }}
            >
                <DialogTitle>Automate CRM Record</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Enter Email Address </label>
                        <div>
                            <input
                            name=""
                            type="text"
                            placeholder="Email"
                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={() => automateRecordDialogOpen(true)} >Submit</button>
                </DialogContent>
            </Dialog>

            
            {/* AUTOMATE RECORD DIALOG */}
            <Dialog 
                open={automateRecordopen}
                onClose={automateRecordDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '784px',
                        borderRadius: '10px',
                    }
                }}
            >
                <DialogTitle>CRM record leads will have Data Fields</DialogTitle>
                <DialogContent>
                    <div className="border-t border-b border-solid border-gray-300 py-8 mb-5">
                        <div className="flex flex-wrap -mx-3">
                            <div className="flex flex-wrap p-3 w-1/3">
                                <span className="text-gray-700 dark:text-gray-200 text-sm !leading-[21px] font-semibold py-1.5 pr-2">Name (if available)</span>
                                <span className="text-gray-700 dark:text-gray-200 text-md !leading-[21px] py-1.5">John Doe</span>
                            </div>
                            <div className="flex flex-wrap p-3 w-2/3">
                                <span className="text-gray-700 dark:text-gray-200 text-sm !leading-[21px] font-semibold py-1.5 pr-2">Source channel</span>
                                <span className="text-gray-700 dark:text-gray-300 text-md !leading-[21px] py-1.5">WhatsApp</span>
                            </div>
                            <div className="flex flex-wrap p-3 w-1/3">
                                <span className="text-gray-700 dark:text-gray-200 text-sm !leading-[21px] font-semibold py-1.5 pr-2">Qualification score</span>
                                <span className="text-gray-700 dark:text-gray-300 text-md !leading-[21px] py-1.5">30</span>
                            </div>
                            <div className="flex flex-wrap p-3 w-2/3">
                                <span className="text-gray-700 dark:text-gray-200 text-sm !leading-[21px] font-semibold py-1.5 pr-2">Unique identifiers (email or phone)</span>
                                <span className="text-gray-700 dark:text-gray-300 text-md !leading-[21px] py-1.5">+1 888 222 9999</span>
                            </div>
                            <div className="flex flex-wrap p-3 w-full">
                                <span className="text-gray-700 dark:text-gray-200 text-sm !leading-[21px] font-semibold py-1.5 pr-2">Summary of the lead's message</span>
                                <span className="text-gray-700 dark:text-gray-300 text-md !leading-[21px]">It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-center">
                        <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={configureDialogClose}>Submit</button>
                    </div>
                </DialogContent>
            </Dialog>


            
            {/* QUALIFIED DIALOG */}
            <Dialog 
                open={qualifiedopen}
                onClose={qualifiedDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '506px',
                        borderRadius: '10px',
                    }
                }}
            >
                <DialogTitle>Qualified lead conversion</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Link</label>
                        <div>
                            <input
                            name=""
                            type="text"
                            placeholder="Enter link"
                            value="Calendly/dummylink.com"
                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Note</label>
                        <div>
                            <div className="w-full h-30 overflow-auto px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <pre className="text-gray-500 dark:text-gray-200 text-sm font-normal !leading-[24px] whitespace-pre-wrap">{data}</pre>
                            </div>
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={whatsappDialogClose}>Submit</button>
                </DialogContent>
            </Dialog>
            
        </>
    );
};

export default DeploymentPage;
