import { Dialog, DialogTitle, DialogContent, Tooltip, } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type FC } from 'react';
import { Info } from 'lucide-react';

import { useGetGoogleSheetDataMutation, } from '@/store/api/aiApis';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (resp: { task_id: string }, type: string) => void;
    isEdit: boolean;
    initialType?: 'Person Profile' | 'Business Profile';
}

/**
 * Normalize a user-entered URL-like string:
 * - Trim whitespace
 * - If no scheme present (http/https/ftp etc.), prepend https://
 * - Return the normalized string
 */
function normalizeUrlLike(input: string): string {
    let v = (input || '').trim();
    // If it already has a scheme like "http:", "https:", "ftp:", etc. keep it
    const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(v);
    if (!hasScheme) {
        // reject obvious non-url Windows paths quickly
        if (/^[a-zA-Z]:\\/.test(v)) return v; // will fail validation below
        v = `https://${v}`;
    }
    return v;
}

/**
 * Safe URL validation using the WHATWG URL parser.
 * Returns true only if new URL(...) succeeds and hostname looks sane.
 */
function isValidUrlLike(input: string): boolean {
    try {
        const u = new URL(normalizeUrlLike(input));
        // Basic hostname sanity (has at least one dot or is localhost)
        if (!u.hostname) return false;
        const isLocalhost = u.hostname === 'localhost';
        const hasDot = u.hostname.includes('.');
        return isLocalhost || hasDot;
    } catch {
        return false;
    }
}

const pasteSchema = z.object({
    link: z
        .string()
        .trim()
        .min(1, 'Link is required')
        .refine(isValidUrlLike, 'Enter a valid URL')
        .transform((v) => normalizeUrlLike(v)),
    prompt: z.string(),
    autoClean: z.boolean(),
    type: z.enum(['Person Profile', 'Business Profile']),
});
type FormValues = z.infer<typeof pasteSchema>;

const DEFAULT_PROMPT = ``;



export const PasteLinkModal: FC<ModalProps> = ({ onClose, onSubmit, open, isEdit, initialType }) => {

    const [extractData, { isLoading }] = useGetGoogleSheetDataMutation();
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
            type: isEdit && initialType ? initialType : 'Person Profile',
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
                prompt: data.prompt,
                type: data.type,
            }).unwrap();

            // Pass back the company list
            onSubmit(response, data.type);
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
            <DialogTitle>Paste a Link</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate>
                    <div className="flex justify-between items-center mb-2">
                    </div>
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
                    {/* Profile Type Radio Buttons */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                            Select Profile Type
                        </label>
                        <div className="flex space-x-6">
                            <label className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    value="Person Profile"
                                    {...register('type')}
                                    className="text-blue-600"
                                    disabled={isEdit}

                                />
                                <span className="text-sm text-gray-700 dark:text-white">Person Profile</span>
                            </label>
                            <label className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    value="Business Profile"
                                    {...register('type')}
                                    className="text-blue-600"
                                    disabled={isEdit}

                                />
                                <span className="text-sm text-gray-700 dark:text-white">Business Profile</span>
                            </label>
                        </div>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                        {/* <div className="mb-4"> */}
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>

                        <div className="inline-flex items-center">
                            {/* Toggle Switch */}
                            <label className="flex items-center cursor-pointer space-x-2">

                                <span className="text-sm text-gray-700 dark:text-white text-nowrap">Auto Clean</span>
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        defaultChecked={true}
                                        // {...register('autoClean')}
                                        // disabled={submitting}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer dark:bg-neutral-600 peer-checked:bg-blue-600 transition-all"></div>
                                    <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-full" />
                                </div>
                            </label>

                            <Tooltip title="We'll clean up your data by fixing capitalization and spacing, removing rows with missing company names, and merging duplicates based on company name (ignoring case differences)." placement="left-start" arrow>
                                <span className="inline-flex justify-center items-center text-gray-600 hover:text-[var(--brand-700)] dark:text-gray-300 dark:hover:text-[var(--brand-500)] cursor-pointer outline-none ml-2"
                                >
                                    <Info size={24} />
                                </span>
                            </Tooltip>

                        </div>
                    </div>
                    <div className="mb-4">
                        <textarea
                            {...register('prompt')}
                            placeholder="Want to tidy things up? Ask AI to filter, remove columns, or sort by experience — LinkedIn URL stays no matter what"
                            className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none">

                        </textarea>
                        {errors.prompt && (<p className="text-red-500 text-sm mt-1"> {errors.prompt.message} </p>)}

                    </div>
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        >
                            {submitting ? 'Processing ...' : 'Submit'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}