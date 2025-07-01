import React, { useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import { useGetIndustriesQuery } from '@/store/api/masterDataApi';
import SectionLazyLoader from '@/components/SectionLazyLoader';
import { useGetIndustryQuestionsByIndustryIdQuery } from '@/store/api/industryQuestionApi';
import { useParams } from 'react-router-dom';
import { useCreateTemplateQuestionMutation } from '@/store/api/templateQuestionApi';
import { useCreateAgentNodeMutation } from '@/store/api/agentNodeApi';


const configureSchema = z.object({
    industry: z.string().min(1, 'Please select an industry'),
    questions: z.string().min(1, 'At least one question is required'),
    prompt: z.string().min(1, 'At least one question is required'),
    icp: z.string().min(1, 'ICP is required'),
    trainPositive: z.string().min(1, 'Positive example is required'),
    trainNegative: z.string().min(1, 'Negative example is required'),
});
type ConfigureForm = z.infer<typeof configureSchema>;

export interface ConfigureAnalyzerDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: ConfigureForm) => void;
    defaultValues?: Partial<ConfigureForm>;
}

export const ConfigureAnalyzerDialog: React.FC<ConfigureAnalyzerDialogProps> = ({
    open,
    onClose,
    onSubmit,
    defaultValues = {},
}) => {
    // const { id } = useParams<{ id: string }>(); //agentId
    // const templateId = new URLSearchParams(location.search).get("templateId")!;
    const { data: industries = [], isLoading: loadingIndustries, } = useGetIndustriesQuery();


    const {
        control,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors },
    } = useForm<ConfigureForm>({
        resolver: zodResolver(configureSchema),
        defaultValues: {
            icp: defaultValues.icp ?? ``,
            industry: defaultValues.industry ?? '',
            questions: defaultValues.questions ?? ``,
            prompt: defaultValues.prompt ?? ``,
            trainPositive: defaultValues.trainPositive ?? ``,
            trainNegative: defaultValues.trainNegative ?? ``,
        },
    });

    const [tabValue, setTabValue] = React.useState('AI_QUICK_START');
    const selectedIndustryId = watch('industry');
    const { data: industryQuestions = [], } = useGetIndustryQuestionsByIndustryIdQuery(selectedIndustryId ?? "", { skip: !selectedIndustryId })

    useEffect(() => {
        const combined = industryQuestions.map((q) => q.question).join("\n");
        setValue("questions", combined);
    }, [industryQuestions, setValue]);

    const handleChange = (event: React.SyntheticEvent, newValue: string) => {
        setTabValue(newValue);
        console.log(event)
    };

    // reset on open
    useEffect(() => {
        if (open) {
            reset()
        }
    }, [open, reset]);

    // helper to wire up contentEditable → RHF
    const renderEditable = (
        field: any,
        className: string,
        // placeholder = ''
    ) => {
        const ref = useRef<HTMLDivElement | null>(null);
        // keep div in sync
        useEffect(() => {
            if (ref.current && ref.current.innerText !== field.value) {
                ref.current.innerText = field.value;
            }
        }, [field.value]);
        return (
            <div
                contentEditable
                suppressContentEditableWarning
                ref={ref}
                className={className}
                // placeholder={placeholder}
                onInput={(e) =>
                    field.onChange((e.currentTarget as HTMLDivElement).innerText)
                }
                onBlur={(e) =>
                    field.onChange((e.currentTarget as HTMLDivElement).innerText)
                }
                style={{ whiteSpace: 'pre-wrap' }}
            />
        );
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '1344px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogContent>
                <Box sx={{ width: '100%' }}>
                    <Tabs
                        value={tabValue}
                        onChange={handleChange}
                        textColor="secondary"
                        indicatorColor="secondary"
                        aria-label="secondary tabs example"
                    >
                        <Tab value="AI_QUICK_START" label="AI Quick Start" />
                        <Tab value="INSTRUCT_YOUR_AGENT" label="Instruct your agent" />
                    </Tabs>
                </Box>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    {tabValue === 'AI_QUICK_START' && (<>

                        <div className="flex justify-end mb-4">
                            <Controller
                                name="industry"
                                control={control}
                                render={({ field }) => {
                                    if (loadingIndustries) return <SectionLazyLoader />
                                    return (<select
                                        {...field}
                                        className="w-48 h-11 px-4 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Select Industry</option>
                                        {industries.map((ind) => (
                                            <option key={ind.id} value={ind.id}> {ind.name} </option>
                                        ))}
                                    </select>)
                                }}
                            />
                            {errors.industry && (
                                <p className="ml-2 text-red-600">{errors.industry.message}</p>
                            )}
                            <button
                                type="button"
                                className="inline-flex items-center ml-4 py-2 px-3 bg-brand-600 hover:bg-brand-400 text-sm text-white font-semibold rounded-[8px] transition"
                            >
                                Custom Chat Bot
                            </button>
                        </div>

                        <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] my-4" />

                        {/* Questions */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                Questions
                            </label>
                            <Controller
                                name="questions"
                                control={control}
                                render={({ field }) =>
                                    renderEditable(
                                        field,
                                        'w-full h-30 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto'
                                    )
                                }
                            />
                            {errors.questions && (
                                <p className="mt-1 text-red-600">{errors.questions.message}</p>
                            )}
                        </div>

                        {/* ICP */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                ICP
                            </label>
                            <Controller
                                name="icp"
                                control={control}
                                render={({ field }) =>
                                    renderEditable(
                                        field,
                                        'w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto'
                                    )
                                }
                            />
                            {errors.icp && (
                                <p className="mt-1 text-red-600">{errors.icp.message}</p>
                            )}
                        </div>

                        {/* Train NLP */}
                        <div className="mb-4">
                            <span className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                Train NLP
                            </span>
                            <div className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-500 p-4 rounded-[8px]">
                                {/* Positive */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                        Positive
                                    </label>
                                    <Controller
                                        name="trainPositive"
                                        control={control}
                                        render={({ field }) =>
                                            renderEditable(
                                                field,
                                                'w-full h-24 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto'
                                            )
                                        }
                                    />
                                    {errors.trainPositive && (
                                        <p className="mt-1 text-red-600">
                                            {errors.trainPositive.message}
                                        </p>
                                    )}
                                </div>
                                {/* Negative */}
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                        Negative
                                    </label>
                                    <Controller
                                        name="trainNegative"
                                        control={control}
                                        render={({ field }) =>
                                            renderEditable(
                                                field,
                                                'w-full h-24 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto'
                                            )
                                        }
                                    />
                                    {errors.trainNegative && (
                                        <p className="mt-1 text-red-600">
                                            {errors.trainNegative.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>)}
                    {tabValue === 'INSTRUCT_YOUR_AGENT' && (<>
                        {/* Prompt */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                Prompt
                            </label>
                            <Controller
                                name="prompt"
                                control={control}
                                render={({ field }) =>
                                    renderEditable(
                                        field,
                                        'w-full h-30 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto'
                                    )
                                }
                            />
                            {errors.prompt && (
                                <p className="mt-1 text-red-600">{errors.prompt.message}</p>
                            )}
                        </div>
                    </>)}

                    {/* Save button */}
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="py-2 px-6 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
