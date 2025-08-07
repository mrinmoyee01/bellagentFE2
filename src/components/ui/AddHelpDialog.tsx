'use client';

import Dialog from '@mui/material/Dialog';
// import DialogTitle from '@mui/material/DialogTitle';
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
                    maxWidth: '554px',
                    borderRadius: '10px',
                },
            }}
        >
            {/* <DialogTitle>Add New Help Request</DialogTitle> */}
            <DialogContent>
                <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                    <div className="flex flex-col w-full px-4 pt-2 pb-3 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 mb-4">
                        <span className="text-gray-600 text-[14px] leading-[20px] mb-4">TO: support@bellagent.ai</span>
                        <div className="flex items-center">
                            <div className="relative min-w-10 h-10">
                                <div className="w-full h-full rounded-full overflow-hidden border border-gray-200">
                                    <img
                                        src="/images/dummy/user-1.jpg"
                                        alt="User"
                                        className="w-full h-full object-cover object-center"
                                    />
                                </div>
                                <span className="w-3.5 h-3.5 bg-success-500 rounded-full border-2 border-white absolute -bottom-[2px] -right-[2px]" />
                            </div>
                            <div className="flex w-full items-start max-w-[calc(100%-40px)]">
                                <div className="flex flex-col pl-2 pr-2 max-w-[calc(100%-16px)]">
                                    <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold truncate">
                                        Super Admin
                                    </span>
                                    <span className="text-gray-600 dark:text-gray-400 text-sm truncate">
                                        support@bellagent.ai
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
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
                            Message <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            {...register('message', { required: 'Message is required' })}
                            placeholder="Leave us a message..."
                            className="w-full min-h-[120px] px-4 py-2 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                        {errors.message && (
                            <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-md transition cursor-pointer outline-none"
                        disabled={submitting}
                    >
                        {submitting ? 'Submitting...' : 'Submit'}
                    </button>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddHelpDialog;
