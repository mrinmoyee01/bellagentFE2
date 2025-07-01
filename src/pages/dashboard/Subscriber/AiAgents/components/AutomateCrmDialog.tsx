import React from 'react';
import { Dialog, DialogTitle, DialogContent, } from '@mui/material';
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

const emailSchema = z.object({
    email: z.string().email('Enter a valid email address'),
})
type EmailForm = z.infer<typeof emailSchema>

export interface AutomateCrmDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (email: string) => void;
}

export const AutomateCrmDialog: React.FC<AutomateCrmDialogProps> = ({
    open,
    onClose,
    onSubmit,
}) => {
    const { register, handleSubmit, formState: { errors }, } = useForm<EmailForm>({
        resolver: zodResolver(emailSchema),
        mode: 'onChange',
        defaultValues: { email: '' },
    })

    
    const submit = (data: EmailForm) => {
        onSubmit(data.email)
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: 328, borderRadius: 2 } }}
        >
            <DialogTitle>Automate CRM Record</DialogTitle>
            <DialogContent>
                <form onSubmit={handleSubmit(submit)} noValidate>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Enter Email Address </label>
                        <div>
                            <input
                                 {...register('email')}
                                type="text"
                                placeholder="Email"
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        {errors.email?.message && <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">{errors.email?.message}</p>}
                    </div>
                    <button
                        type="submit"
                        // disabled={!isValid}
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Submit</button>
                </form>
            </DialogContent>
        </Dialog>
    );
};
