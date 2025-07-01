import { Dialog, DialogContent, DialogTitle } from "@mui/material"
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'


export interface QualifiedDialogProps {
    open: boolean;
    onClose: () => void;
    noteValue: string;
    onSubmit: () => void;
}

const linkSchema = z.object({
    link: z.string().url('Please enter a valid URL (e.g. https://…)'),
})
type LinkForm = z.infer<typeof linkSchema>


export const QualifiedDialog: React.FC<QualifiedDialogProps> = ({ noteValue, onClose, onSubmit, open }) => {

    const { register, handleSubmit, formState: { errors }, } = useForm<LinkForm>({
        resolver: zodResolver(linkSchema),
        mode: 'onChange',
        defaultValues: { link: 'https://calendly/dummylink.com' }
    })

    const submit = (data: LinkForm) => {
        console.log(data)
        onSubmit()
        // if you need the link, change onSubmit signature to pass data.link
    }

    return <Dialog
        open={open}
        onClose={onClose}
        PaperProps={{
            sx: {
                width: '100%',
                maxWidth: '506px',
                borderRadius: '10px',
            }
        }}
    >
        <DialogTitle>Qualified lead conversion</DialogTitle>
        <DialogContent>
            <form onSubmit={handleSubmit(submit)} noValidate>
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Link</label>
                    <div>
                        <input
                            {...register('link')}
                            type="text"
                            placeholder="Enter link"
                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    {errors.link?.message && <p className="text-xs text-red-600 dark:text-red-500 mt-0.25">{errors.link?.message}</p>}
                </div>
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Note</label>
                    <div>
                        <div className="w-full h-30 overflow-auto px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <pre className="text-gray-500 dark:text-gray-200 text-sm font-normal !leading-[24px] whitespace-pre-wrap"> {noteValue}</pre>
                        </div>
                    </div>
                </div>
                <button
                    type="submit"
                    // disabled={!isValid}
                    className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Submit</button>
            </form>
        </DialogContent>
    </Dialog>
}

