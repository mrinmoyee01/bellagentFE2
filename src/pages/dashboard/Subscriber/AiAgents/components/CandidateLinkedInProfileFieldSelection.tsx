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
            { key: 'fullName', label: 'Full Name' },
            { key: 'firstName', label: 'First Name' },
            { key: 'lastName', label: 'Last Name' },
            { key: 'headline', label: 'Headline' },
            { key: 'location', label: 'Location' },
            { key: 'country', label: 'Country' },
            { key: 'connections', label: 'Connections' },
            { key: 'followers', label: 'Followers' },
            { key: 'linkedinUrl', label: 'LinkedIn URL' },
        ],
    },
    {
        key: 'profilePics',
        label: 'Profile Pictures',
        fields: [
            { key: 'field', label: 'Field' },
            { key: 'profilePictureUrls', label: 'Profile Picture URLs' },
            { key: 'backgroundImages', label: 'Background Images' },
        ],
    },
    {
        key: 'experience',
        label: 'Experience',
        fields: [
            { key: 'companyName', label: 'Company Name' },
            { key: 'position', label: 'Position' },
            { key: 'startDate', label: 'Start Date' },
            { key: 'endDate', label: 'End Date' },
            { key: 'locationExp', label: 'Location' },
            { key: 'employmentType', label: 'Employment Type' },
            { key: 'skillsExp', label: 'Skills' },
        ],
    },
    {
        key: 'education',
        label: 'Education',
        fields: [
            { key: 'schoolName', label: 'School Name' },
            { key: 'degree', label: 'Degree' },
            { key: 'major', label: 'Major' },
            { key: 'descriptionEdu', label: 'Description' },
            { key: 'startDateEdu', label: 'Start Date' },
            { key: 'endDateEdu', label: 'End Date' },
            { key: 'skillsEdu', label: 'Education Skills' },
        ],
    },
    {
        key: 'skills',
        label: 'Skills',
        fields: [
            { key: 'skillsList', label: 'Skills' },
        ],
    },
    {
        key: 'customCta',
        label: 'Custom CTA / Link',
        fields: [
            { key: 'ctaText', label: 'Text' },
            { key: 'ctaUrl', label: 'URL' },
        ],
    },
    {
        key: 'accountInfo',
        label: 'Account Info',
        fields: [
            { key: 'premiumStatus', label: 'Premium Status' },
            { key: 'creatorMode', label: 'Creator Mode' },
            { key: 'openToWork', label: 'Open to Work' },
            { key: 'hiring', label: 'Hiring' },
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

    const handleSave = () => {
        const result: Record<string, { enabled: boolean; selected: string[] }> = {};
        Object.entries(sectionState).forEach(([key, { enabled, selected }]) => {
            result[key] = { enabled, selected: Array.from(selected) };
        });
        onSubmit(result);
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
                        {/* Section header with toggle */}
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Typography variant="h6">{sec.label}</Typography>
                            <Switch
                                checked={sectionState[sec.key].enabled}
                                onChange={handleToggleSection(sec.key)}
                            />
                        </Box>

                        {/* Fields grid */}
                        <Grid container spacing={1} sx={{ ml: 1 }}>
                            {sec.fields.map(field => (
                                <Grid
                                    size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
                                    key={field.key}
                                >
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
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleSave}>Save</Button>
            </DialogActions>
        </Dialog>
    );
};


export default CandidateLinkedInProfileFieldSelection