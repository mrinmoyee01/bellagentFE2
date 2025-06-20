import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";
import { pagePaths } from "@/configs/pagePaths";
import { useGetConnectorChannelsQuery } from "@/store/api/connectorChannelApi";
import { Dialog, DialogTitle, DialogContent, FormControl, Select, MenuItem, InputLabel, FormHelperText, } from '@mui/material';
import { useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";

const AddAiAgentWorkFlowPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: channels = [], isLoading: channelsLoading, isError: channelsError, } = useGetConnectorChannelsQuery();

    const [selectedChannel, setSelectedChannel] = useState<string>("");
    // const [crmMailId, setCrmMailId] = useState<string>("");
    const [channelError, setChannelError] = useState<string | null>(null);

    const [open, whatsappDialogOpen] = useState(false);
    const [configureopen, configureDialogOpen] = useState(false);
    const [automateopen, automateDialogOpen] = useState(false);
    const [automateRecordopen, automateRecordDialogOpen] = useState(false);
    const [qualifiedopen, qualifiedDialogOpen] = useState(false);


    const automateRecordDialogClose = () => automateRecordDialogOpen(false);
    const automateDialogClose = () => automateDialogOpen(false);
    const configureDialogClose = () => configureDialogOpen(false);
    const whatsappDialogClose = () => whatsappDialogOpen(false);
    const qualifiedDialogClose = () => qualifiedDialogOpen(false);


    const handleStart = () => {
        if (!selectedChannel) return setChannelError("Please select a connector channel before proceeding.");
        setChannelError(null)
        const url = `${pagePaths.aiAgent.addDeployment(id!)}?channel=${encodeURIComponent(selectedChannel)}`;
        navigate(url);
        // navigate(pagePaths.aiAgent.addDeployment(id!));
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
                        <div className="absolute z-0 top-0 left-0 w-full h-full bg-[url('../images/dot-bg.svg')] bg-repeat opacity-100 dark:opacity-20"></div>
                        <div className="flex justify-end relative z-1">
                            <button onClick={handleStart} type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Start Now</button>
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
                                            <FormControl fullWidth error={!!channelError}>
                                                <InputLabel>Select Channel </InputLabel>
                                                <Select
                                                    value={selectedChannel}
                                                    label="Connector Channel"
                                                    onChange={(e) => {
                                                        setChannelError(null);
                                                        setSelectedChannel(e.target.value as string)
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
                                            <img src="mages/logo-1.jpg" alt="" className="w-10.25 h-auto" />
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

                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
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

        </>
    );
};

export default AddAiAgentWorkFlowPage
