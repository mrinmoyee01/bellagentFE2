import { type JSX, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Handle, type NodeProps, Position } from '@xyflow/react';
import { useThreeDotTrigger } from '../hooks/useThreeDotTrigger';
import { themeColor } from '@/helpers/constants';

interface ChannelOption {
    label: string;
    value: string;
    icon: string | JSX.Element;
    onClick?: () => void;
    status?: boolean;
}

interface DropdownNodeData {
    label: string;
    value?: string;
    error?: boolean;
    channelOptions?: ChannelOption[];
    onChange?: (value: string) => void;
    onThreeDots?: () => void;
}

type Props = {
    className?: string;
} & Pick<NodeProps, 'selected' | 'id' | 'type' | 'dragHandle' | 'isConnectable'> & {
    data: DropdownNodeData;
};

export const DropdownNode = ({ data, className }: Props) => {
    const Trigger = useThreeDotTrigger(() => data?.onThreeDots?.());

    const [open, setOpen] = useState<boolean>(false);
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
    const [scale, setScale] = useState<number>(1);
    const boxRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedOption = data.channelOptions?.find(opt => opt.value === data.value);

    const handleSelect = (value: string) => {
        const selected = data.channelOptions?.find(opt => opt.value === value);
        selected?.onClick?.();
        data.onChange?.(value);
        setOpen(false);
    };

    // Update dropdown position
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

    // Outside click handler
    useEffect(() => {
        const handleOutsideClick = (e: MouseEvent) => {
            if (
                open &&
                !wrapperRef.current?.contains(e.target as Node) &&
                !dropdownRef.current?.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('click', handleOutsideClick, true);
        return () => {
            document.removeEventListener('click', handleOutsideClick, true);
        };
    }, [open]);

    useEffect(() => {
        const calculateScale = () => {
            if (!wrapperRef.current) return;
            const width = wrapperRef.current.offsetWidth;
            const newScale = Math.max(0.8, Math.min(width / 240, 1.2)); // scale between 0.8 and 1.2
            setScale(newScale);
        };

        calculateScale();
        window.addEventListener('resize', calculateScale);
        return () => window.removeEventListener('resize', calculateScale);
    }, []);
    useEffect(() => {
        if (!wrapperRef.current) return;

        const observer = new ResizeObserver(entries => {
            for (const entry of entries) {
                const width = entry.contentRect.width;
                const newScale = Math.max(0.75, Math.min(width / 240, 1.3)); // clamp between 0.75 and 1.3
                setScale(newScale);
            }
        });

        observer.observe(wrapperRef.current);

        return () => observer.disconnect();
    }, []);

    // Responsiveness scale - could be derived dynamically as well
    const iconSize = `${16 * scale}px`;
    const fontSize = `${14 * scale}px`;

    return (
        <div
            ref={wrapperRef}
            className={`flex flex-col justify-center bg-white hover:bg-[#F3E9FF] dark:bg-gray-800 hover:dark:bg-[#4f3d72] border border-[#9747FF] rounded-[10px] px-4 py-3 pb-4 min-h-33 relative w-60 transition hover:ring-2 hover:ring-[#9747FF] duration-300 ${className ?? ''}`}
        >
            {/* Three dot menu */}
            <div className="absolute top-2 right-2">
                <button className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-white dark:hover:bg-gray-400 transition">
                    {Trigger}
                </button>
            </div>

            {/* Label */}
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white pr-5">{data.label}</h3>

            {/* Dropdown Button */}
            <div
                ref={boxRef}
                className="mt-2 h-8 flex items-center justify-between cursor-pointer"
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen((prev) => !prev);
                }}
            >
                <span className="flex items-center gap-2 text-md font-semibold text-gray-900 dark:text-white">
                    <span
                        className={`w-2 h-2 rounded-full ${
                            selectedOption?.status ? 'bg-green-500' : 'bg-red-500'
                        }`}
                    ></span>
                                    {selectedOption?.icon && typeof selectedOption.icon === 'string' ? (
                                        <img src={selectedOption.icon} alt={selectedOption.label} style={{ width: iconSize, height: iconSize }} />
                                    ) : (
                                        selectedOption?.icon
                                    )}
                                    <span style={{ fontSize }}>{selectedOption?.label || 'Select Channel'}</span>
                </span>
                <span className="text-xs">▼</span>
            </div>

            {/* Status Badge */}
            <div className="pt-3 mt-auto">
                {!data.error ? (
                    <span className="inline-flex items-center bg-success-700 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
            <img src="/images/icons/circle-check-icon.svg" alt="" className="w-4 mr-1" /> Complete
          </span>
                ) : (
                    <span className="inline-flex items-center bg-error-500 text-white text-xs px-2.5 py-1.5 rounded-[10px]">
            <img src="/images/icons/cross-white-icon.svg" alt="" className="w-4 mr-1" /> Failed
          </span>
                )}
            </div>

            {/* Dropdown Options */}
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
                        {data.channelOptions?.map((opt) => (
                            <div
                                key={opt.value}
                                onClick={() => handleSelect(opt.value)}
                                className="flex items-center px-3 py-2 gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
                            >
                                {typeof opt.icon === 'string' ? (
                                    <img src={opt.icon} alt={opt.label} style={{ width: iconSize, height: iconSize }} />
                                ) : (
                                    opt.icon
                                )}
                                <span style={{ fontSize }}>{opt.label}</span>
                            </div>
                        ))}
                    </div>,
                    document.body
                )}

            {/* Connector handle */}
            <Handle
                type="source"
                position={Position.Right}
                style={{ background: themeColor, width: 10, height: 10, borderRadius: 7 }}
            />
        </div>
    );
};
