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
            { key: 'location', label: 'Location' },
            { key: 'country', label: 'Country' },
            { key: 'connections', label: 'Connections' },
            { key: 'followers', label: 'Followers' },
            { key: 'summary', label: 'Summary' },
        ],
    },
    {
        key: 'profilePics',
        label: 'Profile Pictures',
        fields: [
            { key: 'profile_picture', label: 'Profile Picture URLs' },
            { key: 'background_picture', label: 'Background Picture URLs' },
        ],
    },
    {
        key: 'experience',
        label: 'Experience',
        fields: [
            { key: 'company.name', label: 'Company Name' },
            { key: 'position', label: 'Position' },
            { key: 'start', label: 'Start Date' },
            { key: 'end', label: 'End Date' },
            { key: 'location', label: 'Location' },
            { key: 'employmentType', label: 'Employment Type' },
            { key: 'skills', label: 'Skills' },
        ],
    },
    {
        key: 'education',
        label: 'Education',
        fields: [
            { key: 'educations[0].school.full_name', label: 'School Name' },
            { key: 'degree', label: 'Degree' },
            { key: 'major', label: 'Major' },
            { key: 'description', label: 'Description' },
            { key: 'start', label: 'Start Date' },
            { key: 'end', label: 'End Date' },
            { key: 'skills', label: 'Education Skills' },
        ],
    },
    {
        key: 'skills',
        label: 'Skills',
        fields: [{ key: 'skills', label: 'Skills Array' }],
    },
    {
        key: 'languages',
        label: 'Languages',
        fields: [{ key: 'languages', label: 'Languages Array' }],
    },
    {
        key: 'customCta',
        label: 'Custom CTA / Link',
        fields: [
            { key: 'link.text', label: 'Link Text' },
            { key: 'link.href', label: 'Link URL' },
        ],
    },
    {
        key: 'accountInfo',
        label: 'Account Info',
        fields: [
            { key: 'is_premium', label: 'Premium Status' },
            { key: 'is_creator', label: 'Creator Mode' },
            { key: 'is_open_to_work', label: 'Open to Work' },
            { key: 'is_hiring', label: 'Hiring' },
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
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>Enrich With LinkedIn Insights</DialogTitle>
            <DialogContent dividers>
                <Typography variant="body2" gutterBottom>
                    Process
                </Typography>
                <Typography variant="subtitle2" gutterBottom>
                    Choose Your User LinkedIn Insights
                </Typography>

                {sections.map(sec => (
                    <Box key={sec.key} mt={3}>
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Typography variant="h6">{sec.label}</Typography>
                            <Switch
                                checked={sectionState[sec.key].enabled}
                                onChange={handleToggleSection(sec.key)}
                            />
                        </Box>

                        <Grid container spacing={1} sx={{ ml: 1 }}>
                            {sec.fields.map(field => (
                                <Grid key={field.key} size={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                size="small"
                                                disabled={!sectionState[sec.key].enabled}
                                                checked={sectionState[sec.key].selected.has(field.key)}
                                                onChange={handleToggleField(sec.key, field.key)}
                                            />
                                        }
                                        label={field.label}
                                    />
                                </Grid>
                            ))}
                        </Grid>

                        <Divider sx={{ my: 2 }} />
                    </Box>
                ))}
            </DialogContent>
            <DialogActions>
                <Button disabled={isLoading} onClick={onClose}>Cancel</Button>
                <Button disabled={isLoading} variant="contained" onClick={handleSave}>
                    {(isLoading) && (
                        <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {isLoading ? 'Saving…' : 'Save'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CandidateLinkedInProfileFieldSelection;
