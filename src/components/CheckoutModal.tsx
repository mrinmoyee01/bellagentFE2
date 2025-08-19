import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, X } from 'lucide-react';

import { useCheckoutPlanMutation } from '@/store/api/subscriptionApi';

type CheckoutModalProps = {
    open: boolean;
    onClose: () => void;
    planKey: string;
    onSuccess: (url: string) => void;
    onError: (error: string) => void;
};

export const CheckoutModal = ({
    open,
    onClose,
    planKey,
    onSuccess,
    onError,
}: CheckoutModalProps) => {
    const [checkoutPlan, { isLoading }] = useCheckoutPlanMutation();
    const [hasInitiated, setHasInitiated] = useState(false);

    useEffect(() => {
        if (open && !hasInitiated) {
            setHasInitiated(true);
            
            const initiateCheckout = async () => {
                try {
                    const result = await checkoutPlan({
                        planKey: planKey,
                        successUrl: `${window.location.origin}/dashboard?type=success`,
                        // successUrl: `https://app-staging.bellagent.ai/dashboard?type=success`,
                        cancelUrl: `${window.location.origin}/dashboard?type=cancel`,
                        // cancelUrl: `https://app-staging.bellagent.ai/dashboard?type=cancel`,
                        cadence: "monthly"
                    }).unwrap();

                    onSuccess(result.url);
                } catch (error: any) {
                    onError(error.message || 'Failed to initiate checkout');
                }
            };

            initiateCheckout();
        }
    }, [open, hasInitiated, checkoutPlan, planKey, onSuccess, onError]);

    const handleClose = () => {
        setHasInitiated(false);
        onClose();
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <motion.div
                        className="relative w-full max-w-md rounded-lg bg-white dark:bg-gray-800 shadow-lg p-6"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                    >
                        <button
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            onClick={handleClose}
                            aria-label="Close"
                        >
                            <X size={20} />
                        </button>

                        <div className="text-center">
                            <div className="mb-4">
                                <Loader2 className="w-12 h-12 mx-auto animate-spin text-brand-600" />
                            </div>
                            
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Processing Your Request
                            </h3>
                            
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                                Please wait while we are redirecting you to the checkout page...
                            </p>
                            
                            {isLoading && (
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                    This may take a few seconds
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};