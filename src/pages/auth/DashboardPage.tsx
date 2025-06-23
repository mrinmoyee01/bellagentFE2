const DashboardPage = () => {

    return (
        <>
            <div className="flex">

                {/* LEFT PANEL */}
                <div className="flex flex-col left-0 z-50 py-5 px-4 border-r-1 border-r-gray-200 dark:border-r-gray-700 overflow-y-auto overflow-x-hidden top-0 h-screen w-85">
                    <div className="block pb-3">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden"/>
                            <img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block"/>
                        
                        </a>
                        <div className="block w-full relative mt-3">
                            <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                                <img src="../images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert" />
                            </button>
                            <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11 shadow-xs" placeholder="Search" />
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
                            <div className="flex w-full flex-nowrap items-start max-w-[calc(100%-40px)]">
                                <div className="inline-flex flex-col pl-2 pr-2 max-w-[calc(100%-16px)]">
                                    <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold">Olivia Rhye</span>
                                    <span className="text-gray-600 dark:text-gray-400 text-sm overflow-hidden whitespace-nowrap text-ellipsis">olivia@untitledui.com</span>
                                </div>
                                <button className="flex items-center justify-center p-0 w-6 h-6 min-w-6 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                    <img src="../images/icons/up-down-arrow.svg" alt="" className="w-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
                
                {/* RIGHT PANEL */}
                <div className="w-full max-h-screen overflow-auto px-8 py-8">
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Start creating AI Agents</h2>
                        <div className="ml-auto">
                            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">+ New Agent</button>
                        </div>
                    </div>

                    <div className="pt-8">
                        <div className="flex flex-wrap -m-4">  
                            <div className="flex flex-col w-1/3 p-4">
                                <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5.5">
                                    <div className="flex items-center">
                                        <div className="d-inline-block relative min-w-10.5 h-10.5">
                                            <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                                <img src="../images/dummy/user-2.png" alt="" className="w-full h-full object-cover object-top object-center"/>
                                            </div>
                                        </div>
                                        <div className="flex w-full flex-nowrap items-start">
                                            <div className="inline-flex flex-col pl-2 pr-2 gap-1">
                                                <span className="text-gray-900 text-lg font-semibold">Olivia Rhye</span>
                                                <span className="text-gray-600 text-sm">olivia@untitledui.com</span>
                                            </div>
                                            <div className="inline-flex ml-auto relative">
                                                <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                                                    <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                                                </button>
                                                <div className="min-w-21 bg-white rounded rounded-[10px] shadow-lg absolute top-0 right-0">
                                                    <div className="">
                                                        <button className="flex w-full items-center text-xs text-gray-600 px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px]">
                                                        <img src="../images/icons/edit-icon.svg" alt="" className="w-3.5 mr-1.5"/>
                                                            <span>Edit</span>
                                                        </button>
                                                        <button className="flex w-full items-center text-xs text-gray-600 px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px]">
                                                            <img src="../images/icons/preview-icon.svg" alt="" className="w-3.5 mr-1.5"/>
                                                            <span>Preview</span>
                                                        </button>
                                                        <button className="flex w-full items-center text-xs text-[#FF1A1A] px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px]">
                                                            <img src="../images/icons/delete-icon.svg" alt="" className="w-3.5 mr-1.5"/>
                                                            <span>Delete</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2 mt-4">
                                        <span className="text-gray-600 text-sm bg-gray-100 rounded rounded-[20px] px-3 py-2.5">Inbound Lead Qualifier</span>
                                    </div>
                                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col w-1/3 p-4">
                                <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5.5">
                                    <div className="flex items-center">
                                        <div className="d-inline-block relative min-w-10.5 h-10.5">
                                            <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                                <img src="../images/dummy/user-2.png" alt="" className="w-full h-full object-cover object-top object-center"/>
                                            </div>
                                        </div>
                                        <div className="flex w-full flex-nowrap items-start">
                                            <div className="inline-flex flex-col pl-2 pr-2 gap-1">
                                                <span className="text-gray-900 text-lg font-semibold">Olivia Rhye</span>
                                                <span className="text-gray-600 text-sm">olivia@untitledui.com</span>
                                            </div>
                                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2 mt-4">
                                        <span className="text-gray-600 text-sm bg-gray-100 rounded rounded-[20px] px-3 py-2.5">Inbound Lead Qualifier</span>
                                    </div>
                                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>


                    <br />
                    <br />
                    <br />
                    {/* 2ND */}
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Start creating AI Agents</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex items-start justify-center border-b-1 border-b-gray-200 py-5 gap-4">
                        <button type="button" className="py-2 px-3 min-h-11 bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                    </div>
                    <div className="mt-6">
                        <div className="d-block w-21 h-21 rounded-full border border-1 border-gray-200 overflow-hidden mb-8">
                            <img src="../images/dummy/user-2.png" alt="" className="w-full h-full object-cover object-top object-center"/>
                        </div>
                        <div className="mb-4 max-w-1/3">
                            <label className="block text-sm text-gray-700 font-medium mb-1">Agent Name</label>
                            <input type="text" placeholder="Enter your email" 
                            className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm text-gray-700 font-medium mb-1">Agent Description</label>
                            <textarea placeholder="Enter your email" 
                            className="w-full h-35 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
                        </div>
                        <div className="flex items-center justify-center">
                            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none min-w-90">Next</button>
                        </div>                        
                    </div>


                    <br />
                    <br />
                    <br />
                    {/* 3RD */}
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Start creating AI Agents</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex items-start justify-center border-b-1 border-b-gray-200 py-5 gap-4">
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                    </div>
                    <div className="mt-6">
                        <div className="mb-4">
                            <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Persona Description</label>
                            <textarea placeholder="How the agent should behave (e.g., professional, friendly, witty) and What agent is supposed to do i.e duties or tasks" 
                            className="w-full h-103 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
                        </div>
                        <div className="flex items-center justify-center">
                            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none min-w-90">Next</button>
                        </div>                        
                    </div>


                    <br />
                    <br />
                    <br />
                    {/* 4TH */}
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Start creating AI Agents</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex items-start justify-center border-b-1 border-b-gray-200 py-5 gap-4">
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                        <img src="../images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                    </div>

                    <div className="pt-8">
                        <div className="flex flex-wrap -mx-1.25 -my-4">  
                            <div className="flex flex-col w-1/3 px-1.25 py-4">
                                <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5">
                                    <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                        <h2 className="text-gray-900 text-lg font-semibold text-center w-full">Inbound Lead Qualifier</h2>
                                        <span className="w-full text-gray-600 text-sm text-center">Lorem Ipsum Doler sit</span>
                                        <div className="inline-flex ml-auto absolute top-0 -right-2">
                                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                                    </div>
                                </div>
                            </div>    

                            <div className="flex flex-col w-1/3 px-1.25 py-4">
                                <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5">
                                    <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                        <h2 className="text-gray-900 text-lg font-semibold text-center w-full">Outbound Prospecting Agent</h2>
                                        <span className="w-full text-gray-600 text-sm text-center">Lorem Ipsum Doler sit</span>
                                        <div className="inline-flex ml-auto absolute top-0 -right-2">
                                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                                    </div>
                                </div>
                            </div>    

                            <div className="flex flex-col w-1/3 px-1.25 py-4">
                                <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5">
                                    <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                        <h2 className="text-gray-900 text-lg font-semibold text-center w-full">LinkedIn Lead Researcher</h2>
                                        <span className="w-full text-gray-600 text-sm text-center">Lorem Ipsum Doler sit</span>
                                        <div className="inline-flex ml-auto absolute top-0 -right-2">
                                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                                    </div>
                                </div>                            
                            </div>    
                            
                            <div className="flex flex-col w-1/3 px-1.25 py-4">
                                <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5">
                                    <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                        <h2 className="text-gray-900 text-lg font-semibold text-center w-full">Lifecycle Nurture Agent for Post-Signup Email Automation</h2>
                                        <span className="w-full text-gray-600 text-sm text-center">Lorem Ipsum Doler sit</span>
                                        <div className="inline-flex ml-auto absolute top-0 -right-2">
                                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                                    </div>
                                </div>                            
                            </div>    
                            
                            <div className="flex flex-col w-1/3 px-1.25 py-4">
                                <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5">
                                    <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                        <h2 className="text-gray-900 text-lg font-semibold text-center w-full">Intercom Auto-Responder for AI-Driven Customer Support</h2>
                                        <span className="w-full text-gray-600 text-sm text-center">Lorem Ipsum Doler sit</span>
                                        <div className="inline-flex ml-auto absolute top-0 -right-2">
                                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                                    </div>
                                </div>                            
                            </div>   
                            
                        </div>
                    </div>



                    <br />
                    <br />
                    <br />
                    {/* 5TH NOT DONE */}
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Template 3</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col h-full w-full bg-[url('/images/dot-bg.svg')] bg-repeat px-8 py-8">
                        <div className="flex justify-end">
                            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Start Now</button>
                        </div>
                        <div className="flex flex-col h-full flex-1 items-center">
                            <div className="flex flex-wrap items-center w-full gap-4">
                                <div className="flex flex-col w-[calc(25%-16px)]">
                                    <div className="bg-white border border-[#9747FF] rounded rounded-[10px] px-4 py-3 relative">
                                        <h3 className="text-gray-900 text-xs font-semibold pr-5">Select Channel</h3>
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                                                <img src="../images/icons/dots-vertical.svg" alt="" className="w-3.5" />
                                            </button>
                                        </div>
                                        <div className="flex">
                                            WhatsApp
                                        </div>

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

export default DashboardPage;
