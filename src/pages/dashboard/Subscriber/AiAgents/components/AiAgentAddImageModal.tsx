import type { CustomModalProps } from "@/types"
import { Dialog, DialogContent, DialogTitle } from "@mui/material"

interface CustomProps extends CustomModalProps {
    onFileSelect: (file: File) => void;
}

const AiAgentAddImageModal: React.FC<CustomProps> = (props) => {
    const { open, onClose, onFileSelect } = props

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: 944, borderRadius: 2 } }}
        >
            <DialogTitle className="text-lg font-semibold">
                Select Avatar
                <span className="absolute top-4 right-4 cursor-pointer" onClick={onClose}>
                    <img src="/images/icons/cross-icon.svg" alt="" className="w-5 h-auto dark:filter dark:brightness-0 dark:invert" />
                </span>
            </DialogTitle>
            <DialogContent>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1 sm:gap-4">
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-1/1750796707433-5058.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-2/1750796676645-2301.jpg" alt="" className="w-full aspect-square" />

                            {/* SELECTED */}
                            <span className="absolute top-0 left-0 w-full h-full z-1 flex justify-center items-center">
                                <span className="absolute top-0 left-0 w-full h-full z-1 bg-brand-500 opacity-60"></span>
                                <span className="flex items-center justify-center w-8 h-8 bg-white rounded-full relative z-2">
                                    <img src="/images/icons/tick-color-icon.svg" alt="" className="w-7 h-auto " />
                                </span>
                            </span>

                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-3/1750796627849-1504.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-4/1750796575089-8232.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-5/1750796524643-7483.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-6/1750796470227-3649.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-7/1750796415063-8181.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-8/1750796358648-755.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-9/1750796277525-6356.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-10/1750796121133-3331.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <div className="rounded rounded-[10px] overflow-hidden cursor-pointer transition duration-300 border-3 border-transparent hover:border-[var(--brand-600)] relative">
                            <img src="https://proactifi.s3.us-east-1.amazonaws.com/user-photo-11/1750795846535-9204.jpg" alt="" className="w-full aspect-square" />
                        </div>
                    </div>
                    <div className="block">
                        <label htmlFor="" className="block rounded rounded-[10px] overflow-hidden cursor-pointer border-2 border-brand-600 border-dashed bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 aspect-square relative w-full transition duration-300">
                            <input type="file"
                                accept="image/*"
                                className="opacity-0 absolute top-0 left-0"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) onFileSelect(file);
                                }}
                            />
                            <span className="absolute top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none">
                                <img src="/images/icons/border-plus-icon.svg" alt="" className="w-6 sm:w-8.5 h-auto" />
                            </span>
                        </label>
                    </div>
                </div>
                <div className="flex justify-center mt-8">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">Submit</button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default AiAgentAddImageModal