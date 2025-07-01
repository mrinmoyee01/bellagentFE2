import React from 'react';
import { Dialog, DialogTitle, DialogContent, } from '@mui/material';
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

export interface WhatsAppLoginDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (phone: string) => void;
}

const phoneSchema = z.object({
    phone: z
        .string()
        .min(10, 'Please enter a valid phone number')
        .regex(/^\+?[0-9]{10,15}$/, 'Invalid phone format'),
})
type FormValues = z.infer<typeof phoneSchema>

export const WhatsAppLoginDialog: React.FC<WhatsAppLoginDialogProps> = ({ open, onClose, onSubmit, }) => {
    const { register, handleSubmit, formState: { errors, }, } = useForm<FormValues>({
        resolver: zodResolver(phoneSchema),
         mode: 'onChange',
        defaultValues: { phone: '' }
    })

    const submit = (data: FormValues) => {
        onSubmit(data.phone)
    }


    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: 328, borderRadius: 2 } }}
        >
            <DialogTitle>WhatsApp Login</DialogTitle>
            <DialogContent>
                <form onSubmit={handleSubmit(submit)} noValidate>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Enter Phone number</label>
                        <div>
                            <input
                                // type="number"
                                placeholder="+1  000 000 0000"
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500  appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                {...register('phone')}
                            />
                        </div>
                        {errors.phone?.message && <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">{errors.phone?.message}</p>}
                    </div>
                    <button
                        type="submit"
                        // disabled={!isValid}
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                    >Submit</button>
                </form>
            </DialogContent>
        </Dialog>
    );
};
