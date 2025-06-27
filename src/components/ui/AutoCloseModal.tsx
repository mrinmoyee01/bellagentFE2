import {useEffect, useRef} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    XCircle,
    CheckCircle,
    Info,
    AlertTriangle,
    X,
} from 'lucide-react';

type AutoCloseModalProps = {
    open: boolean;
    onClose: () => void;
    message?: string | null;
    header?: string | null;
    type?: 'error' | 'warning' | 'success' | 'info';
};

const iconMap = {
    error: <XCircle className="text-error-500 w-5 h-5" />,
    warning: <AlertTriangle className="text-warning-500 w-5 h-5" />,
    success: <CheckCircle className="text-success-500 w-5 h-5" />,
    info: <Info className="text-brand-500 w-5 h-5" />,
};

const bgMap = {
    error: 'bg-error-50 dark:bg-error-900/80',
    warning: 'bg-warning-50 dark:bg-warning-900/80',
    success: 'bg-success-50 dark:bg-success-900/80',
    info: 'bg-brand-50 dark:bg-brand-900/80',
};

const borderMap = {
    error: 'border-l-4 border-error-500',
    warning: 'border-l-4 border-warning-500',
    success: 'border-l-4 border-success-500',
    info: 'border-l-4 border-brand-500',
};

export const AutoCloseModal = ({
                                   open,
                                   onClose,
                                   message = 'Something went wrong!',
                                   header = null,
                                   type = 'info',
                               }: AutoCloseModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);

    // Auto-close after 3s
    useEffect(() => {
        if (open) {
            const timer = setTimeout(onClose, 3000);
            return () => clearTimeout(timer);
        }
    }, [open, onClose]);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <motion.div
                        ref={modalRef}
                        className={`relative w-full max-w-sm rounded-lg border shadow-lg p-4 sm:p-5 ${bgMap[type]} ${borderMap[type]}`}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                    >
                        <button
                            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer"
                            onClick={onClose}
                            aria-label="Close"
                        >
                            <X size={16} />
                        </button>

                        <div className="flex items-start gap-3">
                            <div className="mt-0.5">{iconMap[type]}</div>
                            <div className="text-sm font-medium text-foreground dark:text-white">
                                {header ? (
                                    <>
                                        <h3 className="text-base font-semibold mb-1">{header}</h3>
                                        <p className="leading-relaxed text-sm text-gray-700 dark:text-gray-300">
                                            {message}
                                        </p>
                                    </>
                                ) : (
                                    message
                                )}
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
