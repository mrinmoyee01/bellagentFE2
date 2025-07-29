import { Dialog, DialogTitle, DialogContent } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useUploadKnowledgeBaseDataMutation, } from '@/store/api/aiApis';
// import { Info } from 'lucide-react';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (resp: { task_id: string }) => void;
}

const pasteSchema = z.object({
    link: z
        .string()
        .nonempty('Link is required')
        .url('Enter a valid URL'),
    prompt: z
        .string(),
    // .min(1, 'Prompt is required'),
    autoClean: z.boolean(),
    type: z.enum(['Person Profile', 'Business Profile']),
});
type FormValues = z.infer<typeof pasteSchema>;

const DEFAULT_PROMPT = ``;



export const WebhookListenerModal: React.FC<ModalProps> = ({ onClose, onSubmit, open }) => {

    const [extractData, { isLoading }] = useUploadKnowledgeBaseDataMutation();
    const [submitting, setSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        setValue, watch,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(pasteSchema),
        defaultValues: {
            link: '',
            prompt: DEFAULT_PROMPT,
            autoClean: false,
            type: 'Person Profile', // ✅ default is "Person Profile"
        },
    });

    // Watch for autoClean toggle and clear prompt if true
    const autoClean = watch('autoClean');

    useEffect(() => {
        if (autoClean) {
            setValue('prompt', '');
        } else {
            setValue('prompt', DEFAULT_PROMPT);
        }
    }, [autoClean, setValue]);


    const onFormSubmit = handleSubmit(async (data) => {
        setSubmitting(true);
        try {
            // Call the extract-api with link and prompt
            const response = await extractData({
                link: data.link,
            }).unwrap();

            // Pass back the company list
            onSubmit(response);
            // onClose();
        } catch (err) {
            console.error('Extraction error', err);
            // Optionally show toast here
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
                    maxWidth: '598px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle>Webhook listener</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate>
                    <div className="flex justify-between items-center mb-2">
                    </div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                            URL
                        </label>
                    <div className="mb-4">
                        <div>
                            <input
                                {...register('link')}
                                type="text"
                                placeholder="Paste URL here"
                                disabled={submitting || isLoading}
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
        
                                    appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                            {errors.link && (<p className="text-red-500 text-sm mt-1"> {errors.link.message} </p>)}
                        </div>
                    </div>
               
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        >
                            {submitting ? 'Processing ...' : 'Next'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}