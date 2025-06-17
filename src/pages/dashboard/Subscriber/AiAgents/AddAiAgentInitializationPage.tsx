import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";

const AddAiAgentInitializationPage = () => {

    return (
        <>
            <div className="flex">

                {/* LEFT PANEL */}
                <SubscriberLeftPanel />
                
                {/* RIGHT PANEL */}
                <div className="w-full max-h-screen overflow-auto px-8 py-8">
                    {/* 2ND */}
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        <h2 className="text-gray-900 text-lg font-semibold pr-4">Start creating AI Agents</h2>
                        <div className="ml-auto">
                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200">
                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex items-start justify-center border-b-1 border-b-gray-200 py-5 gap-4">
                        <button type="button" className="py-2 px-3 min-h-11 bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                        <img src="/images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                        <img src="/images/icons/arrow-right.svg" alt="" className="w-5 self-center"/>
                        <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 hover:bg-[var(--brand-500)] text-gray-900 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                    </div>
                    <div className="mt-6">
                        <div className="d-block w-21 h-21 rounded-full border border-1 border-gray-200 overflow-hidden mb-8">
                            <img src="/images/dummy/user-2.png" alt="" className="w-full h-full object-cover object-top object-center"/>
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


                </div>

            </div>
        </>
    );
};

export default AddAiAgentInitializationPage;
