import { Position, Handle, } from '@xyflow/react';

import '@xyflow/react/dist/style.css';
import { useRef, useState } from 'react';

import { useThreeDotTrigger } from '../hooks/useThreeDotTrigger';
import { useClickAway } from '../hooks/useClickAway';

import { NODE_STATUS, themeColor } from '@/helpers/constants';
const TextNode = ({ id, data, className }: any) => {

    const TriggerThreeDots = useThreeDotTrigger(() => data.onThreeDots?.(id));

    const [open, setOpen] = useState(false);

    // toggle dropdown on three-dot click
    const handleThreeDots = () => setOpen(prev => !prev);
    const OpenOptions = useThreeDotTrigger(handleThreeDots);

    // ref + position for the dropdown menu
    const wrapperRef = useRef<HTMLDivElement>(null);

    useClickAway(wrapperRef, () => {
        if (open) setOpen(false);
    });



    return (
        <div ref={wrapperRef} className={`flex flex-col justify-center bg-white hover:bg-[#F3E9FF] dark:bg-gray-800 hover:dark:bg-[#4f3d72] border border-[#9747FF] rounded rounded-[10px] px-4 py-3 pb-4 min-h-33 relative w-60 transition duration-300 hover:ring-2 transition duration-300 hover:ring-[#9747FF] ${className ?? ""}`}>
            <div className="inline-flex ml-auto absolute top-2 right-2">
                {/* <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-400" 
                onClick={e => data.onRequestAdd?.(e, id)}>
                    <Plus size={16} className="text-gray-600 dark:text-white"/>
                </button> */}
                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-400">
                    {Number(data?.dropdownOptions?.length) > 0 ? OpenOptions : TriggerThreeDots}
                </button>
                {open && (
                    <div
                        className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-500 rounded shadow z-10 right-0 top-8 min-w-36"
                    >
                        {data.dropdownOptions?.map((opt: any) => (
                            <div
                                key={opt.label}
                                onClick={() => {
                                    opt.onClick();
                                    setOpen(false);
                                }}
                                className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
                            >
                                {opt.label}
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <h3 className="text-gray-900 dark:text-white text-sm font-semibold pr-5">{data.label}</h3>
            <div title={data.text} className="text-gray-500 dark:text-white text-sm font-normal overflow-hidden whitespace-nowrap text-ellipsis mt-2">
                {data.text || ' '}
            </div>
            <div className="pt-3 mt-auto">

                {data.status === NODE_STATUS.COMPLETED &&
                    <span className="inline-flex items-center bg-success-700 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                        <img src="/images/icons/circle-check-icon.svg" alt="" className="w-4 mr-1" />  Completed
                    </span>
                }
                {
                    data.status === NODE_STATUS.PENDING &&
                    <span className="inline-flex items-center bg-warning-400 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                        <img src="/images/icons/info-white-icon.svg" alt="" className="w-4 mr-1" /> Pending
                    </span>
                }
                {/* <span className="inline-flex items-center bg-blue text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                    <img src="/images/icons/running-icon.svg" alt="" className="w-4 mr-1" /> Running
                </span>
                <span className="inline-flex items-center bg-error-500 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                    <img src="/images/icons/cross-white-icon.svg" alt="" className="w-4 mr-1" /> Failed
                </span> */}
            </div>

            <Handle type="source" position={Position.Right} style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }} />
            <Handle type="target" position={Position.Left} style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }} />
        </div>
    );
};

export default TextNode