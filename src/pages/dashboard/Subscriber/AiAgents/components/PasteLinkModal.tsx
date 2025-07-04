import { Dialog, DialogTitle, DialogContent, } from '@mui/material';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
}

export const PasteLinkModal: React.FC<ModalProps> = ({ onClose, onSubmit, open }) => {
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
            <DialogTitle>Past a Link</DialogTitle>
            <DialogContent>
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Link</label>
                    <div>
                        <input
                            name=""
                            type="text"
                            placeholder="Past Link"
                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
        
                                    appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                    </div>
                </div>
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>
                    <textarea placeholder="Enter your email"
                        className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none">
                        You are an AI assistant that helps clean and prepare raw company data for enrichment. You will receive input data in the form of a spreadsheet or contact list. Your job is to: 1. Extract required field: "Company Name" 2. Normalize capitalization and spacing 3. Remove rows where "Company Name" is missing or empty 4. Deduplicate records using Company Name case-insensitive match 5. Ignore all extra columns Return only the cleaned list of valid company names
                    </textarea>
                </div>
                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={() => {
                            // connectCRMDialogOpen(true);
                            // onClose();
                            onSubmit()
                        }}
                    >Submit</button>
                </div>
            </DialogContent>
        </Dialog>
    )
}