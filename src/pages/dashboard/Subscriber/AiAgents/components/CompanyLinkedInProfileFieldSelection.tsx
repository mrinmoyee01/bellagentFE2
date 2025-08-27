import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Switch,
    FormControlLabel,
    Checkbox,
    Box,
} from '@mui/material';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useEffect, useMemo, type FC } from 'react';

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
    isEdit: boolean;
    initialConfig?: Record<string, { enabled: boolean; selected: FieldOption[] }>;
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
            { key: 'url', label: 'LinkedIn URL' },
            { key: 'website', label: 'Website' },
            { key: 'public_id', label: 'Public id' },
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

const formSchema = z
    .object(
        Object.fromEntries(sections.map(sec => [sec.key, z.boolean()])) as Record<typeof sections[number]['key'], z.ZodType<boolean>>
    )
    .refine(
        (vals) => Object.values(vals).some(Boolean),
        {
            message: 'Please enable at least one section',
            path: [sections[0].key],
        }
    );

type FormValues = z.infer<typeof formSchema>;

export const CompanyLinkedInProfileFieldSelection: FC<ModalProps> = ({
    open,
    onClose,
    onSubmit,
    isEdit,
    initialConfig,
}) => {
    const {
        control,
        handleSubmit,
        formState: { isValid, errors, isSubmitting },
        trigger,
        reset
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        mode: 'onChange',
        defaultValues: Object.fromEntries(sections.map(sec => [sec.key, true])) as FormValues,
    });

    /** Map initialConfig -> boolean flags for section switches */
    const computedDefaults = useMemo(() => {
        return Object.fromEntries(
            sections.map((sec) => [sec.key, !!initialConfig?.[sec.key]?.enabled])
        ) as FormValues;
    }, [initialConfig]);

    /** When modal opens, populate defaults (edit flow) */
    useEffect(() => {
        if (open && isEdit) reset(computedDefaults);
    }, [open, computedDefaults,]);

    const onFormSubmit: SubmitHandler<FormValues> = async (vals) => {
        const cfg: Record<string, { enabled: boolean; selected: FieldOption[] }> = {};
        sections.forEach((sec) => {
            const enabled = vals[sec.key];
            cfg[sec.key] = {
                enabled,
                selected: enabled ? sec.fields : [],
            };
        });
        await onSubmit(cfg);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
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
                <Typography component="span" className="block text-gray-700 dark:text-gray-100 !text-sm !font-medium leading-[24px]">
                    Process
                </Typography>
                <Typography component="span" className="block text-black dark:text-white !text-sm leading-[16px] !mt-2">
                    Choose Your Company LinkedIn Insights
                </Typography>

                {sections.map((sec) => (
                    <Controller
                        key={sec.key}
                        name={sec.key as keyof FormValues}
                        control={control}
                        render={({ field }) => (
                            <Box className="[&:not(:last-child)]:border-b-1 border-[#B9B9B9] dark:border-gray-700 py-4">
                                {/* Section Header */}
                                <Box display="flex" gap={2} alignItems="center" className="mb-4">
                                    <Typography variant="h6" className="inline-flex text-gray-900 dark:text-white !text-[18px] !font-semibold !mr-4">
                                        {sec.label}
                                    </Typography>
                                    <Switch
                                        {...field}
                                        checked={field.value}
                                        onChange={(_, checked) => {
                                            field.onChange(checked);
                                            trigger();
                                        }}
                                        className="sm-circle"
                                        disabled={!!isEdit}
                                    />
                                </Box>

                                {/* Fields - only shown if section enabled */}
                                {field.value && (
                                    <Box className="flex flex-wrap -mx-4">
                                        {sec.fields.map((fieldItem) => (
                                            <Box
                                                key={fieldItem.key}
                                                className="inline-flex max-w-1/2 sm:max-w-1/3 md:max-w-1/4 lg:max-w-1/5 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5 px-4"
                                            >
                                                <FormControlLabel
                                                    control={<Checkbox size="small" checked className="circle-check" />}
                                                    label={
                                                        <span className="text-black dark:text-white text-sm leading-[22px] font-normal">
                                                            {fieldItem.label}
                                                        </span>
                                                    }
                                                    className="checkbox-formlabel"
                                                />
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </Box>
                        )}
                    />
                ))}

                {errors[sections[0].key]?.message && (
                    <Typography color="error" align="right" sx={{ mt: 2 }}>
                        {errors[sections[0].key]?.message}
                    </Typography>
                )}
            </DialogContent>

            <DialogActions className="flex !justify-between sm:!justify-end !p-4 !pb-5">
                <button disabled={isSubmitting} onClick={onClose} className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer mr-6">
                    Cancel
                </button>
                <button
                    onClick={handleSubmit(onFormSubmit)}
                    disabled={!isValid || isSubmitting}
                    className="inline-flex items-center justify-center min-w-25 sm:min-w-40 max-w-full py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                >
                    {isSubmitting && (
                        <div className="inline-flex mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    )}
                    {isSubmitting ? 'Saving…' : 'Save'}
                </button>
            </DialogActions>
        </Dialog>
    );
};

export default CompanyLinkedInProfileFieldSelection;