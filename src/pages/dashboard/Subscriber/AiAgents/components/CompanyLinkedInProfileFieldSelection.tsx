import React from 'react';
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
import { useForm, Controller, useWatch, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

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
            { key: 'name', label: 'Name' },
            { key: 'tagline', label: 'Tagline' },
            { key: 'description', label: 'Description' },
            { key: 'type', label: 'Type' },
            { key: 'url', label: 'Url' },
            { key: 'website', label: 'Website' },
            { key: 'public_id', label: 'Public ID' },
        ],
    },
    {
        key: 'branding',
        label: 'Branding',
        fields: [
            { key: 'logo[0].url', label: 'Primary Logo URL' },
            { key: 'background_cover[0].url', label: 'Background Cover URL' },
        ],
    },
    {
        key: 'industry',
        label: 'Industry & Specialties',
        fields: [
            { key: 'industries', label: 'Industries' },
            { key: 'specialities', label: 'Specialities' },
        ],
    },
    {
        key: 'staffLocation',
        label: 'Staff & Location',
        fields: [
            { key: 'staff_count', label: 'Staff Count' },
            { key: 'staff_count_range.from', label: 'Staff Range From' },
            { key: 'staff_count_range.to', label: 'Staff Range To' },
            { key: 'locations[0].city', label: 'City' },
            { key: 'locations[0].country', label: 'Country' },
            { key: 'locations[0].postal_code', label: 'Postal Code' },
            { key: 'locations[0].first_line', label: 'Address Line' },
        ],
    },
    {
        key: 'headquarters',
        label: 'Headquarters',
        fields: [
            { key: 'headquarter.city', label: 'Headquarter City' },
            { key: 'headquarter.country', label: 'Headquarter Country' },
            { key: 'headquarter.postal_code', label: 'Headquarter Postal Code' },
            { key: 'headquarter.geographic_area', label: 'Headquarter Geographic Area' },
        ],
    },
    {
        key: 'funding',
        label: 'Funding & Investment',
        fields: [
            { key: 'funding.last_round.type', label: 'Funding Last Round Type' },
            { key: 'funding.last_round.announced_on', label: 'Funding Announced On' },
            { key: 'funding.last_round.raised.amount', label: 'Funding Amount Raised' },
            { key: 'funding.rounds', label: 'Funding All Rounds' },
            { key: 'crunchbase_url', label: 'Crunchbase URL' },
        ],
    },
    {
        key: 'followersReach',
        label: 'Followers & Reach',
        fields: [
            { key: 'followers_count', label: 'Followers Count' },
            { key: 'claimable', label: 'Claimable' },
        ],
    },
];

//
// ── ZOD SCHEMAS ───────────────────────────────────────────────────────────────
//
const SectionSchema = z.object({
    key: z.string(),
    enabled: z.boolean(),
    selected: z.array(z.string()),
});

const FormSchema = z
    .object({
        sections: z.array(SectionSchema),
    })
    .superRefine((form, ctx) => {
        const totalSelected = form.sections.reduce((sum, sec) => {
            return sec.enabled ? sum + sec.selected.length : sum;
        }, 0);
        if (totalSelected < 1) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['sections'],
                message: 'Please select at least one field.',
            });
        }
    });

type FormValues = z.infer<typeof FormSchema>;

//
// ── COMPONENT ────────────────────────────────────────────────────────────────
//
export const CompanyLinkedInProfileFieldSelection: React.FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
}) => {
    const {
        control,
        handleSubmit,
        formState: { isSubmitting, isValid, errors },
    } = useForm<FormValues>({
        resolver: zodResolver(FormSchema),
        mode: 'onChange',
        defaultValues: {
            sections: sections.map(sec => ({
                key: sec.key,
                enabled: true,
                selected: sec.fields.map(f => f.key),
            })),
        },
    });

    // watch entire sections array to read `.enabled`
    const watchedSections = useWatch({ control, name: 'sections' });

    const onFormSubmit: SubmitHandler<FormValues> = async values => {
        const config: Record<string, { enabled: boolean; selected: string[] }> = {};
        values.sections.forEach(({ key, enabled, selected }) => {
            config[key] = { enabled, selected };
        });
        await onSubmit(config);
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

                {sections.map((sec, idx) => (
                    <Box key={sec.key} mt={3}>
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Typography variant="h6">{sec.label}</Typography>
                            <Controller
                                name={`sections.${idx}.enabled`}
                                control={control}
                                render={({ field }) => (
                                    <Switch {...field} checked={field.value} />
                                )}
                            />
                        </Box>

                        <Grid container spacing={1} sx={{ ml: 1 }}>
                            <Controller
                                name={`sections.${idx}.selected`}
                                control={control}
                                render={({ field }) => (
                                    <>
                                        {sec.fields.map(f => {
                                            const enabled = watchedSections[idx].enabled;
                                            const checked = field.value.includes(f.key);
                                            return (
                                                <Grid key={f.key} size={{ xs: 6 }}>
                                                    <FormControlLabel
                                                        control={
                                                            <Checkbox
                                                                size="small"
                                                                disabled={!enabled}
                                                                checked={checked}
                                                                onChange={() => {
                                                                    const next = checked
                                                                        ? field.value.filter(k => k !== f.key)
                                                                        : [...field.value, f.key];
                                                                    field.onChange(next);
                                                                }}
                                                            />
                                                        }
                                                        label={f.label}
                                                    />
                                                </Grid>
                                            );
                                        })}
                                    </>
                                )}
                            />
                        </Grid>

                        <Divider sx={{ my: 2 }} />
                    </Box>
                ))}

                {errors.sections && (
                    <Typography color="error" sx={{ mt: 1 }}>
                        {(errors.sections as any).message}
                    </Typography>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit(onFormSubmit)}
                    disabled={!isValid || isSubmitting}
                >
                    {isSubmitting ? 'Saving…' : 'Save'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CompanyLinkedInProfileFieldSelection;
