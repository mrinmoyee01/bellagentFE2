import { Dialog, DialogContent, } from '@mui/material';
import type { FC } from 'react';

interface DeploySuccessModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
}

const DeploySuccessModal: FC<DeploySuccessModalProps> = ({ open, onClose, onSubmit }) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '504px',
                    borderRadius: '10px',
                }
            }}
        >
            <DialogContent>
                <div className="flex justify-center">
                    <div className="py-6 max-w-90">
                        <div className="flex justify-center">
                            <img src="/images/icons/tick-star-icon.svg" alt="" className="w-12.5 h-auto" />
                        </div>
                        <h2 className="text-gray-900 dark:text-white text-lg text-center font-semibold mt-3">Successfully Deployed</h2>
                        <span className="block w-full text-gray-600 dark:text-gray-200 text-sm !leading-7 text-center font-sm mt-4">It was in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more  with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.</span>
                        <div className="flex justify-center mt-8">
                            <button
                                type="submit"
                                className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none" onClick={onSubmit}>Continue</button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default DeploySuccessModal;