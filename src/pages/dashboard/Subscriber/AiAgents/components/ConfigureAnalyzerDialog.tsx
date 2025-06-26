// src/components/ConfigureAnalyzerDialog.tsx
import { Dialog, DialogTitle, DialogContent, } from '@mui/material';
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useEffect } from 'react';

export interface ConfigureAnalyzerDialogProps {
    open: boolean;
    prompt: string;
    onClose: () => void;
    onSubmit: (newPrompt: string) => void;
}

const promptSchema = z.object({
    prompt: z.string().min(10, 'Prompt must be at least 10 characters'),
})
type PromptForm = z.infer<typeof promptSchema>

export const ConfigureAnalyzerDialog: React.FC<ConfigureAnalyzerDialogProps> = ({ open, prompt = '', onClose, onSubmit }) => {
    const { register, handleSubmit, formState: { errors, }, reset } = useForm<PromptForm>({
        resolver: zodResolver(promptSchema),
        mode: 'onChange',
        defaultValues: { prompt },
    })

    const submit = (data: PromptForm) => {
        onSubmit(data.prompt)
    }

    useEffect(() => {
        if (open) reset({ prompt });
    }, [open, prompt, reset]);


    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '984px',
                    borderRadius: '10px',
                }
            }}
        >
            <DialogTitle>Configure your AI Analyzer</DialogTitle>
            <DialogContent>
                <form onSubmit={handleSubmit(submit)} noValidate>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>
                        <div>
                            {/* <div className="w-full h-86 overflow-auto px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"> */}
                            {/* <pre className="text-gray-500 dark:text-gray-200 text-sm font-normal !leading-[24px] whitespace-pre-wrap">{value}</pre> */}
                            {/* </div> */}
                            <div className="w-full h-86 overflow-auto px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <textarea
                                    className="text-gray-500 dark:text-gray-200 text-sm font-normal !leading-[24px] whitespace-pre-wrap"
                                    {...register('prompt')}
                                    rows={10}
                                />

                            </div>
                        </div>
                        {errors.prompt?.message && <p style={{ color: 'red' }}>{errors.prompt?.message}</p>}
                    </div>
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            // disabled={!isValid}
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Submit</button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
