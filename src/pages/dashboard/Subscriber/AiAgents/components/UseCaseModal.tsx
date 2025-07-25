import { useState } from 'react';
import { FormControl, InputLabel, Select, MenuItem, Typography } from '@mui/material';
import { Dialog, DialogTitle, DialogContent, } from '@mui/material';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (businessFunction: string, useCaseType: string) => void;
}

const useCaseData: Record<string, { types: string[]; actions: Record<string, string> }> = {
    "Sales Intelligence": {
        types: [
            "Decision-Maker Mapping",
            "Meeting Prep Dossiers",
            "Personalised Outreach Templates",
            "Ideal Customer Profile Refinement",
        ],
        actions: {
            "Decision-Maker Mapping":
                "The AI will tag the profile as a decision-maker based on their role, title, and alignment with your Ideal Customer Profile (ICP), such as seniority level and industry.",
            "Meeting Prep Dossiers":
                "The AI will generate a concise summary based on the profile shared for the upcoming meeting, highlighting relevant details such as the person's role, experience, and key skills.",
            "Personalised Outreach Templates":
                "The AI will generate a personalized outreach message based on the profile data, referencing the person's role or expertise, and suggesting a meeting or call to discuss your product or service.",
            "Ideal Customer Profile Refinement":
                "The AI will assess the profile against your Ideal Customer Profile (ICP) criteria, including industry, role, and location, and tag it as ‘ICP Fit’ or ‘Not Fit’ accordingly.",
        },
    },
    "Talent Acquisition": {
        types: [
            "Passive Candidate Fit Tagging",
            "Interview Prep Dossiers",
            "Team-Fit Analysis",
        ],
        actions: {
            "Passive Candidate Fit Tagging":
                "The AI will evaluate the candidate’s profile against the job description criteria and tag it as ‘Fit’ or ‘Not Fit’ based on their experience, skills, and qualifications.",
            "Interview Prep Dossiers":
                "The AI will generate a summary of the candidate’s profile for the interviewer, including their current role, relevant experience, and key skills or certifications.",
            "Team-Fit Analysis":
                "The AI will assess the candidate’s profile to determine their cultural fit with your company’s values, tagging them as ‘Cultural Fit’ or ‘Not Fit’ based on alignment.",
        },
    },
    "Product Research": {
        types: [
            "Competitor Feature Landscape",
            "Integration Opportunity Discovery",
        ],
        actions: {
            "Competitor Feature Landscape":
                "The AI will generate a concise summary of the company, outlining key information such as their specialties, market position, and product offerings.",
            "Integration Opportunity Discovery":
                "The AI will evaluate the company’s product offerings and identify potential integration opportunities with your own product suite or services.",
        },
    },
    "Operations Intelligence": {
        types: ["Vendor & Partner Vetting"],
        actions: {
            "Vendor & Partner Vetting":
                "The AI will generate a risk profile for the vendor, including their company size, funding stage, and overall stability to assess their suitability as a partner.",
        },
    },
    "Marketing Insights": {
        types: [
            "ABM Target List Prioritisation",
        ],
        actions: {
            "ABM Target List Prioritisation":
                "The AI will evaluate accounts based on your Ideal Customer Profile (ICP) criteria and prioritize them for your Account-Based Marketing (ABM) campaign.\n\nPlease upload LinkedIn Business Profile data in Next Node",
        },
    },
};

const UseCaseModal: React.FC<ModalProps> = ({ onClose, open, onSubmit }) => {
    const [businessFunction, setBusinessFunction] = useState<string>('');
    const [useCaseType, setUseCaseType] = useState<string>('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!businessFunction || !useCaseType) return;
        onSubmit(businessFunction, useCaseType);
        setBusinessFunction('');
        setUseCaseType('');
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '598px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle>Use Case</DialogTitle>
            <DialogContent>
                <form noValidate onSubmit={handleSubmit}>
                    {/* 4. Business Function dropdown */}
                    <FormControl fullWidth margin="normal">
                        <InputLabel id="business-function-label">Business Function</InputLabel>
                        <Select
                            labelId="business-function-label"
                            value={businessFunction}
                            label="Business Function"
                            onChange={(e) => {
                                setBusinessFunction(e.target.value);
                                setUseCaseType(''); // reset dependent dropdown
                            }}
                        >
                            {Object.keys(useCaseData).map((func) => (
                                <MenuItem key={func} value={func}>
                                    {func}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth margin="normal" disabled={!businessFunction}>
                        <InputLabel id="use-case-type-label">Use Case Type</InputLabel>
                        <Select
                            labelId="use-case-type-label"
                            value={useCaseType}
                            label="Use Case Type"
                            onChange={(e) => setUseCaseType(e.target.value)}
                        >
                            {businessFunction &&
                                useCaseData[businessFunction].types.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        {type}
                                    </MenuItem>
                                ))}
                        </Select>
                    </FormControl>

                    {businessFunction && useCaseType && (
                        <Typography variant="body2" sx={{ mt: 2 }}>
                            {useCaseData[businessFunction].actions[useCaseType]}
                        </Typography>
                    )}

                    <div className="flex justify-center mt-8">
                        <button
                            type="submit"
                            disabled={!(businessFunction && useCaseType)}
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        > Submit </button>
                    </div>
                </form>
            </DialogContent>

        </Dialog>
    );
};

export default UseCaseModal
