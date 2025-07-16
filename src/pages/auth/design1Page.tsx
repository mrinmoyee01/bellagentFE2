import { useState } from 'react';
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import { Dialog, DialogTitle, DialogContent, Select, MenuItem, LinearProgress, } from '@mui/material';

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

function createData(
    srNo: string,
    companyName: string,
    url: string,
) {
  return { srNo, companyName, url };
}

const rows = [
  createData( '01', 'Dummy Company Name 1', 'https:/dummyna...'),
  createData( '02', 'Dummy Company Name 2', 'https:/dummyna...'),
  createData( '03', 'Dummy Company Name 3', 'https:/dummyna...'),
  createData( '04', 'Dummy Company Name 4', 'https:/dummyna...'),
  createData( '05', 'Dummy Company Name 5', 'https:/dummyna...'),
  createData( '06', 'Dummy Company Name 6', 'https:/dummyna...'),
];


const options = [
    { value: 'hubspot', label: 'Hubspot', img: '/images/icons/hubspot.png' },
    { value: 'salesforce', label: 'Salesforce', img: '/images/icons/salesforce.png' },
    { value: 'zoho', label: 'Zoho', img: '/images/icons/zoho.png' },
];

const CanvasPage = ({ value, onChange }: any) => {
    const data = `{You are an AI assistant designed to evaluate inbound sales inquiries.

Please analyze the following message and determine the sender's intent, interest level, and tone. Based on the analysis, return a structured response with the following fields: 1. qualification_status: "qualified" or "unqualified" 2. confidence_score: an integer from 0 to 100, reflecting how confident you are in the qualification 3. summary: a 1–2 sentence summary of the sender's message and inferred intent Instructions: - - If the confidence_score is greater than or equal to 85, mark the lead as "qualified". - If the confidence_score is below 85, mark the lead as "unqualified". - Use your best judgment based on the content and tone of the message. Context: - Channel: {{channel_name}} - Sender ID: {{sender_id}} - Message: "{{message_content}}" [USER_CUSTOM_INSTRUCTIONS]  Return the output as a valid JSON object with the fields: qualification_status, confidence_score, and summary.}`;

    const data1 = `{My ideal customer will have budget greater than USD 30,000, is a cash buyer, and the lease ends within 6 months.}`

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

    const [aiQuickStartopen, aiQuickStartDialogOpen] = useState(false);
    const aiQuickStartDialogClose = () => aiQuickStartDialogOpen(false);

    const [successMsgopen, successMsgDialogOpen] = useState(false);
    const successMsgDialogClose = () => successMsgDialogOpen(false);

    const [chooseCRMopen, chooseCRMDialogOpen] = useState(false);
    const chooseCRMDialogClose = () => chooseCRMDialogOpen(false);
    
    const [googleSheetopen, googleSheetDialogOpen] = useState(false);
    const googleSheetDialogClose = () => googleSheetDialogOpen(false);
    
    const [pastLinkopen, pastLinkDialogOpen] = useState(false);
    const pastLinkDialogClose = () => pastLinkDialogOpen(false);

    const [connectCRMopen, connectCRMDialogOpen] = useState(false);
    const connectCRMDialogClose = () => connectCRMDialogOpen(false);

    const [manualEntryOpen, manualEntryDialogOpen] = useState(false);
    const manualEntryDialogClose = () => manualEntryDialogOpen(false);

    const [previewLeadsOpen, previewLeadsDialogOpen] = useState(false);
    const previewLeadsDialogClose = () => previewLeadsDialogOpen(false);

    const [linkedinOpen, linkedinDialogOpen] = useState(false);
    const linkedinDialogClose = () => linkedinDialogOpen(false);

    const [enrichLinkedinOpen, enrichLinkedinDialogOpen] = useState(false);
    const enrichLinkedinDialogClose = () => enrichLinkedinDialogOpen(false);

    const [documentUploadingOpen, documentUploadingDialogOpen] = useState(false);
    const documentUploadingDialogClose = () => documentUploadingDialogOpen(false);

    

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
                <div className="w-full max-h-screen overflow-auto px-8 pt-2 pb-8">
                    <div className="flex justify-end">
                        <ThemeSwitcher2 />
                    </div>
                    <div className="flex items-center  pb-5">
                        <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Template 3</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col h-full flex-1 w-full bg-[#F5F5F5] dark:bg-[#1e1e1e] px-8 pt-8 relative">
                        <div className="absolute z-0 top-0 left-0 w-full h-full bg-[url('/images/dot-bg.svg')] bg-repeat opacity-100 dark:opacity-20"></div>
                        <div className="flex justify-end relative z-1">
                            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none mr-2" onClick={() => googleSheetDialogOpen(true)}>Modals</button>
                            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none mr-2" onClick={() => manualEntryDialogOpen(true)}>Modal-2</button>
                            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Start Now</button>
                        </div>
                        <div className="flex flex-col h-full justify-center flex-1 items-center py-8 relative z-1">
                            <div className="flex flex-wrap w-full relative -mx-4">
                                <div className="absolute top-1/2 left-4 w-[calc(100%-32px)] h-0.25 bg-[#9747FF]"></div>
                                <div className="flex flex-col w-1/4 p-4">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Select Channel</h3>
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => whatsappDialogOpen(true)}>
                                                <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <div className="flex">
                                            WhatsApp
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col w-1/4 p-4">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Configure your AI Analyzer</h3>
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => configureDialogOpen(true)}>
                                                <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <div className="mt-1.25">
                                            <pre className="text-gray-500 dark:text-white text-sm font-normal overflow-hidden whitespace-nowrap text-ellipsis">{data}</pre>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col w-1/4 p-4">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => automateDialogOpen(true)}>
                                                <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <div className="pt-4 pb-2 flex items-center">
                                            <img src="/images/logo-1.jpg" alt="" className="w-10.25 h-auto" />
                                            <span className="text-gray-900 dark:text-white text-medium font-semibold pl-2">Automate CRM Record</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col w-1/4 p-4">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => qualifiedDialogOpen(true)}>
                                                <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Qualified lead conversion</h3>
                                        <div className="block text-gray-500 dark:text-white text-xs font-normal overflow-hidden whitespace-nowrap text-ellipsis mt-0.5">Hi, I am John, Please Schedule call...</div>
                                        <a href="" className="inline-flex text-brand-600 text-xs font-normal hover:underline">Calendly/dummylink.com</a>
                                    </div>
                                </div>

                            </div>
                        </div>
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
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={() => aiQuickStartDialogOpen(true)}>Submit</button>
                </DialogContent>
            </Dialog>

            {/* aiQuickStart */}
            <Dialog
                open={aiQuickStartopen}
                onClose={aiQuickStartDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '1344px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogContent>
                    <div className="flex justify-end">
                        <div className="inline-flex mr-3">
                            <select className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="">Select Industry</option>
                                <option value="">Real state</option>
                                <option value="">Health Care</option>
                                <option value="">IT Industry</option>
                            </select>
                        </div>
                        <button className="inline-flex items-center py-2 px-3 min-h-11 bg-brand-600 hover:bg-brand-400 text-sm text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Custom Chat Bot</button>
                    </div>
                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-4"></div>
                    {/* <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Questions</label>
                        <div contentEditable className="w-full h-30 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto">
                            <ul className="list-disc list-inside">
                                <li>What is your current budget range?</li>
                                <li>Are you a cash buyer or using financing?</li>
                                <li>When does your current lease end?</li>
                            </ul>
                        </div>
                    </div> */}
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Questions</label>
                        <div className="flex flex-wrap flex-col lg:flex-row w-full border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">                            
                            <div className="w-[calc(100%-24px)] lg:w-96 bg-gray-100 border-1 border-gray-300 rounded-[10px] px-6 py-4 m-3 lg:order-2">
                                <ul className="flex flex-col gap-1.5 text-gray-500 text-sm list-disc list-inside tracking-wide">
                                    <li>What is your current budget range?</li>
                                    <li>Are you a cash buyer or using financing?</li>
                                    <li>When does your current lease end?</li>
                                </ul>
                            </div>
                            <textarea
                                placeholder="type Here"
                                wrap="hard"
                                className="lg:flex-1 w-full h-35 px-4 py-2 resize-none border-0 outline-none lg:order-first">
                                What is your current budget range?
                                Are you a cash buyer or using financing?
                                When does your current lease end?
                            </textarea>
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">ICP</label>
                        <div contentEditable className="w-full h-11 px-4 py-2.5 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto">
                            {data1}
                        </div>
                    </div>

                    <div className="mb-4">
                        <span className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Train NLP</span>
                        <div className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-500 p-2.5 pb-3.5 rounded-[8px]">
                            <div className="mb-4 last:mb-0">
                                <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Positive</label>
                                <div contentEditable className="w-full h-24 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto">
                                    "Prioritize leads mentioning pricing."
                                </div>
                            </div>
                            <div className="mb-4 last:mb-0">
                                <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Negative </label>
                                <div contentEditable className="w-full h-24 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto">
                                    "Ignore messages that are greetings or casual inquiries."<br /><br />

                                    When the user inputs positive or negative scenarios, the system should validate and save these entries for use during lead analysis.
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center justify-center">
                        <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none min-w-90" onClick={aiQuickStartDialogClose}>Save</button>
                    </div>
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
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={() => {
                            automateRecordDialogOpen(true);
                            automateDialogClose();
                        }}
                    >Submit</button>
                </DialogContent>
            </Dialog>


            {/* AUTOMATE RECORD DIALOG */}
            {/* <Dialog 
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
            </Dialog> */}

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
                <DialogTitle>Automate CRM</DialogTitle>
                <DialogContent>
                    <div className="block mb-6">

                        <div className="flex gap-3 items-start py-3.5 border-b-1 border-b-gray-200 dark:border-b-gray-700">
                            <div className="inline-flex flex-wrap w-[60%]">
                                <span className="inline-flex flex-wrap align-start text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                    <span className="mr-1">Name (if available)</span>
                                    <span className="text-gray-500 dark:text-gray-300 font-normal break-all">http://localhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/design</span>
                                </span>
                            </div>
                            <div className="inline-flex w-[40%]">
                                <select className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Full Name</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start py-3.5 border-b-1 border-b-gray-200 dark:border-b-gray-700">
                            <div className="inline-flex w-[60%]">
                                <span className="inline-flex flex-wrap align-start text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                    <span className="mr-1">Qualification score</span>
                                    <span className="text-gray-500 dark:text-gray-300 font-normal">30</span>
                                </span>
                            </div>
                            <div className="inline-flex w-[40%]">
                                <select className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Qualification Score</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start py-3.5 border-b-1 border-b-gray-200 dark:border-b-gray-700">
                            <div className="inline-flex w-[60%]">
                                <span className="inline-flex flex-wrap align-start text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                    <span className="mr-1">Source channel</span>
                                    <span className="text-gray-500 dark:text-gray-300 font-normal">WhatsApp</span>
                                </span>
                            </div>
                            <div className="inline-flex w-[40%]">
                                <select className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Source Channel</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start py-3.5 border-b-1 border-b-gray-200 dark:border-b-gray-700">
                            <div className="inline-flex w-[60%]">
                                <span className="inline-flex flex-wrap align-start text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                    <span className="mr-1">Unique identifiers (email or phone)</span>
                                    <span className="text-gray-500 dark:text-gray-300 font-normal">+1 888 222 9999</span>
                                </span>
                            </div>
                            <div className="inline-flex w-[40%]">
                                <select className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Phone Number</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start py-3.5 border-b-1 border-b-gray-200 dark:border-b-gray-700">
                            <div className="inline-flex w-[60%]">
                                <span className="inline-flex flex-wrap align-start text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                    <span className="mr-1">Summary of the lead's message</span>
                                    <span className="text-gray-500 dark:text-gray-300 font-normal break-all">http://localhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/designlocalhost:5173/auth/design</span>
                                </span>
                            </div>
                            <div className="inline-flex w-[40%]">
                                <select className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Lead’s Message</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                            onClick={() => {
                                chooseCRMDialogOpen(true);
                                automateRecordDialogClose();
                            }}
                        >Submit</button>
                    </div>
                </DialogContent>
            </Dialog>
            {/* onClick={() => successMsgDialogOpen(true)} */}

            {/* CHOOSE CRM DIALOG */}
            <Dialog
                open={chooseCRMopen}
                onClose={chooseCRMDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '338px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>Choose CRM</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">CRM</label>
                        <div className="select-option-img">
                            <Select value={value} onChange={onChange} renderValue={(val) => {
                                const selected: any = options.find(o => o.value === val);
                                return (
                                    <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-white font-medium h-full">
                                        <img
                                            src={selected.img}
                                            alt={selected.label}
                                            className="w-5 h-auto"
                                        />
                                        {selected.label}
                                    </div>
                                );
                            }}>
                                {options.map(opt => (
                                    <MenuItem key={opt.value} value={opt.value} className="flex items-center gap-2 !text-sm text-gray-700 dark:text-white font-medium !px-4 !py-2.5">
                                        <img src={opt.img} alt={opt.label} className="w-5 h-auto" />
                                        {opt.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={() => {
                            successMsgDialogOpen(true);
                            chooseCRMDialogClose();
                        }}>Submit</button>
                </DialogContent>
            </Dialog>


            {/* SUCCESSFULLY DEPLOYED  */}
            <Dialog
                open={successMsgopen}
                onClose={successMsgDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '504px',
                        borderRadius: '10px',
                    }
                }}
            >
                <DialogContent>
                    <div className="flex justify-center">
                        <div className="py-6 max-w-90">
                            <div className="flex justify-center">
                                <img src="/images/icons/tick-star-icon.svg" alt="" className="w-12.5 h-auto" />
                            </div>
                            <h2 className="text-gray-900 dark:text-white text-lg text-center font-semibold mt-3">Successfully Deployed</h2>
                            <span className="block w-full text-gray-600 dark:text-gray-200 text-sm !leading-7 text-center font-sm mt-4">It was in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more  with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.</span>
                            <div className="flex justify-center mt-8">
                                <button
                                    type="submit"
                                    className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={successMsgDialogClose}>Continue</button>
                            </div>
                        </div>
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
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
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

            {/* Upload Google Sheet DIALOG */}
            <Dialog
                open={googleSheetopen}
                onClose={googleSheetDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '598px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>Upload Google Sheet</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label htmlFor="" className="flex justify-center items-center min-h-32 rounded rounded-[10px] overflow-hidden cursor-pointer border-2 border-brand-600 border-dashed relative w-full transition duration-300">
                            <input type="file"
                                accept="image/*"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="flex flex-col items-center">
                                <span className="inline-flex justify-center items-center w-11.5 h-11.5 flex items-center justify-center pointer-events-none bg-brand-600 rounded-full">
                                    <img src="/images/icons/upload-file-icon.svg" alt="" className="w-6 h-auto" />
                                </span>
                                <span className="text-sm text-gray-600 dark:text-gray-200 font-semibold mt-3">Upload Document</span>
                                <span className="text-[9px] text-gray-500 dark:text-gray-200 font-normal mt-1">(Maximum up to 5MB)</span>
                            </div>
                        </label>
                    </div>
                    <div className="flex gap-4 items-center mb-6">
                        <div className="w-1/2">
                            <button
                                type="submit"
                                className="w-full max-w-73 py-2 px-4 min-h-8 bg-[#E5DDFF] hover:bg-[#d7caff] [&.active]:bg-[var(--brand-600)] text-brand-600 [&.active]:text-white rounded-[8px] text-[11px] font-medium transition duration-300 cursor-pointer outline-none" 
                                onClick={() => {
                                    pastLinkDialogOpen(true);
                                    googleSheetDialogClose();
                                }}>Add all to prompt</button>                       
                        </div>
                        <div className="w-1/2">
                            <button
                                type="submit"
                                className="w-full max-w-73 py-2 px-4 min-h-8 bg-[#E5DDFF] hover:bg-[#d7caff] [&.active]:bg-[var(--brand-600)] text-brand-600 [&.active]:text-white rounded-[8px] text-[11px] font-medium transition duration-300 cursor-pointer outline-none active" 
                                onClick={() => {
                                    pastLinkDialogOpen(true);
                                    googleSheetDialogClose();
                                }}>Allow agent to search</button>
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>
                        <textarea placeholder="Enter your email" 
                            className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none">
                                You are an AI assistant that helps clean and prepare raw company data for enrichment. You will receive input data in the form of a spreadsheet or contact list. Your job is to: 1. Extract required field: "Company Name" 2. Normalize capitalization and spacing 3. Remove rows where "Company Name" is missing or empty 4. Deduplicate records using Company Name case-insensitive match 5. Ignore all extra columns Return only the cleaned list of valid company names
                        </textarea>
                    </div>
                    <div className="flex gap-4 items-center">
                        <div className="w-1/2">
                            <span className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer" onClick={googleSheetDialogClose} >Cancel</span>                        
                        </div>
                        <div className="w-1/2">
                            <button
                                type="submit"
                                className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] font-medium transition duration-300 cursor-pointer outline-none" 
                                onClick={() => {
                                    pastLinkDialogOpen(true);
                                    googleSheetDialogClose();
                                }}>Allow agent to search</button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            
            {/* Past a Link DIALOG */}
            <Dialog
                open={pastLinkopen}
                onClose={pastLinkDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '598px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>Past a Link</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Link</label>
                        <div>
                            <input
                                name=""
                                type="text"
                                placeholder="Past Link"
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                            appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>
                        <textarea placeholder="Enter your email" 
                            className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none">
                                You are an AI assistant that helps clean and prepare raw company data for enrichment. You will receive input data in the form of a spreadsheet or contact list. Your job is to: 1. Extract required field: "Company Name" 2. Normalize capitalization and spacing 3. Remove rows where "Company Name" is missing or empty 4. Deduplicate records using Company Name case-insensitive match 5. Ignore all extra columns Return only the cleaned list of valid company names
                        </textarea>
                    </div>
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" 
                            onClick={() => {
                                connectCRMDialogOpen(true);
                                pastLinkDialogClose();
                            }}
                            >Submit</button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Connect a CRM  DIALOG */}
            <Dialog
                open={connectCRMopen}
                onClose={connectCRMDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '598px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>Connect a CRM</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">CRM</label>
                        <div>
                            <select
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Hubspot</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" 
                            onClick={() => {
                                automateDialogOpen(true);
                                connectCRMDialogClose();
                            }}
                            >Submit</button>
                    </div>
                </DialogContent>
            </Dialog>

            
            {/* Manual Entry  DIALOG */}
            <Dialog
                open={manualEntryOpen}
                onClose={manualEntryDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '598px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>Manual Entry</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Company Name</label>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <input
                                    name=""
                                    type="text"
                                    placeholder="Company Name"
                                    className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                                appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                            </div>
                            <button
                                type="submit"
                                className="w-auto sm:min-w-25 py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Add</button>
                        </div>
                    </div>
                    <div className="mb-4 relative">
                        <input
                            name=""
                            type="text"
                            placeholder="Dummy Company Name 1"
                            className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                        appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                        <button className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
                            <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto"/>
                        </button>
                    </div>
                    <div className="mb-4 relative">
                        <input
                            name=""
                            type="text"
                            placeholder="Dummy Company Name 2"
                            className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                        appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                        <button className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
                            <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto"/>
                        </button>
                    </div>
                    <div className="mb-4 relative">
                        <input
                            name=""
                            type="text"
                            placeholder="Dummy Company Name 3"
                            className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                        appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                        <button className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
                            <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto"/>
                        </button>
                    </div>
                    <div className="mb-4 relative">
                        <input
                            name=""
                            type="text"
                            placeholder="Dummy Company Name 4"
                            className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 

                        appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                        <button className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
                            <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto"/>
                        </button>
                    </div>
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" 
                            onClick={() => {
                                previewLeadsDialogOpen(true);
                                manualEntryDialogClose();
                            }}
                            >Save</button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Preview Leads DIALOG */}
            <Dialog
                open={previewLeadsOpen}
                onClose={previewLeadsDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '598px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>
                    <div className="flex justify-center relative px-12">
                        Preview Leads
                        <button type="button"
                            className="w-auto py-2 px-2 min-h-9.5 min-w-9.5 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none inline-flex justify-center items-center absolute top-0; right-0">
                                <img src="/images/icons/link-icon.svg" alt="" className="w-5.5 h-auto"/>
                        </button>
                    </div>
                </DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                <TableRow>
                                    <TableCell>Sr No.</TableCell>
                                    <TableCell>Company Name</TableCell>
                                    <TableCell>URL</TableCell>
                                </TableRow>
                                </TableHead>
                                <TableBody>
                                {rows.map((row) => (
                                    <TableRow
                                    key={row.srNo}
                                    >
                                        <TableCell>
                                            {row.srNo}
                                        </TableCell>
                                        <TableCell>{row.companyName}</TableCell>                                        
                                        <TableCell>
                                            <a href="" className="text-brand-600 hover:underline">{row.url}</a>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </div>
                    
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" 
                            onClick={() => {
                                linkedinDialogOpen(true);
                                previewLeadsDialogClose();
                            }}
                            >Save</button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Enrich With LinkedIn Insights DIALOG */}
            <Dialog
                open={linkedinOpen}
                onClose={linkedinDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '984px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>Enrich With LinkedIn Insights</DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Process</label>
                        <textarea placeholder="Enter your email" 
                            className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-gray-200 dark:bg-neutral-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none">
                                Goal: Retrieve company size, industry, and executive leadership team, LinkedIn Bio from prospect list.
                        </textarea>
                    </div>
                    
                    
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" 
                            onClick={() => {
                                enrichLinkedinDialogOpen(true);
                                linkedinDialogClose();
                            }}
                            >Save</button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Enrich With LinkedIn Insights DIALOG */}
            <Dialog
                open={enrichLinkedinOpen}
                onClose={enrichLinkedinDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '1208px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogTitle>
                    <div className="flex justify-center relative px-12">
                        Enrich With LinkedIn Insights
                        <button type="button"
                            className="w-auto py-2 px-2 min-h-9.5 min-w-9.5 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none inline-flex justify-center items-center absolute top-0; right-0">
                                <img src="/images/icons/link-icon.svg" alt="" className="w-5.5 h-auto"/>
                        </button>
                    </div>
                </DialogTitle>
                <DialogContent>
                    <div className="mb-4">
                        <TableContainer>
                            <Table>
                                <TableHead>
                                <TableRow>
                                    <TableCell>Sr No.</TableCell>
                                    <TableCell>Company Name</TableCell>
                                    <TableCell>Company Size</TableCell>
                                    <TableCell>Industry</TableCell>
                                    <TableCell>Executive Team Member Names &amp; Titles</TableCell>
                                    <TableCell>LinkedIn Bio of the Company</TableCell>                                    
                                </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow>
                                        <TableCell>01</TableCell>
                                        <TableCell>Company Name 1</TableCell>
                                        <TableCell>500+</TableCell>
                                        <TableCell>SaaS / Technology</TableCell>
                                        <TableCell>
                                            - John Doe, CEO<br/>
                                            - Jane Smith, CTO<br/>
                                            - Adam Clark, CFO
                                        </TableCell>
                                        <TableCell>CloudNova builds scalable SaaS tools for modern enterprises, focused on automation, productivity, and collaboration.</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>02</TableCell>
                                        <TableCell>Company Name 1</TableCell>
                                        <TableCell>500+</TableCell>
                                        <TableCell>SaaS / Technology</TableCell>
                                        <TableCell>
                                            - John Doe, CEO<br/>
                                            - Jane Smith, CTO<br/>
                                            - Adam Clark, CFO
                                        </TableCell>
                                        <TableCell>CloudNova builds scalable SaaS tools for modern enterprises, focused on automation, productivity, and collaboration.</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>03</TableCell>
                                        <TableCell>Company Name 1</TableCell>
                                        <TableCell>500+</TableCell>
                                        <TableCell>SaaS / Technology</TableCell>
                                        <TableCell>
                                            - John Doe, CEO<br/>
                                            - Jane Smith, CTO<br/>
                                            - Adam Clark, CFO
                                        </TableCell>
                                        <TableCell>CloudNova builds scalable SaaS tools for modern enterprises, focused on automation, productivity, and collaboration.</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>04</TableCell>
                                        <TableCell>Company Name 1</TableCell>
                                        <TableCell>500+</TableCell>
                                        <TableCell>SaaS / Technology</TableCell>
                                        <TableCell>
                                            - John Doe, CEO<br/>
                                            - Jane Smith, CTO<br/>
                                            - Adam Clark, CFO
                                        </TableCell>
                                        <TableCell>CloudNova builds scalable SaaS tools for modern enterprises, focused on automation, productivity, and collaboration.</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </div>

                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" 
                            onClick={() => {
                                documentUploadingDialogOpen(true);
                                enrichLinkedinDialogClose();
                            }}
                            >Save</button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Document Uploading  DIALOG */}
            <Dialog
                open={documentUploadingOpen}
                onClose={documentUploadingDialogClose}
                PaperProps={{
                    sx: {
                        width: '100%',
                        maxWidth: '980px',
                        borderRadius: '10px',
                    },
                }}
            >
                <DialogContent>
                    <div className="flex justify-center pt-6 pb-10">
                        <div className="w-193 max-w-full">
                            <div className="flex flex-col items-center">
                                <span className="flex justify-center items-center bg-[#E5DDFF] w-24 md:w-31 h-24 md:h-31 rounded-full">
                                    <img src="/images/icons/sand-clock-icon.svg" alt="" className="block max-w-12 md:max-w-14 h-auto"/>
                                </span>
                                <div className="w-164 max-w-full mt-10">
                                    <span className="block text-[#8E8E8E] dark:text-gray-300 text-xs font-regular mb-2">Documentname.PDF <span className="font-semibold text-black dark:text-white">72%</span></span>
                                    <LinearProgress 
                                        variant="determinate"
                                        value={Number(50)}
                                        className="
                                            !h-1.75
                                            rounded-full
                                            !bg-[#EDEDED]
                                            [&>.MuiLinearProgress-bar]:rounded-full 
                                            [&>.MuiLinearProgress-bar]:!bg-[#602CFB]
                                        "
                                    />
                                </div>
                            </div>
                            <h2 className="text-gray-900 dark:text-gray-100 text-[22px] md:text-[28px] font-semibold text-center mt-8">Document Uploading Please Weight!</h2>
                            <span className="block text-sm text-[#8E8E8E] dark:text-gray-200 text-center mt-3">Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged.</span>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>


            {/* <div className="mb-4">
                <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Questions</label>
                <div className="flex flex-wrap flex-col lg:flex-row w-full border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">                            
                    <div className="w-[calc(100%-24px)] lg:w-96 bg-gray-100 border-1 border-gray-300 rounded-[10px] px-6 py-4 m-3 lg:order-2">
                        <ul className="flex flex-col gap-1.5 text-gray-500 text-sm list-disc list-inside tracking-wide">
                            <li>What is your current budget range?</li>
                            <li>Are you a cash buyer or using financing?</li>
                            <li>When does your current lease end?</li>
                        </ul>
                    </div>
                    <textarea
                        placeholder="type Here"
                        wrap="hard"
                        className="lg:flex-1 w-full h-35 px-4 py-2 resize-none border-0 outline-none lg:order-first">
                        What is your current budget range?
                        Are you a cash buyer or using financing?
                        When does your current lease end?
                    </textarea>
                </div>
            </div> */}

        </>
    );
};

export default CanvasPage;
