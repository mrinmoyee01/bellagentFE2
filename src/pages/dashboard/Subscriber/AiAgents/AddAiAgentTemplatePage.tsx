import { pagePaths } from "@/configs/pagePaths";
import { useNavigate, useParams } from "react-router-dom";
import { Fragment } from "react/jsx-runtime";

const AddAiAgentTemplatePage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    return (
        <>
            <div className="flex items-center border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
                <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div>
            </div>
            <div className="flex items-start justify-center border-b-1 border-b-gray-200 dark:border-b-gray-700 py-5 gap-4">
                <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-2 px-3 min-h-11 bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-2 px-3 min-h-11 bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Deployment</button>
            </div>

            <div className="pt-8">
                <div className="flex flex-wrap -mx-1.25 -my-4">
                    {[1, 2, 3].map(itm => (
                        <Fragment key={itm}>
                            <div className="flex flex-col w-1/3 px-1.25 py-4">
                                <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-5">
                                    <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                        <h2 className="text-gray-900 dark:text-white text-lg font-semibold text-center w-full">Inbound Lead Qualifier</h2>
                                        <span className="w-full text-gray-600 dark:text-gray-300 text-sm text-center">Lorem Ipsum Doler sit</span>
                                        <div className="inline-flex ml-auto absolute top-0 -right-2">
                                            <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                                <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => navigate(pagePaths.aiAgent.addWorkflow(id!))} type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Select</button>
                                        <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Preview</button>
                                    </div>
                                </div>
                            </div>
                        </Fragment>
                    ))}

                    <div className="flex flex-col w-1/3 px-1.25 py-4">
                        <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-5">
                            <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                <h2 className="text-gray-900 dark:text-white text-lg font-semibold text-center w-full">Inbound Lead Qualifier</h2>
                                <span className="w-full text-gray-600 dark:text-gray-300 text-sm text-center">Lorem Ipsum Doler sit</span>
                                <div className="inline-flex ml-auto absolute top-0 -right-2">
                                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => navigate(pagePaths.aiAgent.addWorkflow(id!))} type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Select</button>
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Preview</button>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col w-1/3 px-1.25 py-4">
                        <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-5">
                            <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                <h2 className="text-gray-900 dark:text-white text-lg font-semibold text-center w-full">Outbound Prospecting Agent</h2>
                                <span className="w-full text-gray-600 dark:text-gray-300 text-sm text-center">Lorem Ipsum Doler sit</span>
                                <div className="inline-flex ml-auto absolute top-0 -right-2">
                                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
                            <div className="flex items-center gap-2">
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Select</button>
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Preview</button>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col w-1/3 px-1.25 py-4">
                        <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-5">
                            <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                <h2 className="text-gray-900 dark:text-white text-lg font-semibold text-center w-full">LinkedIn Lead Researcher</h2>
                                <span className="w-full text-gray-600 dark:text-gray-300 text-sm text-center">Lorem Ipsum Doler sit</span>
                                <div className="inline-flex ml-auto absolute top-0 -right-2">
                                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
                            <div className="flex items-center gap-2">
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Select</button>
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Preview</button>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col w-1/3 px-1.25 py-4">
                        <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-5">
                            <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                <h2 className="text-gray-900 dark:text-white text-lg font-semibold text-center w-full">Lifecycle Nurture Agent for Post-Signup Email Automation</h2>
                                <span className="w-full text-gray-600 dark:text-gray-300 text-sm text-center">Lorem Ipsum Doler sit</span>
                                <div className="inline-flex ml-auto absolute top-0 -right-2">
                                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
                            <div className="flex items-center gap-2">
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Select</button>
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Preview</button>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col w-1/3 px-1.25 py-4">
                        <div className="flex flex-col border border-[#b9b9b9] dark:border-gray-500 rounded rounded-[10px] p-5">
                            <div className="flex flex-col items-center relative px-9 gap-1 min-h-30">
                                <h2 className="text-gray-900 dark:text-white text-lg font-semibold text-center w-full">Intercom Auto-Responder for AI-Driven Customer Support</h2>
                                <span className="w-full text-gray-600  dark:text-gray-300 text-sm text-center">Lorem Ipsum Doler sit</span>
                                <div className="inline-flex ml-auto absolute top-0 -right-2">
                                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 mt-8 mb-5.5"></div>
                            <div className="flex items-center gap-2">
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Select</button>
                                <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none">Preview</button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
};

export default AddAiAgentTemplatePage