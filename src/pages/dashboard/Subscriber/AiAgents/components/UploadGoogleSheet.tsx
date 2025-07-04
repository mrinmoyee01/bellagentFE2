import { Dialog, DialogTitle, DialogContent, } from '@mui/material';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
}

export const UploadGoogleSheet: React.FC<ModalProps> = ({ open, onClose, onSubmit }) => {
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
            <div className="mb-4">
                <label htmlFor="" className="flex justify-center items-center min-h-32 rounded rounded-[10px] overflow-hidden cursor-pointer border-2 border-brand-600 border-dashed relative w-full transition duration-300">
                    <input type="file"
                        accept="image/*"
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
            </div>
            <div className="flex gap-4 items-center mb-6">
                <div className="w-1/2">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 px-4 min-h-8 bg-[#E5DDFF] hover:bg-[#d7caff] [&.active]:bg-[var(--brand-600)] text-brand-600 [&.active]:text-white rounded-[8px] text-[11px] font-medium transition duration-300 cursor-pointer outline-none"
                        onClick={() => {
                            // pastLinkDialogOpen(true);
                            // googleSheetDialogClose();
                            onSubmit()
                        }}>Add all to prompt</button>
                </div>
                <div className="w-1/2">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 px-4 min-h-8 bg-[#E5DDFF] hover:bg-[#d7caff] [&.active]:bg-[var(--brand-600)] text-brand-600 [&.active]:text-white rounded-[8px] text-[11px] font-medium transition duration-300 cursor-pointer outline-none active"
                        onClick={() => {
                            // pastLinkDialogOpen(true);
                            // googleSheetDialogClose();
                        }}>Allow agent to search</button>
                </div>
            </div>
            <div className="mb-4">
                <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Prompt</label>
                <textarea placeholder="Enter your email"
                    className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none">
                    You are an AI assistant that helps clean and prepare raw company data for enrichment. You will receive input data in the form of a spreadsheet or contact list. Your job is to: 1. Extract required field: "Company Name" 2. Normalize capitalization and spacing 3. Remove rows where "Company Name" is missing or empty 4. Deduplicate records using Company Name case-insensitive match 5. Ignore all extra columns Return only the cleaned list of valid company names
                </textarea>
            </div>
            <div className="flex gap-4 items-center">
                <div className="w-1/2">
                    <span className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer" onClick={onClose} >Cancel</span>
                </div>
                <div className="w-1/2">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] font-medium transition duration-300 cursor-pointer outline-none"
                        onClick={() => {
                            // pastLinkDialogOpen(true);
                            // googleSheetDialogClose();
                        }}>Allow agent to search</button>
                </div>
            </div>
        </DialogContent>
    </Dialog>)
}