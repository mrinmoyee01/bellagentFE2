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
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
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
        // require at least one field in any enabled section
        const totalSelected = form.sections.reduce((sum, sec) => {
            return sec.enabled ? sum + sec.selected.length : sum;
        }, 0);
        if (totalSelected < 1) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Please select at least one field overall.',
                path: ['sections'],
            });
        }
    });

type FormValues = z.infer<typeof FormSchema>;

export const CandidateLinkedInProfileFieldSelection: React.FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
}) => {

    const {
        control,
        handleSubmit,
        formState: { isSubmitting, isValid },
    } = useForm<FormValues>({
        resolver: zodResolver(FormSchema),
        mode: 'onChange',
        defaultValues: {
            sections: sections.map((sec) => ({
                key: sec.key,
                enabled: true,
                selected: sec.fields.map((f) => f.key),
            })),
        },
    });

    const onFormSubmit: SubmitHandler<FormValues> = async (values) => {
        const config: Record<string, { enabled: boolean; selected: string[] }> = {};
        values.sections.forEach(({ key, enabled, selected }) => {
            config[key] = { enabled, selected };
        });
        return await onSubmit(config);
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
                            {sec.fields.map(fieldOpt => (
                                <Grid key={fieldOpt.key} size={6}>
                                    <Controller
                                        name={`sections.${idx}.selected`}
                                        control={control}
                                        render={({ field }) => {
                                            const isChecked = field.value.includes(fieldOpt.key);
                                            return (
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            size="small"
                                                            disabled={!control._getWatch().sections[idx].enabled}
                                                            checked={isChecked}
                                                            onChange={() => {
                                                                if (isChecked) {
                                                                    field.onChange(field.value.filter((k) => k !== fieldOpt.key));
                                                                } else {
                                                                    field.onChange([...field.value, fieldOpt.key]);
                                                                }
                                                            }}
                                                        />
                                                    }
                                                    label={fieldOpt.label}
                                                />
                                            );
                                        }}
                                    />
                                </Grid>
                            ))}
                        </Grid>

                        <Divider sx={{ my: 2 }} />
                    </Box>
                ))}
            </DialogContent>
            <DialogActions>
                <Button disabled={isSubmitting} onClick={onClose}>Cancel</Button>
                <Button disabled={!isValid || isSubmitting} variant="contained" onClick={handleSubmit(onFormSubmit)}>
                    {(isSubmitting) && (
                        <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {isSubmitting ? 'Saving…' : 'Save'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CandidateLinkedInProfileFieldSelection;
