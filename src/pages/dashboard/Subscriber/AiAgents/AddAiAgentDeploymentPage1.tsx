import { useNavigate, useParams, } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";

import DeploySuccessModal from "./components/DeploySuccessModal";

import { pagePaths } from "@/configs/pagePaths";
import { useGetAiAgentQuery, usePublishAiAgentMutation } from "@/store/api/aiAgentApi";
import SectionLazyLoader from "@/components/SectionLazyLoader";
// import { pagePaths } from "@/configs/pagePaths";

const AddAiAgentDeploymentPage1 = () => {
    const { id } = useParams<{ id: string }>();
    const { data: agentInfo, isLoading: isAgentLoading } = useGetAiAgentQuery(id!, { skip: !id });
    const navigate = useNavigate();
    const [publishAiAgent] = usePublishAiAgentMutation();
    const [isSuccessOpen, setIsSuccessOpen] = useState(false)

    const handleCreate = async () => {
        try {
            await publishAiAgent(id!).unwrap();
            setIsSuccessOpen(true)
            // navigate(pagePaths.aiAgent.list);
        } catch (err) {
            console.error("Failed to finalize agent", err);
        }
    };

    const EMBED_BASE = window.location.origin;
    const isPublished = !!agentInfo?.isPublished;
    const snippet = agentInfo ?
        `<script src="${EMBED_BASE}/embed.js" data-bot-slug="${agentInfo.id}" data-agent-id="${agentInfo.id}" data-agent-name="${agentInfo.name || ""}" data-widget-path="/chat-bot/index.html"></script>`
        : "";

    const shareLink = agentInfo
        ? `${EMBED_BASE}/chat-bot/index.html?bot=${encodeURIComponent(agentInfo.id)}&page=${encodeURIComponent(window.location.origin)}&agentId=${encodeURIComponent(agentInfo.id)}&agentName=${encodeURIComponent(agentInfo.name || "")}`
        : "";

    const handleCopySnippet = async () => {
        if (!isPublished) {
            toast.warning("Please create/publish the agent to continue");
            return;
        }
        if (!snippet) return;
        await navigator.clipboard.writeText(snippet.trim());
        toast.success("Embed code copied!");
    };
    const handleCopyLink = async () => {
        if (!isPublished) {
            toast.warning("Please create/publish the agent to continue");
            return;
        }
        if (!shareLink) return;
        await navigator.clipboard.writeText(shareLink);
        toast.success("Share link copied!");
    };

    // const snippet = agentInfo
    //     ? `<script src="${EMBED_BASE}/embed.js" data-bot-slug="${agentInfo.id}"
    //     data-agent-id="${agentInfo.id}" data-agent-name="${agentInfo.name}"
    //     data-widget-path="/chat-bot/index.html"></script>`
    //     : '';

    if (isAgentLoading) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                <SectionLazyLoader />
            </div>
        )
    }

    return (
        <>

            <div className="flex items-center gap-3 border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
                <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
                {/* <div className="ml-auto">
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-200 hover:dark:bg-gray-700">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                </div> */}
            </div>
            <div className="flex flex-wrap items-start justify-center border-b-1 border-b-gray-200 dark:border-b-gray-700 py-5 gap-2 md:gap-3 lg:gap-4">
                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Select Your Agent</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Agent Initialization</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Agent Persona</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-gray-200 dark:bg-gray-800 hover:bg-[var(--brand-500)] text-gray-900 dark:text-gray-200 hover:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">AI Workflow</button>
                <img src="/images/icons/arrow-right.svg" alt="" className="w-3.5 md:w-4 lg:w-5 self-center dark:filter dark:brightness-0 dark:invert" />
                <button type="button" className="py-1 md:py-2 px-3 min-h-7 md:min-h-9 lg:min-h-11 text-[12px] md:text-[13px] lg:text-sm bg-brand-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Deployment</button>
            </div>
            <div className="flex gap-8 mt-8">
                <div className="flex flex-col basis-1/2 border border-gray-400 rounded rounded-2.5 p-6">
                    <h2 className="flex items-start text-gray-900 dark:text-white text-md font-semibold mb-2.5">
                        <img src="/images/icons/chat-widget-icon.svg" alt="" className="w-5 h-auto mr-2 mt-0.5" />
                        <span>Chat Widget</span>
                    </h2>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Add a chat  widget to your website that opens in the corner</label>
                        {/* <div>
                            <input
                                readOnly
                                name=""
                                type="text"
                                value={snippet}
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div> */}

                        <div>
                            <div className="w-full h-24 overflow-auto px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <pre
                                    className="text-gray-500 dark:text-gray-200 text-sm font-normal !leading-[24px] whitespace-pre-wrap"
                                >
                                    {snippet}
                                </pre>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleCopySnippet}
                        // disabled={!isPublished}
                        type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none mt-auto">
                        {snippet ? "Copy Code" : "Copy Code (Available After Creation)"}

                    </button>
                </div>

                <div className="flex flex-col basis-1/2 border border-gray-400 rounded rounded-2.5 p-6">
                    <h2 className="flex items-start text-gray-900 dark:text-white text-md font-semibold mb-2.5">
                        <img src="/images/icons/chat-icon.svg" alt="" className="w-5 h-auto mr-2 mt-0.5" />
                        <span>Share Link</span>
                    </h2>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Share this link for users to chat with your agent</label>
                        <div>
                            <input
                                readOnly
                                name=""
                                type="text"
                                value={shareLink}
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                    </div>
                    <button
                        onClick={handleCopyLink}
                        // disabled={!isPublished}
                        type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 hover:dark:bg-gray-500 text-black dark:text-white rounded-full transition cursor-pointer outline-none mt-auto">
                        {snippet ? "Copy Link" : "Copy Link (Available After Creation)"}
                    </button>
                </div>
            </div>

            <div className="flex justify-between gap-4 mt-8">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="py-2 px-3 min-h-11 min-w-30 border border-gray-400 text-gray-600 font-semibold hover:bg-gray-300 hover:border-gray-300 hover:text-gray-800 dark:text-gray-400 rounded-[8px] transition cursor-pointer outline-none">Back</button>
                <button
                    onClick={handleCreate}
                    type="button"
                    className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Create Agent</button>
            </div>

            <DeploySuccessModal
                open={isSuccessOpen}
                onClose={() => { }}
                onSubmit={() => navigate(pagePaths.aiAgent.list)}
            />

        </>
    );
};

export default AddAiAgentDeploymentPage1
