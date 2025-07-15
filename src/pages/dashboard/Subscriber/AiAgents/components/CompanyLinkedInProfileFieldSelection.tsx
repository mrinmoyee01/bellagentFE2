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
    Box,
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
    onSubmit: (config: Record<string, { enabled: boolean; selected: FieldOption[] }>) => void;
}

const sections: SectionConfig[] = [
    {
        key: 'basicInfo',
        label: 'Basic Info',
        fields: [
            { key: 'name', label: 'Name' },
            { key: 'tagline', label: 'Tagline' },
            { key: 'description', label: 'Description' },
            { key: 'type', label: 'Type' },
            { key: 'url', label: 'Url' },
            { key: 'website', label: 'Website' },
            { key: 'public_id', label: 'Public_id' },
        ],
    },
    {
        key: 'branding',
        label: 'Branding',
        fields: [
            { key: 'logo[0].url', label: 'Primary Logo' },
            { key: 'background_cover[0].url', label: 'Background Cover Image' },
        ],
    },
    {
        key: 'industry',
        label: 'Industry & Specialties',
        fields: [
            { key: 'industries', label: 'Industries' },
            { key: 'specialities', label: 'Specialties' },
        ],
    },
    {
        key: 'staffLocation',
        label: 'Staff & Location',
        fields: [
            { key: 'staff_count', label: 'Number of Employees' },
            { key: 'staff_count_range.from', label: 'Staff Range (Min)' },
            { key: 'staff_count_range.to', label: 'Staff Range (Max)' },
            { key: 'locations[0].city', label: 'City' },
            { key: 'locations[0].country', label: 'Country' },
            { key: 'locations[0].postal_code', label: 'Postal Code' },
            { key: 'locations[0].first_line', label: 'Street Address' },
        ],
    },
    {
        key: 'headquarters',
        label: 'Headquarters',
        fields: [
            { key: 'headquarter.city', label: 'HQ City' },
            { key: 'headquarter.country', label: 'HQ Country' },
            { key: 'headquarter.postal_code', label: 'HQ Postal Code' },
            { key: 'headquarter.geographic_area', label: 'HQ Region' },
        ],
    },
    {
        key: 'funding',
        label: 'Funding & Investment',
        fields: [
            { key: 'funding.last_round.type', label: 'Last Round Type' },
            { key: 'funding.last_round.announced_on', label: 'Last Round Date' },
            { key: 'funding.last_round.raised.amount', label: 'Amount Raised' },
            { key: 'funding.rounds', label: 'All Funding Rounds' },
            { key: 'crunchbase_url', label: 'Crunchbase Profile' },
        ],
    },
    {
        key: 'followersReach',
        label: 'Followers & Reach',
        fields: [
            { key: 'followers_count', label: 'Followers Count' },
            { key: 'claimable', label: 'Claimable Profile' },
        ],
    },
];

export const CompanyLinkedInProfileFieldSelection: React.FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
}) => {
    // initialize each section enabled + all fields selected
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

    // toggle section on/off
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

    // toggle individual field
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

    // collect and submit
    const handleSave = async () => {
        setIsLoading(true);
        try {
            const result: Record<string, { enabled: boolean; selected: string[] }> = {};
            for (const [key, { enabled, selected }] of Object.entries(sectionState)) {
                result[key] = { enabled, selected: Array.from(selected) };
            }
            // await onSubmit(result);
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
                <Typography component="span" className="block text-black dark:text-white !text-sm leading-[16px] !mt-2">Choose Your Company LinkedIn Insights</Typography>

                {sections.map(sec => (
                    <Box key={sec.key} className="[&:not(:last-child)]:border-b-1 border-[#B9B9B9] dark:border-gray-700 py-4">
                        {/* section header */}
                        <Box display="flex gap-2" alignItems="center" className="mb-4">
                            <Typography variant="h6" className="inline-flex text-gray-900 dark:text-white !text-[18px] !font-semibold !mr-4">{sec.label}</Typography>
                            <Switch
                                checked={sectionState[sec.key].enabled}
                                onChange={handleToggleSection(sec.key)}
                                className="sm-circle"
                            />
                        </Box>

                        {/* two items per row */}
                        <Box className="flex flex-wrap -mx-4">
                            {sec.fields.map(field => (
                                <Box key={field.key} className="inline-flex max-w-1/2 sm:max-w-1/3 md:max-w-1/4 lg:max-w-1/5 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5 px-4">
                                    <FormControlLabel
                                        control={<Checkbox size="small" checked={true} className="circle-check" />}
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

            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleSave} >
                    {(isLoading) && (
                        <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {isLoading ? 'Saving…' : 'Save'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CompanyLinkedInProfileFieldSelection;
