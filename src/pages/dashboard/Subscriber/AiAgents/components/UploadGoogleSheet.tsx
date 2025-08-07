import { Dialog, DialogTitle, DialogContent, Tooltip, } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type FC } from 'react';
import { Info } from 'lucide-react';

import { useGetPresignedS3UrlMutation } from '@/store/api/masterDataApi';
import { useGetGoogleSheetDataMutation, } from '@/store/api/aiApis';
import { supportedFileTypes } from '@/types/aiAgentTypes';


interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (resp: { task_id: string }, type: string) => void;
    isEdit: boolean;
    initialType?: 'Person Profile' | 'Business Profile';
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const getExtension = (fileName: string) => {
    return fileName.slice(((fileName.lastIndexOf('.') - 1) >>> 0) + 1).toLowerCase();
};


const uploadSchema = z.object({
    file: z
        .any()
        .refine((files: FileList) => files?.length === 1, 'File is required')
        .refine(
            (files: FileList) => {
                const file = files[0];
                if (!file) return false;
                const extension = getExtension(file.name);
                return supportedFileTypes.includes(extension as any);
            },
            `Supported file types are: ${supportedFileTypes.join(', ')}`
        )
        .refine(
            (files: FileList) => {
                const file = files[0];
                return file && file.size <= MAX_FILE_SIZE;
            },
            'Max file size is 5MB'
        ),
    prompt: z.string(),
    autoClean: z.boolean(),
    type: z.enum(['Person Profile', 'Business Profile']),
});
type FormValues = z.infer<typeof uploadSchema>;

const DEFAULT_PROMPT = ``;

const UploadGoogleSheet: FC<ModalProps> = ({ open, onClose, onSubmit, isEdit, initialType }) => {
    const [getPresignedUrl] = useGetPresignedS3UrlMutation();
    const [uploading, setUploading] = useState(false);
    const [extractData, { isLoading: extracting }] = useGetGoogleSheetDataMutation();
    // const [activeButton, setActiveButton] = useState<'addAll' | 'allowAgent'>('allowAgent');

    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, } = useForm<FormValues>({
        resolver: zodResolver(uploadSchema),
        mode: 'onSubmit',
        defaultValues: {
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
        setUploading(true);
        try {
            // extract the selected file
            const file = data.file[0];
            if (file) {
                const filename = file.name.replace(/\.[^.]+$/, '');
                const ext = file.name.split('.').pop()!;

                // 4a. get presigned URL
                const res = await getPresignedUrl({ filename_frontend: filename, extension: ext }).unwrap();
                const { presignedUrl, publicUrl } = res.data;

                // 4b. upload to S3 via PUT
                await fetch(presignedUrl, {
                    method: 'PUT',
                    headers: { 'Content-Type': file.type },
                    body: file,
                });

                const response = await extractData({
                    link: publicUrl,
                    prompt: data.prompt,
                    type: data.type
                }).unwrap();

                onSubmit(response, data.type);
            }
        } catch (err) {
            console.error('Upload error', err);
        } finally {
            setUploading(false);
        }
    });

    // watch the 'file' field to show its name
    const watchedFiles = watch('file');
    const selectedFileName = watchedFiles?.length ? watchedFiles[0].name : '';

    return (<Dialog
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
        <DialogTitle>Upload Google Sheet</DialogTitle>
        <DialogContent>
            <form onSubmit={onFormSubmit} noValidate>
                <div className="mb-4">
                    <label htmlFor="" className="flex justify-center items-center min-h-32 rounded rounded-[10px] overflow-hidden cursor-pointer border-2 border-brand-600 border-dashed relative w-full transition duration-300">
                        <input type="file"
                            // accept=".xls,.xlsx"
                            accept={supportedFileTypes.join(',')}
                            {...register('file')}
                            disabled={isSubmitting || uploading || extracting}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center">
                            <span className="inline-flex justify-center items-center w-11.5 h-11.5 flex items-center justify-center pointer-events-none bg-brand-600 rounded-full">
                                <img src="/images/icons/upload-file-icon.svg" alt="" className="w-6 h-auto" />
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-200 font-semibold mt-3">Upload Document</span>
                            <span className="text-[9px] text-gray-500 dark:text-gray-200 font-normal mt-1">(Maximum up to 5MB)</span>
                        </div>
                    </label>
                    {errors?.file && typeof errors.file.message === 'string' && (<p className="text-red-500 text-sm mt-1">{errors?.file?.message}</p>)}
                    {selectedFileName && (
                        <p className="text-gray-700 dark:text-gray-200 text-xs mt-1.5"> Selected file: <strong>{selectedFileName}</strong> </p>
                    )}
                </div>
                {/* <div className="flex gap-4 items-center mb-6">
                    <div className="w-1/2">
                        <button
                            type="button"
                            className={`w-full max-w-73 py-2 px-4 min-h-8 bg-[#E5DDFF] hover:bg-[#d7caff] [&.active]:bg-[var(--brand-600)] text-brand-600 [&.active]:text-white rounded-[8px] text-[11px] font-medium transition duration-300 cursor-pointer outline-none ${activeButton === 'addAll' ? 'active' : ''}`}
                            onClick={() => setActiveButton('addAll')}>Add all to prompt</button>
                    </div>
                    <div className="w-1/2">
                        <button
                            type="button"
                            className={`w-full max-w-73 py-2 px-4 min-h-8 bg-[#E5DDFF] hover:bg-[#d7caff] [&.active]:bg-[var(--brand-600)] text-brand-600 [&.active]:text-white rounded-[8px] text-[11px] font-medium transition duration-300 cursor-pointer outline-none ${activeButton === 'allowAgent' ? 'active' : ''}`}
                            onClick={() => setActiveButton('allowAgent')}>Allow agent to search</button>
                    </div>
                </div> */}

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
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Instruction</label>
                    <div className="inline-flex items-center">
                        {/* Toggle Switch */}
                        <label className="flex items-center cursor-pointer space-x-2">
                            <span className="text-sm text-gray-700 dark:text-white">Auto Clean</span>
                            <div className="relative">
                                <input
                                    type="checkbox"
                                    // {...register('autoClean')}
                                    // disabled={isSubmitting || uploading || extracting}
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
                        placeholder="Want to tidy things up? Ask AI to filter, remove columns, or sort by experience — LinkedIn URL stays no matter what"
                        className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        {...register('prompt')}
                        disabled={isSubmitting || uploading || extracting}
                    >
                    </textarea>
                    {errors.prompt && (<p className="text-red-500 text-sm mt-1">{errors.prompt.message}</p>)}
                </div>
                <div className="flex gap-4 items-center">
                    <div className="w-1/2">
                        <button
                            type="button"
                            className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer"
                            onClick={onClose}
                            disabled={isSubmitting || uploading || extracting}
                        >Cancel</button>
                    </div>
                    <div className="w-1/2">
                        <button
                            type="submit"
                            className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] font-medium transition duration-300 cursor-pointer outline-none"
                            disabled={isSubmitting || uploading || extracting}
                        >
                            {uploading || extracting ? 'Processing…' : 'Next'}
                        </button>
                    </div>
                </div>
            </form>
        </DialogContent>
    </Dialog>)
}

export default UploadGoogleSheet