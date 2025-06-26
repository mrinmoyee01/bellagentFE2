import { channelOptions } from '@/pages/auth/Dag';
import { useState, useRef, useEffect } from 'react';
import { Position, Handle, } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { createPortal } from 'react-dom';
import { useThreeDotTrigger } from '../hooks/useThreeDotTrigger';
import { themeColor } from '@/helpers/constants';

export const DropdownNode = ({ data, className }: any) => {
    const Trigger = useThreeDotTrigger(() => data.onThreeDots?.());
    const [open, setOpen] = useState(false);
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
    const boxRef: any = useRef(null);

    const wrapperRef: any = useRef(null);
    const dropdownRef: any = useRef(null);

    const selectedOption = channelOptions.find(opt => opt.value === data.value);

    const handleSelect = (value: any) => {
        data.onChange?.(value);
        setOpen(false);
    };

    useEffect(() => {
        if (open && boxRef.current) {
            const rect = boxRef.current.getBoundingClientRect();
            setDropdownPos({
                top: rect.top + window.scrollY + rect.height,
                left: rect.left + window.scrollX,
                width: rect.width,
            });
        }
    }, [open]);

    useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (!open) return;
            const t = e.target as Node;
            if (!wrapperRef.current?.contains(t) && !dropdownRef.current?.contains(t)) {
                setOpen(false);
            }
        };

        document.addEventListener('click', handleOutside, true);
        return () => {
            document.removeEventListener('click', handleOutside, true);
        };
    }, [open]);


    return (



        <div
            ref={wrapperRef}
            className={`flex flex-col justify-center bg-white hover:bg-[#F3E9FF] dark:bg-gray-800 hover:dark:bg-[#4f3d72] border border-[#9747FF] rounded rounded-[10px] px-4 py-3 pb-4 min-h-33 relative w-60 transition duration-300 hover:ring-2 transition duration-300 hover:ring-[#9747FF] ${className ?? ""}`}
        // className="flex flex-col justify-center bg-white hover:bg-[#F3E9FF] dark:bg-gray-800 hover:dark:bg-[#4f3d72] border border-[#9747FF] rounded rounded-[10px] px-4 py-3 pb-4 min-h-33 relative w-60 transition duration-300 hover:ring-2 transition duration-300 hover:ring-[#9747FF]"
        >

            <div className="inline-flex ml-auto absolute top-2 right-2">
                {/* <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-400" 
                onClick={e => data.onRequestAdd?.(e, data.id!)}> */}
                {/* <Plus size={16} className="text-gray-600 dark:text-white"/> */}
                {/* </button> */}
                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-white hover:dark:bg-gray-400">
                    {Trigger}
                </button>
            </div>
            <h3 className="text-gray-900 dark:text-white text-sm font-semibold pr-5">{data.label}</h3>
            <div
                ref={boxRef}
                onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
                className="w-full h-8 px-0 py-0 rounded-md text-gray-800 dark:text-white focus:outline-none flex justify-between items-center mt-2 cursor-pointer"
            >
                {selectedOption ? (
                    <span className="flex items-center gap-1.5 text-gray-900 dark:text-white text-md font-semibold">
                        {selectedOption.icon}
                        {selectedOption.label}
                    </span>
                ) : (
                    <span className="flex items-center gap-1.5 text-gray-900 dark:text-white text-md font-semibold">Select Channel</span>
                )}
                <span style={{ fontSize: 12 }}>▼</span>
            </div>
            <div className="pt-3 mt-auto">
                {/* <span className="inline-flex items-center bg-blue text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                    <img src="/images/icons/running-icon.svg" alt="" className="w-4 mr-1" /> Running
                </span> */}
                {/* <span className="inline-flex items-center bg-warning-400 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                    <img src="/images/icons/info-white-icon.svg" alt="" className="w-4 mr-1" /> Skipped
                </span> */}
                {!data.error && <span className="inline-flex items-center bg-success-700 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                    <img src="/images/icons/circle-check-icon.svg" alt="" className="w-4 mr-1" />  Complete
                </span>}
                {data.error && <span className="inline-flex items-center bg-error-500 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
                    <img src="/images/icons/cross-white-icon.svg" alt="" className="w-4 mr-1" /> Failed
                </span>}
                {/* {data.error && (<div className="text-red-500 text-sm mt-1"> {data.error} </div>)} */}
            </div>

            {open &&
                createPortal(
                    <div
                        ref={dropdownRef}
                        className="absolute bg-[var(--background)] rounded-[6px] border border-gray-300 dark:border-gray-600 z-[9999]"
                        style={{
                            top: dropdownPos.top,
                            left: dropdownPos.left,
                            width: dropdownPos.width,
                        }}
                    >
                        {channelOptions.map((opt) => (
                            <div
                                key={opt.value}
                                onClick={() => handleSelect(opt.value)}
                                className="flex items-center px-3 py-2 gap-1.5 cursor-pointer first:rounded-[6px_6px_0_0] last:rounded-[6px_6px_0_0] hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white text-[15px] font-semibold"
                            // style={{
                            //     gap: 16,
                            //     cursor: 'pointer',
                            //     backgroundColor: data.value === opt.value ? '#f3e8ff' : 'white',
                            // }}
                            >
                                {opt.icon}
                                {opt.label}
                            </div>
                        ))}
                    </div>,
                    document.body
                )}
            <Handle
                type="source"
                position={Position.Right}
                style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }}
            />
        </div>
    );
};