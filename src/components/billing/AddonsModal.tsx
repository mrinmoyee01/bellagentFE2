import { useMemo, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    RadioGroup,
    FormControlLabel,
    Radio,
    TextField,
    Button,
    IconButton,
    Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";

import { useCheckoutAddonMutation, type iAddon } from "@/store/api/subscriptionApi";
import { envConfig } from "@/configs/env";
import {X } from "lucide-react";

/**
 * AddonsModal
 * - Fetches add-ons from /api/subscription/admin/catalog/addons
 * - User can select ONLY ONE add-on, and adjust quantity (>0)
 * - On proceed, creates checkout session via /api/subscription/checkout/addon
 */
interface AddonsModalProps {
    open: boolean;
    onClose: () => void;
}

const renderAddonSubtitle = (addon: iAddon) => {
    // Simple subtitle based on type/amounts (keeps UI consistent with project tone)
    if (addon.type === "credits" && addon.creditAmount) return `${addon.creditAmount.toLocaleString()} credits`;
    if (addon.type === "seat" && addon.seatsAmount) return `${addon.seatsAmount} extra seat`;
    return addon.type.replace(/_/g, " ");
};

export default function AddonsModal({ open, onClose }: AddonsModalProps) {
    // const { data: addons = [], isLoading, isFetching, error } = useGetAdminAddonsQuery();
    const addons: iAddon[] = [], isLoading = false, isFetching = false, error = null
    const [selectedKey, setSelectedKey] = useState<string>("");
    const [qty, setQty] = useState<number>(1);
    const [checkout, { isLoading: isCheckingOut }] = useCheckoutAddonMutation();

    const selectedAddon: iAddon | undefined = useMemo(
        () => addons.find(a => a.key === selectedKey),
        [addons, selectedKey]
    );

    const canProceed = !!selectedAddon && qty > 0 && !isCheckingOut;

    const handleProceed = async () => {
        if (!selectedAddon) return;
        try {
            const basePath = `${envConfig.CURRENT_URL}/dashboard`
            const payload = {
                addonKey: selectedAddon.key,
                quantity: qty,
                successUrl: `${basePath}/billing/success`,
                cancelUrl: `${basePath}/billing/cancel`,
            };
            const res = await checkout(payload).unwrap();
            // Redirect to Stripe checkout
            window.location.href = res.url;
        } catch (e: any) {
            // Basic inline alert (consistent with project’s minimal toasts)
            console.log(e, 'Checkout failed')
        }
    };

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
            <DialogTitle className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span>Add-on Options</span>
                </div>
                <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
            </DialogTitle>
            <DialogContent dividers>
                {isLoading || isFetching ? (
                    <div className="py-10 text-center text-sm opacity-70">Loading add-ons…</div>
                ) : error ? (
                    <div className="py-10 text-center text-sm text-red-600">Failed to load add-ons</div>
                ) : addons.length === 0 ? (
                    <div className="py-10 text-center text-sm opacity-70">No add-ons available</div>
                ) : (
                    <div className="space-y-3">
                        {/* Single-select radio (only 1 add-on can be selected) */}
                        <RadioGroup
                            value={selectedKey}
                            onChange={(e) => setSelectedKey(e.target.value)}
                        >
                            {addons.map((addon) => (
                                <label
                                    key={addon.key}
                                    className={`block border rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition ${selectedKey === addon.key
                                        ? "border-blue-500 ring-2 ring-blue-100 dark:ring-blue-900/40"
                                        : "border-gray-200 dark:border-gray-700"
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <FormControlLabel
                                            value={addon.key}
                                            control={<Radio size="small" />}
                                            label=""
                                            className="mt-0.5"
                                        />
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="font-medium">{addon.name}</div>
                                                    <div className="text-xs opacity-70">{renderAddonSubtitle(addon)}</div>
                                                </div>
                                                {/* amount is optional; if present show a hint */}
                                                {typeof addon.amount === "number" && (
                                                    <div className="text-sm font-semibold">
                                                        {(addon.amount / 100).toLocaleString(undefined, {
                                                            style: "currency",
                                                            currency: "USD",
                                                            minimumFractionDigits: 2,
                                                        })}
                                                        <span className="text-xs opacity-70"> / mo</span>
                                                    </div>
                                                )}
                                            </div>
                                            {selectedKey === addon.key && (
                                                <div className="mt-3 flex items-center gap-3">
                                                    <TextField
                                                        size="small"
                                                        type="number"
                                                        inputProps={{ min: 1 }}
                                                        label="Quantity"
                                                        value={qty}
                                                        onChange={(e) => {
                                                            const v = Number(e.target.value);
                                                            setQty(Number.isFinite(v) ? Math.max(1, Math.floor(v)) : 1);
                                                        }}
                                                        className="max-w-[140px]"
                                                    />
                                                    <div className="text-xs opacity-70">
                                                        You can buy multiple quantity of this single add-on.
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </RadioGroup>
                    </div>
                )}
            </DialogContent>
            <DialogActions className="!px-6 !py-4">                
                <div className="flex flex-wrap gap-4 justify-center items-center w-full">
                    <span className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer" onClick={onClose}>Cancel</span>
                    <button
                        type="submit"
                        className="w-auto py-2 px-4 ml-auto min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] font-medium transition duration-300 cursor-pointer outline-none"
                        onClick={handleProceed}><ShoppingCartCheckoutIcon /> Proceed to Checkout</button>
                </div>
            </DialogActions>
        </Dialog>
    );
}