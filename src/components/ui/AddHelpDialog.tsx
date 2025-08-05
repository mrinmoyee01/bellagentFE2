'use client';

import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import { useForm } from 'react-hook-form';

interface AddHelpDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: { subject: string; message: string }) => void;
    submitting: boolean;
}

const AddHelpDialog = ({ open, onClose, onSubmit, submitting }: AddHelpDialogProps) => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<{ subject: string; message: string }>({
        defaultValues: {
            subject: '',
            message: '',
        },
    });

    const handleFormSubmit = (data: { subject: string; message: string }) => {
        onSubmit(data);
        reset(); // clear form after submit
    };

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
            <DialogTitle>Add New Help Request</DialogTitle>
            <DialogContent>
                <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                    {/* Subject Field */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                            Subject <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('subject', { required: 'Subject is required' })}
                            placeholder="Enter subject"
                            className="w-full h-11 px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors.subject && (
                            <p className="text-red-500 text-sm mt-1">{errors.subject.message}</p>
                        )}
                    </div>

                    {/* Message Field */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            {...register('message', { required: 'Description is required' })}
                            placeholder="Describe your issue..."
                            className="w-full min-h-[120px] px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                        {errors.message && (
                            <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="w-full max-w-[160px] py-2 px-4 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-md transition cursor-pointer"
                            disabled={submitting}
                        >
                            {submitting ? 'Submitting...' : 'Submit'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddHelpDialog;
