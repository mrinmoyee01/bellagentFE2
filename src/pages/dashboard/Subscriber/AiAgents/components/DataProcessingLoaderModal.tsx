import { Dialog, DialogContent, LinearProgress, } from '@mui/material';
import type { FC } from 'react';

import type { CustomModalProps } from '@/types';


interface CustomProps extends CustomModalProps {
    title?: string
    subTitle?: string
    progress: number
}

const DataProcessingLoaderModal: FC<CustomProps> = (props) => {
    const { open, onClose, title, subTitle, progress } = props
    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '980px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogContent>
                <div className="flex justify-center pt-6 pb-10">
                    <div className="w-193 max-w-full">
                        <div className="flex flex-col items-center">
                            <span className="flex justify-center items-center bg-[#E5DDFF] w-24 md:w-31 h-24 md:h-31 rounded-full">
                                <img src="/images/icons/sand-clock-icon.svg" alt="" className="block max-w-12 md:max-w-14 h-auto animate-spin" />
                            </span>
                            <div className="w-164 max-w-full mt-10">
                                <span className="block text-[#8E8E8E] dark:text-gray-300 text-xs font-regular mb-2"> {'Progress : '}<span className="font-semibold text-black dark:text-white">  {progress}% </span></span>
                                <LinearProgress
                                    variant="determinate"
                                    value={Number(progress)}
                                    className="!h-1.75 rounded-full !bg-[#EDEDED] [&>.MuiLinearProgress-bar]:rounded-full  [&>.MuiLinearProgress-bar]:!bg-[#602CFB]"
                                />
                            </div>
                        </div>
                        <h2 className="text-gray-900 dark:text-gray-100 text-[20px] sm:text-[22px] md:text-[28px] font-semibold text-center mt-8">
                            {title || `Processing`}
                        </h2>
                        <span className="block text-sm text-[#8E8E8E] dark:text-gray-200 text-center mt-3">{subTitle || `Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged.`}</span>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default DataProcessingLoaderModal