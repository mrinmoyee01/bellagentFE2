import { Dialog, DialogTitle, DialogContent, } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useGetPresignedS3UrlMutation } from '@/store/api/masterDataApi';
import { useState } from 'react';
import { useGetGoogleSheetDataMutation } from '@/store/api/aiApis';
import { supportedFileTypes } from '@/types/aiAgentTypes';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (companyList: { company_name: string; link: string }[]) => void;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const uploadSchema = z.object({
    file: z
        .any()
        .refine((files: FileList) => files?.length === 1, 'File is required')
        .refine(
            (files: FileList) => {
                const file = files[0];
                return (
                    file &&
                    (
                        file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                        file.type === 'application/vnd.ms-excel'
                    )
                );
            },
            'Only Excel files (.xls, .xlsx) are accepted'
        )
        .refine(
            (files: FileList) => {
                const file = files[0];
                return file && file.size <= MAX_FILE_SIZE;
            },
            'Max file size is 5MB'
        ),
    prompt: z.string().min(1, 'Prompt is required'),
});
type FormValues = z.infer<typeof uploadSchema>;

const UploadGoogleSheet: React.FC<ModalProps> = ({ open, onClose, onSubmit }) => {
    const [getPresignedUrl] = useGetPresignedS3UrlMutation();
    const [uploading, setUploading] = useState(false);
    const [extractData, { isLoading: extracting }] = useGetGoogleSheetDataMutation();
    // const [activeButton, setActiveButton] = useState<'addAll' | 'allowAgent'>('allowAgent');

    const { register, handleSubmit, watch, formState: { errors, isSubmitting }, } = useForm<FormValues>({
        resolver: zodResolver(uploadSchema),
        mode: 'onSubmit',
        defaultValues: {
            prompt: `You are an AI assistant that helps clean and prepare raw company data for enrichment.

                        You will receive input data in the form of a spreadsheet or contact list. Your task is to process this data according to the following rules:

                        1. Extract the required fields only:
                        - "Company Name"
                        - "LinkedIn URL"

                        2. Normalize the data:
                        - Trim extra spaces
                        - Standardize capitalization (e.g., title case for company names)

                        3. Remove invalid entries:
                        - Eliminate any rows where the "Company Name" is missing, empty, or contains only spaces

                        4. Deduplicate records:
                        - Use a case-insensitive match on "Company Name" to remove duplicates

                        5. Ignore all other columns in the original data

                        Return only the cleaned list of valid company names and LinkedIn URLs.`,
                                }
                            });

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
                    ai_persona: data.prompt,
                }).unwrap();

                onSubmit(response.company_list);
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
                        <p className="text-gray-700 text-sm mt-1"> Selected file: <strong>{selectedFileName}</strong> </p>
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
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Instruction</label>
                    <textarea
                        placeholder="Enter your prompt"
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