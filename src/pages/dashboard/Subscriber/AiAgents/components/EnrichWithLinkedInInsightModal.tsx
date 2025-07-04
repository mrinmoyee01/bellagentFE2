import { Dialog, DialogTitle, DialogContent, } from '@mui/material';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
}

export const EnrichWithLinkedInInsightModal: React.FC<ModalProps> = ({ onClose, onSubmit, open }) => {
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
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Process</label>
                    <textarea placeholder="Enter your email"
                        className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-gray-200 dark:bg-neutral-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none">
                        Goal: Retrieve company size, industry, and executive leadership team, LinkedIn Bio from prospect list.
                    </textarea>
                </div>


                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={() => {
                            // enrichLinkedinDialogOpen(true);
                            // linkedinDialogClose();
                            onSubmit()
                        }}
                    >Save</button>
                </div>
            </DialogContent>
        </Dialog>
    )
}