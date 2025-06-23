import { Dialog, DialogContent, DialogTitle } from "@mui/material"

export interface QualifiedDialogProps {
    open: boolean;
    onClose: () => void;
    noteValue: string;
    onSubmit: () => void;
}

export const QualifiedDialog: React.FC<QualifiedDialogProps> = ({ noteValue, onClose, onSubmit, open }) => {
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
            <div className="mb-4">
                <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Link</label>
                <div>
                    <input
                        name=""
                        type="text"
                        placeholder="Enter link"
                        value="Calendly/dummylink.com"
                        className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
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
                className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={onSubmit}>Submit</button>
        </DialogContent>
    </Dialog>
}

