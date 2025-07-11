// CompanyLinkedInProfileFieldSelection.tsx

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

// Define all company sections and fields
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
            { key: 'logo0_url', label: 'Logo[0].Url (Primary Image)' },
            { key: 'background_cover0_url', label: 'Background_cover[0].Url' },
        ],
    },
    {
        key: 'industry',
        label: 'Industry & Specialties',
        fields: [
            { key: 'industries', label: 'Industries (Array)' },
            { key: 'specialities', label: 'Specialities' },
        ],
    },
    {
        key: 'staffLocation',
        label: 'Staff & Location',
        fields: [
            { key: 'staff_count', label: 'Staff_count' },
            { key: 'staff_count_range_from', label: 'Staff_count_range.From' },
            { key: 'staff_count_range_to', label: 'Staff_count_range.To' },
            {
                key: 'locations0_city_country_postal_first_line',
                label: 'Locations[0].City, Country, Postal_code, First_line',
            },
        ],
    },
    {
        key: 'headquarters',
        label: 'Headquarters',
        fields: [
            { key: 'headquarter_city', label: 'Headquarter.City' },
            { key: 'headquarter_country', label: 'Headquarter.Country' },
            { key: 'headquarter_postal_code', label: 'Headquarter.Postal_code' },
            { key: 'headquarter_geographic_area', label: 'Headquarter.Geographic_area' },
        ],
    },
    {
        key: 'funding',
        label: 'Funding & Investment',
        fields: [
            { key: 'funding_last_round_type', label: 'Funding.Last_round.Type' },
            { key: 'funding_last_round_announced_on', label: 'Funding.Last_round.Annnounced_on' },
            { key: 'funding_last_round_raised_amount', label: 'Funding.Last_round.Raised.Amount' },
            { key: 'funding_rounds', label: 'Funding.Rounds' },
            { key: 'crunchbase_url', label: 'Crunchbase_url' },
        ],
    },
    {
        key: 'followersReach',
        label: 'Followers & Reach',
        fields: [
            { key: 'followers_count', label: 'Followers_count' },
            { key: 'claimable', label: 'Claimable' },
        ],
    },
];

export const CompanyLinkedInProfileFieldSelection: React.FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
}) => {
    // Initialize state: each section enabled + all fields selected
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

    // Toggle entire section on/off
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

    // Toggle individual field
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

    // On Save, serialize state into plain arrays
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
                    Choose Your Company LinkedIn Insights
                </Typography>

                {sections.map(sec => (
                    <Box key={sec.key} mt={3}>
                        {/* Section header with switch */}
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Typography variant="h6">{sec.label}</Typography>
                            <Switch
                                checked={sectionState[sec.key].enabled}
                                onChange={handleToggleSection(sec.key)}
                            />
                        </Box>

                        {/* Responsive grid of checkboxes */}
                        <Grid container spacing={1} sx={{ ml: 1 }}>
                            {sec.fields.map(field => (
                                <Grid
                                    key={field.key}
                                    size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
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
                <Button variant="contained" onClick={handleSave}>
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CompanyLinkedInProfileFieldSelection;
