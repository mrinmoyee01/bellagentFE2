// CandidateLinkedInProfileFieldSelection.tsx

import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Switch,
    FormControlLabel,
    Checkbox,
    Button,
    Divider,
    Box,
    Grid,
} from '@mui/material';

interface FieldOption {
    key: string;
    label: string;
}

interface SectionConfig {
    key: string;
    label: string;
    fields: FieldOption[];
}

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (config: Record<string, { enabled: boolean; selected: string[] }>) => void;
}

const sections: SectionConfig[] = [
    {
        key: 'basicInfo',
        label: 'Basic Info',
        fields: [
            { key: 'id', label: 'LinkedIn ID' },
            { key: 'public_id', label: 'Public ID' },
            { key: 'url', label: 'Profile URL' },
            { key: 'first_name', label: 'First Name' },
            { key: 'last_name', label: 'Last Name' },
            { key: 'full_name', label: 'Full Name' },
            { key: 'headline', label: 'Headline' },
            { key: 'connections', label: 'Connections' },
            { key: 'followers', label: 'Followers' },
        ],
    },
    {
        key: 'location',
        label: 'Location',
        fields: [
            { key: 'geo.location.name', label: 'Location (City / Region)' },
            { key: 'geo.country.name', label: 'Country' },
        ],
    },
    {
        key: 'visuals',
        label: 'Pictures',
        fields: [
            { key: 'profile_picture', label: 'Profile Picture URLs' },
            { key: 'background_picture', label: 'Background Picture URLs' },
        ],
    },
    {
        key: 'summaryStatus',
        label: 'Summary & Status',
        fields: [
            { key: 'summary', label: 'Summary' },
            { key: 'is_premium', label: 'Premium Status' },
            { key: 'is_creator', label: 'Creator Mode' },
            { key: 'is_open_to_work', label: 'Open to Work' },
            { key: 'is_hiring', label: 'Hiring' },
        ],
    },
    {
        key: 'languages',
        label: 'Languages',
        fields: [
            { key: 'languages[0].name', label: 'Language Name' },
            { key: 'languages[0].level', label: 'Proficiency Level' },
        ],
    },
    {
        key: 'skills',
        label: 'Skills',
        fields: [
            { key: 'skills', label: 'Skills Array' },
        ],
    },
    {
        key: 'experience',
        label: 'Experience (1st entry)',
        fields: [
            { key: 'experiences[0].company.name', label: 'Company Name' },
            { key: 'experiences[0].position', label: 'Position' },
            { key: 'experiences[0].start', label: 'Start Date' },
            { key: 'experiences[0].end', label: 'End Date' },
            { key: 'experiences[0].location', label: 'Location' },
            { key: 'experiences[0].employment_type', label: 'Employment Type' },
            { key: 'experiences[0].skills', label: 'Skills' },
        ],
    },
    {
        key: 'education',
        label: 'Education (1st entry)',
        fields: [
            { key: 'educations[0].school.full_name', label: 'School Name' },
            { key: 'educations[0].degree', label: 'Degree' },
            { key: 'educations[0].major', label: 'Major' },
            { key: 'educations[0].start', label: 'Start Date' },
            { key: 'educations[0].end', label: 'End Date' },
            { key: 'educations[0].skills', label: 'Education Skills' },
        ],
    },
];

export const CandidateLinkedInProfileFieldSelection: React.FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
}) => {
    const [sectionState, setSectionState] = useState<
        Record<string, { enabled: boolean; selected: Set<string> }>
    >(() => {
        const init: Record<string, { enabled: boolean; selected: Set<string> }> = {};
        sections.forEach(sec => {
            init[sec.key] = {
                enabled: true,
                selected: new Set(sec.fields.map(f => f.key)),
            };
        });
        return init;
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleToggleSection =
        (secKey: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
            setSectionState(prev => ({
                ...prev,
                [secKey]: {
                    ...prev[secKey],
                    enabled: e.target.checked,
                },
            }));
        };

    const handleToggleField =
        (secKey: string, fieldKey: string) =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                setSectionState(prev => {
                    const curr = prev[secKey];
                    const selected = new Set(curr.selected);
                    if (e.target.checked) selected.add(fieldKey);
                    else selected.delete(fieldKey);
                    return {
                        ...prev,
                        [secKey]: { ...curr, selected },
                    };
                });
            };

    const handleSave = async () => {
        setIsLoading(true);
        try {
            const result: Record<string, { enabled: boolean; selected: string[] }> = {};
            for (const [key, { enabled, selected }] of Object.entries(sectionState)) {
                result[key] = { enabled, selected: Array.from(selected) };
            }
            await onSubmit(result);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} 
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '1280px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle>Enrich With LinkedIn Insights</DialogTitle>
            <DialogContent dividers>
                <Typography component="span" className="block text-gray-700 dark:text-gray-100 !text-sm !font-medium leading-[24px]">Process</Typography>
                <Typography component="span" className="block text-black dark:text-white !text-sm leading-[16px] !mt-2">Choose Your User LinkedIn Insights</Typography>

                {sections.map(sec => (
                    <Box key={sec.key} className="[&:not(:last-child)]:border-b-1 border-[#B9B9B9] dark:border-gray-700 py-4">
                        <Box display="flex gap-2" alignItems="center" className="mb-4">
                            <Typography variant="h6" className="inline-flex text-gray-900 dark:text-white !text-[18px] !font-semibold !mr-4">{sec.label}</Typography>
                            <Switch
                                checked={sectionState[sec.key].enabled}
                                onChange={handleToggleSection(sec.key)}
                                className="sm-circle"
                            />
                        </Box>

                        <Box className="flex flex-wrap -mx-4">
                            {sec.fields.map(field => (
                                <Box key={field.key} className="inline-flex max-w-1/2 sm:max-w-1/3 md:max-w-1/4 lg:max-w-1/5 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5 px-4">
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                size="small"
                                                disabled={!sectionState[sec.key].enabled}
                                                checked={sectionState[sec.key].selected.has(field.key)}
                                                onChange={handleToggleField(sec.key, field.key)}
                                                className="circle-check"
                                            />
                                        }
                                        // label={field.label}
                                        label={<span className="text-black dark:text-white text-sm leading-[22px] font-normal">{field.label}</span>}
                                        className='checkbox-formlabel'
                                    />
                                </Box>
                            ))}
                        </Box>
                    </Box>
                ))}
            </DialogContent>
            <DialogActions className="flex !justify-between sm:!justify-end !p-4 !pb-5">
                <button disabled={isLoading} onClick={onClose}
                className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer mr-6">Cancel</button>
                <button disabled={isLoading} onClick={handleSave}
                    className="min-w-25 sm:min-w-40 max-w-full py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                >
                    {(isLoading) && (
                        <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {isLoading ? 'Saving…' : 'Save'}
                </button>
            </DialogActions>
        </Dialog>
    );
};

export default CandidateLinkedInProfileFieldSelection;
