import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, Chip } from '@mui/material';

import { type PlanCatalogItem } from '@/store/api/subscriptionApi';

interface UpgradeModalProps {
    open: boolean;
    onClose: () => void;
    currentPlan: PlanCatalogItem | null;
    nextPlan: PlanCatalogItem | null;
    onUpdate: () => void;
    onCancel: () => void;
    isTrialConversion?: boolean;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({
    open,
    onClose,
    currentPlan,
    nextPlan,
    onUpdate,
    onCancel
}) => {
    if (!nextPlan) return null;

    const formatNumber = (num: number | null) => {
        if (num === null) return 'Unlimited';
        return num.toLocaleString();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Typography variant="h5" component="div" className="font-semibold">
                    Upgrade to {nextPlan.name}
                </Typography>
            </DialogTitle>
            
            <DialogContent>
                <Box className="space-y-6">
                    {/* Current Plan vs New Plan Comparison */}
                    <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Current Plan */}
                        {currentPlan && (
                            <Box className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                <Typography variant="h6" className="mb-2 text-gray-600 dark:text-gray-400">
                                    Current Plan
                                </Typography>
                                <Typography variant="h5" className="font-bold mb-3">
                                    {currentPlan.name}
                                </Typography>
                                <Box className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span>Credits:</span>
                                        <span className="font-semibold">{formatNumber(currentPlan.defaultCreditLimit)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Agents:</span>
                                        <span className="font-semibold">{formatNumber(currentPlan.defaultAgentLimit)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Templates:</span>
                                        <span className="font-semibold">{formatNumber(currentPlan.defaultTemplateLimit)}</span>
                                    </div>
                                    {currentPlan.includedMemberSeats && (
                                        <div className="flex justify-between">
                                            <span>Member Seats:</span>
                                            <span className="font-semibold">{formatNumber(currentPlan.includedMemberSeats)}</span>
                                        </div>
                                    )}
                                </Box>
                            </Box>
                        )}

                        {/* New Plan */}
                        <Box className="border-2 border-blue-500 rounded-lg p-4 bg-blue-50 dark:bg-blue-900/20">
                            <Box className="flex items-center gap-2 mb-2">
                                <Typography variant="h6" className="text-blue-600 dark:text-blue-400">
                                    Upgrade to
                                </Typography>
                                <Chip label="Recommended" color="primary" size="small" />
                            </Box>
                            <Typography variant="h5" className="font-bold mb-3">
                                {nextPlan.name}
                            </Typography>
                            <Box className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span>Credits:</span>
                                    <span className="font-semibold text-green-600 dark:text-green-400">
                                        {formatNumber(nextPlan.defaultCreditLimit)}
                                        {currentPlan && nextPlan.defaultCreditLimit && currentPlan.defaultCreditLimit && 
                                            nextPlan.defaultCreditLimit > currentPlan.defaultCreditLimit && (
                                            <span className="ml-1 text-xs">
                                                (+{formatNumber(nextPlan.defaultCreditLimit - currentPlan.defaultCreditLimit)})
                                            </span>
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Agents:</span>
                                    <span className="font-semibold text-green-600 dark:text-green-400">
                                        {formatNumber(nextPlan.defaultAgentLimit)}
                                        {currentPlan && nextPlan.defaultAgentLimit && currentPlan.defaultAgentLimit && 
                                            nextPlan.defaultAgentLimit > currentPlan.defaultAgentLimit && (
                                            <span className="ml-1 text-xs">
                                                (+{formatNumber(nextPlan.defaultAgentLimit - currentPlan.defaultAgentLimit)})
                                            </span>
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Templates:</span>
                                    <span className="font-semibold text-green-600 dark:text-green-400">
                                        {formatNumber(nextPlan.defaultTemplateLimit)}
                                        {currentPlan && nextPlan.defaultTemplateLimit && currentPlan.defaultTemplateLimit && 
                                            nextPlan.defaultTemplateLimit > currentPlan.defaultTemplateLimit && (
                                            <span className="ml-1 text-xs">
                                                (+{formatNumber(nextPlan.defaultTemplateLimit - currentPlan.defaultTemplateLimit)})
                                            </span>
                                        )}
                                    </span>
                                </div>
                                {nextPlan.includedMemberSeats && (
                                    <div className="flex justify-between">
                                        <span>Member Seats:</span>
                                        <span className="font-semibold text-green-600 dark:text-green-400">
                                            {formatNumber(nextPlan.includedMemberSeats)}
                                        </span>
                                    </div>
                                )}
                            </Box>
                        </Box>
                    </Box>

                    {/* Plan Details */}
                    <Box className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                        <Typography variant="h6" className="mb-3">Plan Details</Typography>
                        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="font-semibold">Minimum Term:</span>
                                <span className="ml-2">{nextPlan.minTermMonths} months</span>
                            </div>
                            <div>
                                <span className="font-semibold">Self Service:</span>
                                <span className="ml-2">{nextPlan.isSelfServe ? 'Yes' : 'No'}</span>
                            </div>
                            {nextPlan.defaultCorrectionGraceDays && (
                                <div>
                                    <span className="font-semibold">Grace Period:</span>
                                    <span className="ml-2">{nextPlan.defaultCorrectionGraceDays} days</span>
                                </div>
                            )}
                        </Box>
                    </Box>
                </Box>
            </DialogContent>
            
            <DialogActions className="p-6 pt-0">
                <Button 
                    onClick={onCancel} 
                    variant="outlined" 
                    color="inherit"
                    className="mr-3"
                >
                    Cancel
                </Button>
                <Button 
                    onClick={onUpdate} 
                    variant="contained" 
                    color="primary"
                    className="bg-blue-600 hover:bg-blue-700"
                >
                    Upgrade to {nextPlan.name}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default UpgradeModal;