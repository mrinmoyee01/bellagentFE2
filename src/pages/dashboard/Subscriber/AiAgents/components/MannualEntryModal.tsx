import { Dialog, DialogTitle, DialogContent, } from '@mui/material';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
}

export const MannualEntryModal : React.FC<ModalProps> = ({ onClose, onSubmit, open }) => {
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
            <DialogTitle>Manual Entry</DialogTitle>
            <DialogContent>
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Company Name</label>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <input
                                name=""
                                type="text"
                                placeholder="Company Name"
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
        
                                        appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                        </div>
                        <button
                            type="submit"
                            className="w-auto sm:min-w-25 py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Add</button>
                    </div>
                </div>
                <div className="mb-4 relative">
                    <input
                        name=""
                        type="text"
                        placeholder="Dummy Company Name 1"
                        className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
        
                                appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                    <button className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
                        <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto" />
                    </button>
                </div>
                <div className="mb-4 relative">
                    <input
                        name=""
                        type="text"
                        placeholder="Dummy Company Name 2"
                        className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
        
                                appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                    <button className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
                        <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto" />
                    </button>
                </div>
                <div className="mb-4 relative">
                    <input
                        name=""
                        type="text"
                        placeholder="Dummy Company Name 3"
                        className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
        
                                appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                    <button className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
                        <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto" />
                    </button>
                </div>
                <div className="mb-4 relative">
                    <input
                        name=""
                        type="text"
                        placeholder="Dummy Company Name 4"
                        className="w-full h-11 px-4 py-2 pr-11 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 
        
                                appearance-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
                    <button className="absolute top-1 right-1 inline-flex justify-center items-center p-0 w-9 h-9 rounded-full cursor-pointer hover:bg-[var(--error-100)] transition duration-300">
                        <img src="/images/icons/delete-icon-2.svg" alt="" className="w-5 h-auto" />
                    </button>
                </div>
                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={() => {
                            // previewLeadsDialogOpen(true);
                            // manualEntryDialogClose();
                            onSubmit()
                        }}
                    >Save</button>
                </div>
            </DialogContent>
        </Dialog>
    )
}