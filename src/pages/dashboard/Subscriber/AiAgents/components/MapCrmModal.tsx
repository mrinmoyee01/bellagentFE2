import React from "react";
import { Dialog, DialogTitle, DialogContent, } from "@mui/material";

// const data = [
//     {
//         "status": "success",
//         "lead_data": {
//             "qualification_status": "Qualified",
//             "company_data": [
//                 {
//                     "key": "fullName",
//                     "value": "Sundar  Pichai ",
//                     "label": "Full Name"
//                 },
//                 {
//                     "key": "headline",
//                     "value": "CEO at Google",
//                     "label": "Headline"
//                 }
//             ]
//         }
//     },
//     {
//         "status": "success",
//         "lead_data": {
//             "qualification_status": "Qualified",
//             "company_data": [
//                 {
//                     "key": "fullName",
//                     "value": "Aisha Malik",
//                     "label": "Full Name"
//                 },
//                 {
//                     "key": "headline",
//                     "value": "Service-focused IT Manager with expertise in troubleshooting and user experience",
//                     "label": "Headline"
//                 }
//             ]
//         }
//     }
// ]

interface CompanyField {
    key: string;
    label: string;
    value: string | number;
}

interface Lead {
    status: string;
    lead_data: {
        qualification_status: string;
        company_data: CompanyField[];
    };
}

interface MapCrmModalProps {
    open: boolean;
    data: Lead[];
    onClose: () => void;
    onSubmit: () => void;
}

// interface MapCrmModalProps {
//     open: boolean;
//     // data: any[];
//     onClose: () => void;
//     onSubmit: () => void;
// }

const MapCrmModal: React.FC<MapCrmModalProps> = ({ open, onClose, onSubmit , data }) => {

    const fields = data[0]?.lead_data.company_data ?? [];

    return (
        <Dialog
            open={open}
            onClose={onClose}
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

                    {fields.map(field => (
                        <div
                            key={field.key}
                            className="flex gap-3 items-start py-3.5 border-b-1 border-b-gray-200 dark:border-b-gray-700"
                        >
                            {/* left column: dynamic label + value */}
                            <div className="inline-flex flex-wrap w-[60%]">
                                <span className="inline-flex align-start text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                    <span className="mr-1"> {field.label} </span>
                                    <span className="text-gray-500 dark:text-gray-300 font-normal">
                                       {`(Eg: ${field.value})`}
                                    </span>
                                </span>
                            </div>

                            {/* right column: static select */}
                            <div className="inline-flex w-[40%]">
                                <select
                                    className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">{field.label}</option>
                                    {/* you can later replace these options with real CRM fields */}
                                </select>
                            </div>
                        </div>
                    ))}


                    {/* <div className="flex gap-3 items-start py-3.5 border-b-1 border-b-gray-200 dark:border-b-gray-700">
                        <div className="inline-flex flex-wrap w-[60%]">
                            <span className="inline-flex align-start text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                <span className="mr-1">Name (if available)</span>
                                <span className="text-gray-500 dark:text-gray-300 font-normal">John Doe</span>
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
                                <span className="text-gray-500 dark:text-gray-300 font-normal">Based on your defined qualifications, the agent analyzes the conversation and delivers a highly relevant summary of the lead.</span>
                            </span>
                        </div>
                        <div className="inline-flex w-[40%]">
                            <select className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="">Lead’s Message</option>
                            </select>
                        </div>
                    </div> */}
                </div>

                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={onSubmit}
                    >Submit</button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default MapCrmModal;
