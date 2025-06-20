import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";
import { pagePaths } from "@/configs/pagePaths";
import { useGetConnectorChannelsQuery } from "@/store/api/connectorChannelApi";
import { FormControl, Select, MenuItem, InputLabel, FormHelperText, } from '@mui/material';
import { useState, type JSX } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { QualifiedDialog } from "./components/QualifiedDialog";
import { AutomateRecordDialog } from './components/AutomateRecordDialog';
import { WhatsAppLoginDialog } from './components/WhatsAppLoginDialog';
import { ConfigureAnalyzerDialog } from './components/ConfigureAnalyzerDialog';
import { AutomateCrmDialog } from './components/AutomateCrmDialog';

interface Step {
    id: string;
    label: string;
    render: () => JSX.Element;
}


const AddAiAgentWorkFlowPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: channels = [], isLoading: channelsLoading, isError: channelsError, } = useGetConnectorChannelsQuery();

    const [selectedChannel1, setSelectedChannel1] = useState<string>("");
    const [channelError, setChannelError] = useState<string | null>(null);

    const [openWhatsApp, setOpenWhatsApp] = useState(false);
    const [openConfigure, setOpenConfigure] = useState(false);
    const [openAutomateCrm, setOpenAutomateCrm] = useState(false);


    const [automateRecordOpen, setAutomateRecordOpen] = useState(false);
    const [qualifiedopen, setQualifiedOpen] = useState(false);
    const closeAutomateRecord = () => setAutomateRecordOpen(false);

    const openQualified = () => setQualifiedOpen(true);
    const closeQualified = () => setQualifiedOpen(false);
    const handleQualifiedSubmit = () => closeQualified()

    const handleWhatsAppSubmit = (phone: string) => {
        console.log("WhatsApp phone:", phone);
        setOpenWhatsApp(false);
    };
    const handleConfigureSubmit = (newPrompt: string) => {
        console.log("New prompt:", newPrompt);
        setOpenConfigure(false);
    };
    const handleAutomateCrmSubmit = (email: string) => {
        console.log("CRM email:", email);
        setOpenAutomateCrm(false);
        setAutomateRecordOpen(true);
    };


    const baseSteps: Step[] = [
        {
            id: "select",
            label: "Select Channel",
            render: () => (
                <FormControl fullWidth error={!selectedChannel}>
                    <InputLabel>Select Channel</InputLabel>
                    <Select
                        value={selectedChannel}
                        onChange={(e) => setSelectedChannel(e.target.value as string)}
                    >
                        {channels.map((c) => (
                            <MenuItem key={c.id} value={c.id}>
                                {c.name}
                            </MenuItem>
                        ))}
                    </Select>
                    <FormHelperText>
                        {!selectedChannel && "Please choose a channel"}
                    </FormHelperText>
                </FormControl>
            ),
        },
        {
            id: "configure",
            label: "Configure your AI Analyzer",
            render: () => <pre className="truncate">{dataExample}</pre>,
        },
        {
            id: "automate",
            label: "Automate CRM Record",
            render: () => <span>Automate CRM Record</span>,
        },
        {
            id: "qualified",
            label: "Qualified lead conversion",
            render: () => (
                <>
                    <p>Hi, I am John…</p>
                    <a href="#">Calendly/dummylink.com</a>
                </>
            ),
        },
    ];

    const [extraSteps, setExtraSteps] = useState<{ id: string; label: string, render? : () => JSX.Element }[]>([]);
    const [selectedChannel, setSelectedChannel] = useState("");
    const dataExample = "{…your prompt…}";

    const addStep = () => {
        setExtraSteps((s) => [
            ...s,
            { id: Date.now().toString(), label: "New Step" },
        ]);
    };
    const removeStep = (id: string) => {
        setExtraSteps((s) => s.filter((step) => step.id !== id));
    };



    const handleStart = () => {
        if (!selectedChannel1) return setChannelError("Please select a connector channel before proceeding.");
        setChannelError(null)
        const url = `${pagePaths.aiAgent.addDeployment(id!)}?channel=${encodeURIComponent(selectedChannel1)}`;
        navigate(url);
    };

    const data = `{You are an AI assistant designed to evaluate inbound sales inquiries.

Please analyze the following message and determine the sender's intent, interest level, and tone. Based on the analysis, return a structured response with the following fields: 1. qualification_status: "qualified" or "unqualified" 2. confidence_score: an integer from 0 to 100, reflecting how confident you are in the qualification 3. summary: a 1–2 sentence summary of the sender's message and inferred intent Instructions: - - If the confidence_score is greater than or equal to 85, mark the lead as "qualified". - If the confidence_score is below 85, mark the lead as "unqualified". - Use your best judgment based on the content and tone of the message. Context: - Channel: {{channel_name}} - Sender ID: {{sender_id}} - Message: "{{message_content}}" [USER_CUSTOM_INSTRUCTIONS]  Return the output as a valid JSON object with the fields: qualification_status, confidence_score, and summary.}`;




    return (
        <>
            <div className="flex">

                {/* LEFT PANEL */}
                <SubscriberLeftPanel />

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
                            <button onClick={handleStart} type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Start Now</button>
                        </div>
                        <div className="flex flex-col h-full justify-center flex-1 items-center py-8 relative z-1">
                            <div className="flex flex-wrap w-full relative -mx-4">
                                <div className="absolute top-1/2 left-4 w-[calc(100%-32px)] h-0.25 bg-[#9747FF]"></div>
                                <div className="flex flex-wrap mt-8 -mx-2">
                                    {[...baseSteps, ...extraSteps].map((step, idx) => (
                                        <div key={step.id} className="px-2 w-1/4 mb-4">
                                            <div className="border-2 border-purple-500 rounded p-4 relative">
                                                {/* edit icon in top-right */}
                                                <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-800">
                                                    ⋮
                                                </button>

                                                {/* delete icon for extra steps only */}
                                                {idx >= baseSteps.length && (
                                                    <button
                                                        onClick={() => removeStep(step.id)}
                                                        className="absolute top-2 left-2 text-red-500 hover:text-red-700"
                                                    >
                                                        ×
                                                    </button>
                                                )}

                                                <h4 className="text-sm font-semibold mb-2">{step.label}</h4>
                                                <div className="text-xs text-gray-600">{step?.render && step.render()}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="px-2 w-1/4 mb-4">
                                    <button
                                        onClick={addStep}
                                        className="w-full h-full border-2 border-dashed border-purple-500 rounded p-4 text-purple-500 hover:bg-purple-50"
                                    >
                                        ＋ Add Step
                                    </button>
                                </div>
                                {/* <div className="flex flex-col w-1/4 p-4">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Select Channel</h3>
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => setOpenWhatsApp(true)}>
                                                <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <div className="flex">
                                            <FormControl fullWidth error={!!channelError}>
                                                <InputLabel>Select Channel </InputLabel>
                                                <Select
                                                    value={selectedChannel1}
                                                    label="Connector Channel"
                                                    onChange={(e) => {
                                                        setChannelError(null);
                                                        setSelectedChannel1(e.target.value as string)
                                                    }}
                                                >
                                                    {channelsLoading && <MenuItem value=""> <em>Loading…</em> </MenuItem>}
                                                    {channelsError && <MenuItem value=""> <em>Unable to load</em> </MenuItem>}
                                                    {!channelsLoading && !channelsError &&
                                                        channels.map((chan) => (
                                                            <MenuItem key={chan.id} value={chan.id}> {chan.name} </MenuItem>
                                                        ))}
                                                </Select>
                                                <FormHelperText> {channelError} </FormHelperText>
                                            </FormControl>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col w-1/4 p-4">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Configure your AI Analyzer</h3>
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => setOpenConfigure(true)} >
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
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => setOpenAutomateCrm(true)} >
                                                <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <div className="pt-4 pb-2 flex items-center">
                                            <img src="mages/logo-1.jpg" alt="" className="w-10.25 h-auto" />
                                            <span className="text-gray-900 dark:text-white text-medium font-semibold pl-2">Automate CRM Record</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col w-1/4 p-4">
                                    <div className="flex flex-col justify-center bg-white dark:bg-gray-800 border border-[#9747FF] rounded rounded-[10px] px-4 py-1.25 min-h-21 relative min-h-full">
                                        <div className="inline-flex ml-auto absolute top-2 right-2">
                                            <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-600" onClick={() => openQualified()}>
                                                <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-3.5 dark:filter dark:brightness-0 dark:invert" />
                                            </button>
                                        </div>
                                        <h3 className="text-gray-900 dark:text-white text-xs font-semibold pr-5">Qualified lead conversion</h3>
                                        <div className="block text-gray-500 dark:text-white text-xs font-normal overflow-hidden whitespace-nowrap text-ellipsis mt-0.5">Hi, I am John, Please Schedule call...</div>
                                        <a href="" className="inline-flex text-brand-600 text-xs font-normal hover:underline">Calendly/dummylink.com</a>
                                    </div>
                                </div> */}

                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* WHATSAPP DIALOG */}
            <WhatsAppLoginDialog
                open={openWhatsApp}
                onClose={() => setOpenWhatsApp(false)}
                onSubmit={handleWhatsAppSubmit}
            />



            {/* Configure DIALOG */}
            <ConfigureAnalyzerDialog
                open={openConfigure}
                prompt={data}
                onClose={() => setOpenConfigure(false)}
                onSubmit={handleConfigureSubmit}
            />


            {/* AUTOMATE DIALOG */}
            <AutomateCrmDialog
                open={openAutomateCrm}
                onClose={() => setOpenAutomateCrm(false)}
                onSubmit={handleAutomateCrmSubmit}
            />


            {/* AUTOMATE RECORD DIALOG */}
            <AutomateRecordDialog
                open={automateRecordOpen}
                onClose={closeAutomateRecord}
                onSubmit={closeAutomateRecord}
                lead={{
                    name: 'John Doe',
                    sourceChannel: 'WhatsApp',
                    qualificationScore: 30,
                    identifier: '+1 888 222 9999',
                    summary: data,
                }}
            />


            {/* QUALIFIED DIALOG */}
            <QualifiedDialog
                open={qualifiedopen}
                onClose={closeQualified}
                noteValue={data}
                onSubmit={handleQualifiedSubmit}
            />

        </>
    );
};

export default AddAiAgentWorkFlowPage
