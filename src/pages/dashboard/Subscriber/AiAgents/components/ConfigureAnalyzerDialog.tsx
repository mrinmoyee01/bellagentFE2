import React, { useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Box,
    Button,
    TextField,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useGetIndustriesQuery } from '@/store/api/masterDataApi';
import { useGetIndustryDefaultsByIndustryQuery, } from '@/store/api/industryDefaultsApi';

const configureAnalyzerSchema = z.object({
    industry: z.string().nonempty('Industry is required'),
    icpQuestions: z
        .string()
        .nonempty('At least one ICP question is required'),
    icpCriteria: z
        .string()
        .nonempty('ICP criteria must not be empty'),
    positiveScenarios: z
        .string()
        .nonempty('Positive scenarios must not be empty'),
    negativeScenarios: z
        .string()
        .nonempty('Negative scenarios must not be empty'),
    knowledgeSource: z
        .string()
        .nonempty('Knowledge source must not be empty'),
    upload: z
        .any()
        .optional(),
    confidenceThreshold: z
        .number({ invalid_type_error: 'Confidence must be a number' })
        .min(0, 'Min is 0')
        .max(100, 'Max is 100'),
});
type FormValues = z.infer<typeof configureAnalyzerSchema>;

export interface ConfigureAnalyzerDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (prompt: string, formData: FormValues) => void;
}

export const ConfigureAnalyzerDialog: React.FC<ConfigureAnalyzerDialogProps> = ({
    open,
    onClose,
    onSubmit,
}) => {
    // fetch all industries
    const { data: industries = [], } = useGetIndustriesQuery();

    // init form
    const {
        control,
        handleSubmit,
        watch,
        setValue,
        // formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(configureAnalyzerSchema),
        defaultValues: {
            industry: '',
            icpQuestions: '',
            icpCriteria: '',
            positiveScenarios: '',
            negativeScenarios: '',
            knowledgeSource: 'Utilize the additional knowledge source uploaded to assist with handling the conversation. This knowledge can include product details, industry-specific insights, customer pain points, or any other relevant data that will help you ask the right questions and qualify the lead.',
            upload: undefined as any,
            confidenceThreshold: 85,
        },
    });

    const uploadedFile = watch('upload')?.[0];
    const selectedIndustryId = watch('industry');

    // fetch defaults for selected industry
    const {
        data: defaults,
        isError: errorDefaults,
    } = useGetIndustryDefaultsByIndustryQuery(selectedIndustryId, {
        skip: !selectedIndustryId,    // skip until an industry is chosen
    });

    // when defaults arrive, populate the form
    useEffect(() => {
        // If no industry selected OR API returned "not found", clear all four fields
        if (!selectedIndustryId || errorDefaults) {
            setValue('icpQuestions', '');
            setValue('icpCriteria', '');
            setValue('positiveScenarios', '');
            setValue('negativeScenarios', '');
            return;
        }

        // Otherwise if we have valid defaults, populate them
        if (defaults) {
            setValue('icpQuestions', defaults.icpQuestions.join('\n'));
            setValue('icpCriteria', defaults.icpProfile.join('\n'));
            setValue('positiveScenarios', defaults.positiveScenarios.join('\n'));
            setValue('negativeScenarios', defaults.negativeScenarios.join('\n'));
        }
    }, [selectedIndustryId, defaults, errorDefaults, setValue]);

    const onFormSubmit = (formData: FormValues) => {
        const industryName = industries.find((ind) => ind.id === formData.industry)?.name || formData.industry;

        const prompt = `You are a Sales Expert tasked with qualifying inbound sales leads based on the selected industry, Ideal Customer Profile (ICP), positive and negative scenarios, and an additional knowledge source provided to assist with conversation management. Your goal is to engage with the lead, ask 6-8 qualifying questions, and evaluate whether they are a good fit for your product or service.

Industry: ${industryName}

ICP Questions:
${formData.icpQuestions}

Ideal Customer Profile (ICP): ${formData.icpCriteria}
Positive Scenarios: ${formData.positiveScenarios}
Negative Scenarios: ${formData.negativeScenarios}

Knowledge Source: ${formData.knowledgeSource}

Instructions:
• Positive Scenarios: If the lead fits your positive scenarios, mark them as qualified.
• Negative Scenarios: If the lead fits the negative scenarios, mark them as unqualified.
• Confidence Score: After evaluating the conversation, provide a confidence score based on the lead's responses and how well they align with the ICP.
A confidence score of ${formData.confidenceThreshold} or higher means the lead is qualified, else unqualified.

Post-Conversation Evaluation:
Provide a qualification status {qualified/unqualified} based on the lead's responses and your evaluation.
Share the confidence score (0-100) and provide a brief summary explaining the reasoning behind your qualification decision.`;

        onSubmit(prompt, formData);
    };



    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: 900, borderRadius: 2 } }}
        >
            <DialogContent>
                <form onSubmit={handleSubmit(onFormSubmit)}>
                    <Typography
                        component="div"
                        variant="body2"
                        sx={{
                            fontFamily: 'monospace',
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.5,
                        }}
                    >
                        {`You are a Sales Expert tasked with qualifying inbound sales leads based on the selected industry, Ideal Customer Profile (ICP), positive and negative scenarios, and an additional knowledge source provided to assist with conversation management. Your goal is to engage with the lead, ask 6-8 qualifying questions, and evaluate whether they are a good fit for your product or service.`}
                        <br /><br />

                        {/* Industry inline select */}
                        Industry:{' '}
                        <Controller
                            name="industry"
                            control={control}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <FormControl
                                    variant="standard"
                                    sx={{
                                        display: 'inline-block',
                                        verticalAlign: 'middle',
                                        minWidth: 180,
                                    }}
                                >
                                    <InputLabel id="industry-label">Select</InputLabel>
                                    <Select
                                        {...field}
                                        labelId="industry-label"
                                        label="Select"
                                    >
                                        {industries.map((ind) => (
                                            <MenuItem key={ind.id} value={ind.id}>
                                                {ind.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            )}
                        />
                        <br /><br />

                        ICP Questions:
                        <Box component="span" sx={{ ml: 2 }}>
                            <Box sx={{ mb: 1 }}>
                                <Controller
                                    name={`icpQuestions`}
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            variant="standard"
                                            size="small"
                                            placeholder={`Question `}
                                            multiline
                                            minRows={3}
                                            maxRows={6}
                                            sx={{
                                                display: 'inline-block',
                                                width: 360,
                                                verticalAlign: 'middle',
                                            }}
                                        />
                                    )}
                                />
                            </Box>
                        </Box>
                        <br />

                        {/* ICP Criteria */}
                        Ideal Customer Profile (ICP):{' '}
                        <Controller
                            name="icpCriteria"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    variant="standard"
                                    size="small"
                                    multiline
                                    rows={2}
                                    sx={{
                                        display: 'inline-block',
                                        width: 500,
                                        verticalAlign: 'top',
                                    }}
                                />
                            )}
                        />
                        <br /><br />

                        {/* Positive Scenarios */}
                        Positive Scenarios:{' '}
                        <Controller
                            name="positiveScenarios"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    variant="standard"
                                    size="small"
                                    multiline
                                    rows={2}
                                    sx={{
                                        display: 'inline-block',
                                        width: 500,
                                        verticalAlign: 'top',
                                    }}
                                />
                            )}
                        />
                        <br /><br />

                        {/* Negative Scenarios */}
                        Negative Scenarios:{' '}
                        <Controller
                            name="negativeScenarios"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    variant="standard"
                                    size="small"
                                    multiline
                                    rows={2}
                                    sx={{
                                        display: 'inline-block',
                                        width: 500,
                                        verticalAlign: 'top',
                                    }}
                                />
                            )}
                        />
                        <br /><br />

                        {/* Knowledge Source upload */}
                        Knowledge Source:{' '}
                        <Controller
                            name="upload"
                            control={control}
                            render={({ field }) => (
                                <>
                                    {!uploadedFile ? (
                                        <input
                                            type="file"
                                            accept=".pdf"
                                            onChange={(e) => field.onChange(e.target.files)}
                                            style={{ display: 'inline-block', verticalAlign: 'middle' }}
                                        />
                                    ) : (
                                        <span className="inline-flex items-center space-x-2">
                                            <Typography variant="body2">{uploadedFile.name}</Typography>
                                            <Button
                                                size="small"
                                                color="secondary"
                                                onClick={() => field.onChange(undefined)}
                                            >
                                                Remove File
                                            </Button>
                                        </span>
                                    )}
                                </>
                            )}
                        />
                        <br />
                        <Controller
                            name="knowledgeSource"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    variant="standard"
                                    size="small"
                                    multiline
                                    rows={2}
                                    sx={{
                                        display: 'inline-block',
                                        width: 500,
                                        verticalAlign: 'top',
                                    }}
                                />
                            )}
                        />
                        <br /><br />
                        <br /><br />

                        {`Instructions:
• Positive Scenarios: If the lead fits your positive scenarios, mark them as qualified.
• Negative Scenarios: If the lead fits the negative scenarios, mark them as unqualified.
• Confidence Score: After evaluating the conversation, provide a confidence score based on the lead's responses and how well they align with the ICP.`}
                        <br />

                        A confidence score of{' '}
                        <Controller
                            name="confidenceThreshold"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    variant="standard"
                                    size="small"
                                    type="number"
                                    sx={{ display: 'inline-block', width: 60, verticalAlign: 'middle' }}
                                />
                            )}
                        />
                        {' '}or higher means the lead is qualified, else unqualified.
                        <br /><br />

                        {`Post-Conversation Evaluation:
Provide a qualification status qualified/unqualified based on the lead's responses and your evaluation.
Share the confidence score (0-100) and provide a brief summary explaining the reasoning behind your qualification decision.`}
                    </Typography>

                    <Box textAlign="center" mt={3}>
                        <Button variant="contained" type="submit">
                            Save
                        </Button>
                    </Box>
                </form>
            </DialogContent>
        </Dialog >
    );
};
