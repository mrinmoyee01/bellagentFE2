import { Dialog, DialogTitle, DialogContent, } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (process: string) => void;
}

const enrichSchema = z.object({
    process: z
        .string()
        .min(1, 'Process description is required')
        .max(1000, 'Process must be at most 1000 characters'),
});
type FormValues = z.infer<typeof enrichSchema>;

export const EnrichWithLinkedInInsightModal: React.FC<ModalProps> = ({ onClose, onSubmit, open }) => {

    const [submitting, setSubmitting] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(enrichSchema),
        defaultValues: {
            process:
                'Goal: Retrieve company size, industry, and Funding Insights, LinkedIn Bio from prospect list.',
        },
    });

    const onFormSubmit = handleSubmit(async (data) => {
        setSubmitting(true);
        try {
            onSubmit(data.process);
            onClose();
        } finally {
            setSubmitting(false);
        }
    });

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '984px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle>Enrich With LinkedIn Insights</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Process</label>
                        <textarea
                            {...register('process')}
                            placeholder="Enter your Prompt"
                            className="
                            w-full h-54 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none
                            
                            disabled:bg-gray-200 disabled:dark:bg-neutral-700 disabled:opacity-60 disabled:cursor-not-allowed disabled:text-gray-600 disabled:dark:text-gray-400"
                            disabled={true}
                        >
                        </textarea>
                        {errors.process && (<p className="text-red-500 text-sm mt-1"> {errors.process.message} </p>)}
                    </div>


                    <div className="flex justify-center">
                        <button
                            type="submit"
                            disabled={submitting || isSubmitting}
                            className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        >
                            {submitting || isSubmitting ? 'Saving…' : 'Next'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}