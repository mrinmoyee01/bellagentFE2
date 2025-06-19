import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";

const CanvasPage = () => {

    const data = `{You are an AI assistant designed to evaluate inbound sales inquiries.
Please analyze the following message and determine the sender's intent, interest level, and tone. Based on the analysis, return a structured response with the following fields: 1. qualification_status: "qualified" or "unqualified" 2. confidence_score: an integer from 0 to 100, reflecting how confident you are in the qualification 3. summary: a 1–2 sentence summary of the sender's message and inferred intent Instructions: - - If the confidence_score is greater than or equal to 85, mark the lead as "qualified". - If the confidence_score is below 85, mark the lead as "unqualified". - Use your best judgment based on the content and tone of the message. Context: - Channel: {{channel_name}} - Sender ID: {{sender_id}} - Message: "{{message_content}}" [USER_CUSTOM_INSTRUCTIONS]  Return the output as a valid JSON object with the fields: qualification_status, confidence_score, and summary.}`;

    return (
        <>
            <div className="flex">

                {/* LEFT PANEL */}
                <div className="flex flex-col left-0 z-50 py-3 px-4 border-r-1 border-r-gray-200 overflow-y-auto overflow-x-hidden top-0 min-h-screen w-85">
                    <div className="block pb-3">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img src="../images/bellagent-logo.png" alt="" className="max-w-[140px]"/>
                        </a>
                        <div className="block w-full relative mt-3">
                            <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                                <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5" />
                            </button>
                            <input type="text" className="w-full h-10 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11 shadow-xs" placeholder="Search" />
                        </div>
                    </div>

                    {/* MENU */}
                    <div className="block flex-1">
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100">
                            <img src="../images/icons/dashboard-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Dashboard</span>
                        </a>
                        
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100">
                            <img src="../images/icons/ai-agent-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">My AI Agents</span>
                        </a>
                        
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100">
                            <img src="../images/icons/template-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Template Management</span>
                        </a>
                        
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100">
                            <img src="../images/icons/pie-chart-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Roles</span>
                        </a>
                        
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100">
                            <img src="../images/icons/users-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Users</span>
                        </a>
                    </div>

                    <div className="block mt-auto pt-3">
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100">
                            <img src="../images/icons/settings-icon.svg" className="inline-block w-5"/>
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Settings</span>
                        </a>

                        <div className="flex items-center border border-gray-200 rounded rounded-[12px] p-3 mt-4">
                            <div className="d-inline-block relative min-w-10 h-10">
                                <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                    <img src="../images/dummy/user-1.jpg" alt="" className="w-full h-full object-cover object-top object-center"/>
                                </div>
                                <span className="w-3.5 h-3.5 bg-success-500 rounded rounded-full border-2 border-white absolute -bottom-[2px] -right-[2px]"></span>
                            </div>
                            <div className="flex w-full flex-nowrap items-start">
                                <div className="inline-flex flex-col pl-2 pr-2">
                                    <span className="text-gray-900 text-sm font-semibold">Olivia Rhye</span>
                                    <span className="text-gray-600 text-sm">olivia@untitledui.com</span>
                                </div>
                                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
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
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Template 3</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col h-full flex-1 w-full bg-[url('../images/dot-bg.svg')] bg-repeat px-8 pt-8">
                        <div className="flex justify-end">
                            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Start Now</button>
                        </div>
                        <div className="flex flex-col h-full justify-center flex-1 items-center py-8">
                            <div className="flex flex-wrap w-full gap-6">
                                <div className="flex flex-col w-[calc(25%-24px)]">                                    
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Select Channel</h3>
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600">
                                                <img src="../images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <div className="flex">
                                            WhatsApp
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col w-[calc(25%-24px)]">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Configure your AI Analyzer</h3>
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600">
                                                <img src="../images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <div className="mt-1.25">
                                            <pre className="text-gray-500 dark:text-white text-sm font-normal overflow-hidden whitespace-nowrap text-ellipsis">{data}</pre>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex flex-col w-[calc(25%-24px)]">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600">
                                                <img src="../images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <div className="pt-4 pb-2 flex items-center">
                                            <img src="/images/logo-1.jpg" alt="" className="w-10.25 h-auto"/>
                                            <span className="text-gray-900 dark:text-white text-medium font-semibold pl-2">Automate CRM Record</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col w-[calc(25%-24px)]">                                    
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600">
                                                <img src="../images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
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
        </>
    );
};

export default CanvasPage;
