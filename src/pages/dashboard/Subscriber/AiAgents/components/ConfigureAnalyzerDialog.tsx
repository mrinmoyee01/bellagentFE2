import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { useGetIndustriesQuery } from '@/store/api/masterDataApi';
import SectionLazyLoader from '@/components/SectionLazyLoader';
import { useGetIndustryQuestionsByIndustryIdQuery } from '@/store/api/industryQuestionApi';
import { Paper, ClickAwayListener } from '@mui/material';

const configureSchema = z.object({
    industry: z.string().min(1, 'Please select an industry'),
    questions: z.string().min(1, 'At least one question is required'),
    prompt: z.string().min(1, 'At least one question is required'),
    icp: z.string().min(1, 'ICP is required'),
    trainPositive: z.string().min(1, 'Positive example is required'),
    trainNegative: z.string().min(1, 'Negative example is required'),
});
type ConfigureForm = z.infer<typeof configureSchema>;

interface EditableProps {
    field: any;
    className: string;
}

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
    const { data: industries = [], isLoading: loadingIndustries } = useGetIndustriesQuery();
    const [tabValue, setTabValue] = useState('AI_QUICK_START');
    const [showCustomBotBox, setShowCustomBotBox] = useState(false);

    const {
        control,
        // handleSubmit,
        reset,
        setValue,
        watch,
        trigger,
        formState: { errors },
    } = useForm<ConfigureForm>({
        resolver: zodResolver(configureSchema),
        defaultValues: {
            icp: defaultValues.icp ?? '',
            industry: defaultValues.industry ?? '',
            questions: defaultValues.questions ?? '',
            prompt: defaultValues.prompt ?? '',
            trainPositive: defaultValues.trainPositive ?? '',
            trainNegative: defaultValues.trainNegative ?? '',
        },
    });

    const selectedIndustryId = watch('industry');
    const { data: industryQuestions = [] } = useGetIndustryQuestionsByIndustryIdQuery(
        selectedIndustryId ?? '',
        { skip: !selectedIndustryId }
    );

    useEffect(() => {
        const combined = industryQuestions.map((q) => q.question).join('\n');
        setValue('questions', combined);
    }, [industryQuestions, setValue]);

    useEffect(() => {
        if (open) {
            reset();
            setTabValue('AI_QUICK_START');
            setShowCustomBotBox(false);
        }
    }, [open, reset]);

    const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
        setTabValue(newValue);
        console.log(event);
    };

    const handleSmartSubmit = async () => {
        if (tabValue === 'AI_QUICK_START') {
            const isValid = await trigger([
                'industry',
                'questions',
                'icp',
                'trainPositive',
                'trainNegative',
            ]);
            if (isValid) {
                setTabValue('INSTRUCT_YOUR_AGENT');
            }
        } else if (tabValue === 'INSTRUCT_YOUR_AGENT') {
            const isValid = await trigger(); // full form
            if (isValid) {
                const fullData = watch();
                onSubmit(fullData);
            }
        }
    };

    const EditableDiv: React.FC<EditableProps> = ({ field, className }) => {
        const ref = useRef<HTMLDivElement | null>(null);

        useEffect(() => {
            if (ref.current && ref.current.innerText !== field.value) {
                ref.current.innerText = field.value;
            }
        }, [field.value]);

        const handleChange = (e: React.FormEvent<HTMLDivElement>) => {
            const text = (e.currentTarget.innerText || '').trim();
            field.onChange(text);
        };

        return (
            <div
                contentEditable
                suppressContentEditableWarning
                ref={ref}
                className={className}
                onInput={handleChange}
                onBlur={handleChange}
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
                <div className="flex flex-col lg:flex-row justify-between items-start mb-4">
                    <Tabs
                        value={tabValue}
                        onChange={handleTabChange}
                        textColor="secondary"
                        indicatorColor="secondary"
                        aria-label="secondary tabs example"
                        variant="scrollable"
                        scrollButtons={false}
                    >
                        <Tab className='cursor-pointer' value="AI_QUICK_START" label="AI Quick Start" />
                        <Tab className='cursor-pointer' value="INSTRUCT_YOUR_AGENT" label="Instruct your agent" />
                    </Tabs>
                    <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 my-4 lg:hidden"></div>
                    <div className="inline-flex flex-wrap gap-4 justify-end w-full lg:w-auto">
                        <div className="inline-flex flex-col">
                            <Controller
                                name="industry"
                                control={control}
                                render={({ field }) =>
                                    loadingIndustries ? (
                                        <SectionLazyLoader />
                                    ) : (
                                        <select
                                            {...field}
                                            className="w-48 h-11 px-4 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="">Select Industry</option>
                                            {industries.map((ind) => (
                                                <option key={ind.id} value={ind.id}>
                                                    {ind.name}
                                                </option>
                                            ))}
                                        </select>
                                    )
                                }
                            />
                            {errors.industry && (
                                <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">
                                    {errors.industry.message}
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            className="inline-flex items-center py-2 px-3 min-h-11 bg-brand-600 hover:bg-brand-400 text-sm text-white font-semibold rounded-[8px] transition cursor-pointer"
                            onClick={() => setShowCustomBotBox((prev) => !prev)}
                        >
                            Custom Chat Bot
                        </button>
                    </div>
                </div>

                {showCustomBotBox && (
                    <ClickAwayListener onClickAway={() => setShowCustomBotBox(false)}>
                        <Paper
                            elevation={4}
                            sx={{
                                position: 'absolute',
                                top: 80,
                                right: 32,
                                zIndex: 10,
                                width: 300,
                                backgroundColor: '#f5f5f5',
                                color: '#333',
                                padding: 2,
                                borderRadius: 2,
                                border: '1px solid #ccc',
                            }}
                        >
                            <ul style={{ paddingLeft: '1.25rem', listStyleType: 'disc', fontSize: '0.875rem' }}>
                                <li>What is your current budget range?</li>
                                <li>Are you a cash buyer or using financing?</li>
                                <li>When does your current lease end?</li>
                            </ul>
                        </Paper>
                    </ClickAwayListener>
                )}

                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] dark:bg-gray-500 my-4 hidden lg:block"></div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSmartSubmit();
                    }}
                    noValidate
                >
                    {tabValue === 'AI_QUICK_START' && (
                        <>
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                    Questions
                                </label>
                                <Controller
                                    name="questions"
                                    control={control}
                                    render={({ field }) => (
                                        <EditableDiv
                                            field={field}
                                            className="w-full h-30 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto"
                                        />
                                    )}
                                />
                                {errors.questions && (
                                    <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">
                                        {errors.questions.message}
                                    </p>
                                )}
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                    ICP
                                </label>
                                <Controller
                                    name="icp"
                                    control={control}
                                    render={({ field }) => (
                                        <EditableDiv
                                            field={field}
                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto"
                                        />
                                    )}
                                />
                                {errors.icp && (
                                    <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">
                                        {errors.icp.message}
                                    </p>
                                )}
                            </div>

                            <div className="mb-4">
                                <span className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                    Train NLP
                                </span>
                                <div className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-500 p-4 rounded-[8px]">
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                            Positive
                                        </label>
                                        <Controller
                                            name="trainPositive"
                                            control={control}
                                            render={({ field }) => (
                                                <EditableDiv
                                                    field={field}
                                                    className="w-full h-24 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto"
                                                />
                                            )}
                                        />
                                        {errors.trainPositive && (
                                            <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">
                                                {errors.trainPositive.message}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                            Negative
                                        </label>
                                        <Controller
                                            name="trainNegative"
                                            control={control}
                                            render={({ field }) => (
                                                <EditableDiv
                                                    field={field}
                                                    className="w-full h-24 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto"
                                                />
                                            )}
                                        />
                                        {errors.trainNegative && (
                                            <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">
                                                {errors.trainNegative.message}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {tabValue === 'INSTRUCT_YOUR_AGENT' && (
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-white">
                                Prompt
                            </label>
                            <Controller
                                name="prompt"
                                control={control}
                                render={({ field }) => (
                                    <EditableDiv
                                        field={field}
                                        className="w-full h-120 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-auto"
                                    />
                                )}
                            />
                            {errors.prompt && (
                                <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">
                                    {errors.prompt.message}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="py-2 px-6 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
