import React, { useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Button,
    FormHelperText,
} from '@mui/material';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (businessFunction: string, useCaseType: string) => void;
}

interface UseCaseType {
    key: string;
    label: string;
    description: string;
}

interface BusinessFunction {
    key: string;
    label: string;
    types: UseCaseType[];
}

const useCaseData: BusinessFunction[] = [
    {
        key: 'sales_intelligence',
        label: 'Sales Intelligence',
        types: [
            {
                key: 'decision_maker_mapping',
                label: 'Decision-Maker Mapping',
                description:
                    'The AI will tag the profile as a decision-maker based on their role, title, and alignment with your Ideal Customer Profile (ICP), such as seniority level and industry.',
            },
            {
                key: 'meeting_prep_dossiers',
                label: 'Meeting Prep Dossiers',
                description:
                    'The AI will generate a concise summary based on the profile shared for the upcoming meeting, highlighting relevant details such as the person’s role, experience, and key skills.',
            },
            {
                key: 'personalised_outreach_templates',
                label: 'Personalised Outreach Templates',
                description:
                    'The AI will generate a personalized outreach message based on the profile data, referencing the person’s role or expertise, and suggesting a meeting or call to discuss your product or service.',
            },
            {
                key: 'ideal_customer_profile_refinement',
                label: 'Ideal Customer Profile Refinement',
                description:
                    'The AI will assess the profile against your Ideal Customer Profile (ICP) criteria, including industry, role, and location, and tag it as “ICP Fit” or “Not Fit” accordingly.',
            },
        ],
    },
    {
        key: 'talent_acquisition',
        label: 'Talent Acquisition',
        types: [
            {
                key: 'passive_candidate_fit_tagging',
                label: 'Passive Candidate Fit Tagging',
                description:
                    'The AI will evaluate the candidate’s profile against the job description criteria and tag it as “Fit” or “Not Fit” based on their experience, skills, and qualifications.',
            },
            {
                key: 'interview_prep_dossiers',
                label: 'Interview Prep Dossiers',
                description:
                    'The AI will generate a summary of the candidate’s profile for the interviewer, including their current role, relevant experience, and key skills or certifications.',
            },
            {
                key: 'team_fit_analysis',
                label: 'Team-Fit Analysis',
                description:
                    'The AI will assess the candidate’s profile to determine their cultural fit with your company’s values, tagging them as “Cultural Fit” or “Not Fit” based on alignment.',
            },
        ],
    },
    {
        key: 'product_research',
        label: 'Product Research',
        types: [
            {
                key: 'competitor_feature_landscape',
                label: 'Competitor Feature Landscape',
                description:
                    'The AI will generate a concise summary of the company, outlining key information such as their specialties, market position, and product offerings.',
            },
            {
                key: 'integration_opportunity_discovery',
                label: 'Integration Opportunity Discovery',
                description:
                    'The AI will evaluate the company’s product offerings and identify potential integration opportunities with your own product suite or services.',
            },
        ],
    },
    {
        key: 'operations_intelligence',
        label: 'Operations Intelligence',
        types: [
            {
                key: 'vendor_partner_vetting',
                label: 'Vendor & Partner Vetting',
                description:
                    'The AI will generate a risk profile for the vendor, including their company size, funding stage, and overall stability to assess their suitability as a partner.',
            },
        ],
    },
    {
        key: 'marketing_insights',
        label: 'Marketing Insights',
        types: [
            {
                key: 'abm_target_list_prioritisation',
                label: 'ABM Target List Prioritisation',
                description:
                    'The AI will evaluate accounts based on your Ideal Customer Profile (ICP) criteria and prioritize them for your Account-Based Marketing (ABM) campaign.\n\nPlease upload LinkedIn Business Profile data in the next node.',
            },
        ],
    },
];

const schema = z.object({
    businessFunction: z.string().nonempty('Please select a Business Function'),
    useCaseType: z.string().nonempty('Please select a Use Case Type'),
});

type FormValues = z.infer<typeof schema>;

const UseCaseModal: React.FC<ModalProps> = ({ open, onClose, onSubmit }) => {
    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
        reset,
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            businessFunction: '',
            useCaseType: '',
        },
    });

    // Watch selections
    const bfKey = watch('businessFunction');
    const ucKey = watch('useCaseType');
    const selectedBF = useCaseData.find((bf) => bf.key === bfKey);
    const selectedType = selectedBF?.types.find((t) => t.key === ucKey);

    // Clear useCaseType when businessFunction changes
    useEffect(() => {
        setValue('useCaseType', '');
    }, [bfKey, setValue]);

    const onSubmitInternal: SubmitHandler<FormValues> = (data) => {
        onSubmit(data.businessFunction, data.useCaseType);
        reset();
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
                <form noValidate onSubmit={handleSubmit(onSubmitInternal)}>
                    {/* Business Function */}
                    <Controller
                        name="businessFunction"
                        control={control}
                        render={({ field }) => (
                            <FormControl fullWidth margin="normal" error={!!errors.businessFunction}>
                                <InputLabel id="bf-label">Business Function</InputLabel>
                                <Select
                                    {...field}
                                    labelId="bf-label"
                                    label="Business Function"
                                >
                                    {useCaseData.map((bf) => (
                                        <MenuItem key={bf.key} value={bf.key}>
                                            {bf.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                                <FormHelperText>{errors.businessFunction?.message}</FormHelperText>
                            </FormControl>
                        )}
                    />

                    {/* Use Case Type */}
                    <Controller
                        name="useCaseType"
                        control={control}
                        render={({ field }) => (
                            <FormControl
                                fullWidth
                                margin="normal"
                                disabled={!bfKey}
                                error={!!errors.useCaseType}
                            >
                                <InputLabel id="uc-label">Use Case Type</InputLabel>
                                <Select
                                    {...field}
                                    labelId="uc-label"
                                    label="Use Case Type"
                                >
                                    {selectedBF?.types.map((type) => (
                                        <MenuItem key={type.key} value={type.key}>
                                            {type.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                                <FormHelperText>{errors.useCaseType?.message}</FormHelperText>
                            </FormControl>
                        )}
                    />

                    {/* Action Execution */}
                    {selectedType && (
                        <Typography variant="body2" sx={{ mt: 2 }}>
                            {selectedType.description}
                        </Typography>
                    )}

                    {/* Submit Button */}
                    <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
                        <Button type="submit" variant="contained" fullWidth>
                            Submit
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default UseCaseModal;
