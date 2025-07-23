import React, { useEffect } from 'react';
import {
    Dialog,
    DialogContent,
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
                    {/* Prompt description */}
                    <div style={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                        You are a Sales Expert tasked with qualifying inbound sales leads based on the selected industry,
                        Ideal Customer Profile (ICP), positive and negative scenarios, and an additional knowledge source
                        provided to assist with conversation management. Your goal is to engage with the lead, ask 6-8
                        qualifying questions, and evaluate whether they are a good fit for your product or service.
                    </div>

                    {/* Industry */}
                    <div style={{ marginTop: '1rem' }}>
                        <label htmlFor="industry">Industry:</label>{' '}
                        <Controller
                            name="industry"
                            control={control}
                            render={({ field }) => (
                                <select {...field} id="industry">
                                    <option value="">Select</option>
                                    {industries.map(ind => (
                                        <option key={ind.id} value={ind.id}>
                                            {ind.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        />
                    </div>

                    {/* ICP Questions */}
                    <div style={{ marginTop: '1rem' }}>
                        <label htmlFor="icpQuestions">ICP Questions:</label><br />
                        <Controller
                            name="icpQuestions"
                            control={control}
                            render={({ field }) => (
                                <textarea
                                    {...field}
                                    id="icpQuestions"
                                    rows={3}
                                    style={{ width: 360 }}
                                    placeholder="Question"
                                />
                            )}
                        />
                    </div>

                    {/* ICP Criteria */}
                    <div style={{ marginTop: '1rem' }}>
                        <label htmlFor="icpCriteria">Ideal Customer Profile (ICP):</label><br />
                        <Controller
                            name="icpCriteria"
                            control={control}
                            render={({ field }) => (
                                <textarea
                                    {...field}
                                    id="icpCriteria"
                                    rows={2}
                                    style={{ width: 500 }}
                                />
                            )}
                        />
                    </div>

                    {/* Positive Scenarios */}
                    <div style={{ marginTop: '1rem' }}>
                        <label htmlFor="positiveScenarios">Positive Scenarios:</label><br />
                        <Controller
                            name="positiveScenarios"
                            control={control}
                            render={({ field }) => (
                                <textarea
                                    {...field}
                                    id="positiveScenarios"
                                    rows={2}
                                    style={{ width: 500 }}
                                />
                            )}
                        />
                    </div>

                    {/* Negative Scenarios */}
                    <div style={{ marginTop: '1rem' }}>
                        <label htmlFor="negativeScenarios">Negative Scenarios:</label><br />
                        <Controller
                            name="negativeScenarios"
                            control={control}
                            render={({ field }) => (
                                <textarea
                                    {...field}
                                    id="negativeScenarios"
                                    rows={2}
                                    style={{ width: 500 }}
                                />
                            )}
                        />
                    </div>

                    {/* Knowledge Source upload */}
                    <div style={{ marginTop: '1rem' }}>
                        <label htmlFor="upload">Knowledge Source (PDF):</label>{' '}
                        <Controller
                            name="upload"
                            control={control}
                            render={({ field }) => (
                                !uploadedFile ? (
                                    <input
                                        type="file"
                                        id="upload"
                                        accept=".pdf"
                                        onChange={e => field.onChange(e.target.files)}
                                    />
                                ) : (
                                    <span>
                                        {uploadedFile.name}{' '}
                                        <button type="button" onClick={() => field.onChange(undefined)}>
                                            Remove File
                                        </button>
                                    </span>
                                )
                            )}
                        />
                    </div>

                    {/* Knowledge Source text */}
                    <div style={{ marginTop: '1rem' }}>
                        <label htmlFor="knowledgeSource">Knowledge Source Text:</label><br />
                        <Controller
                            name="knowledgeSource"
                            control={control}
                            render={({ field }) => (
                                <textarea
                                    {...field}
                                    id="knowledgeSource"
                                    rows={2}
                                    style={{ width: 500 }}
                                />
                            )}
                        />
                    </div>

                    {/* Instructions block */}
                    <div style={{ whiteSpace: 'pre-wrap', marginTop: '1.5rem' }}>
                        Instructions:
                        • Positive Scenarios: If the lead fits your positive scenarios, mark them as qualified.
                        • Negative Scenarios: If the lead fits the negative scenarios, mark them as unqualified.
                        • After evaluating the conversation, provide a confidence score and summary.
                    </div>

                    {/* Confidence Threshold */}
                    <div style={{ marginTop: '1rem' }}>
                        <label htmlFor="confidenceThreshold">Confidence Threshold (%):</label>{' '}
                        <Controller
                            name="confidenceThreshold"
                            control={control}
                            render={({ field }) => (
                                <input
                                    {...field}
                                    id="confidenceThreshold"
                                    type="number"
                                    style={{ width: 60 }}
                                />
                            )}
                        />
                    </div>

                    {/* Submit */}
                    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                        <button type="submit">Save</button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );

};
