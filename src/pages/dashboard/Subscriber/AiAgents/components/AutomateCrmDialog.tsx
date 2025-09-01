import React, { useState } from 'react'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    Select,
    MenuItem,
    type SelectChangeEvent,
    CircularProgress,
} from '@mui/material'


export interface AutomateCrmDialogProps {
    open: boolean
    onClose: () => void
    onSubmit: (crmId: string) => void
    /** supply your CRM options with labels & images */
    options: { value: string; label: string; id: string; img?: string; icon?: 'doc' | 'db' }[]
}

export const AutomateCrmDialog: React.FC<AutomateCrmDialogProps> = ({
    open,
    onClose,
    onSubmit,
    options,
}) => {
    const [value, setValue] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e: SelectChangeEvent<string>) => {
        setValue(e.target.value)
    }

    const handleSubmit = async () => {
        if (!value) return
        setLoading(true)
        try {
            onSubmit(value)
        } finally {
            setLoading(false)
        }
    }


    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '338px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle>Choose CRM</DialogTitle>
            <DialogContent>
                <div className="mb-4">
                    <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">
                        CRM
                    </label>
                    <div className="select-option-img">
                        <Select
                            fullWidth
                            value={value}
                            onChange={handleChange}
                            displayEmpty
                            renderValue={(val) => {
                                if (!val) return 'Select a CRM'
                                const selected = options.find((o) => o.id === val)!
                                return (
                                    <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-white font-medium h-full">
                                        <img
                                            src={selected.img}
                                            alt={selected.label}
                                            className="w-5 h-auto"
                                        />
                                        {selected.label}
                                    </div>
                                )
                            }}
                        >
                            {options.map((opt) => (
                                <MenuItem
                                    key={opt.id}
                                    value={opt.id}
                                    className="flex items-center gap-2 !text-sm text-gray-700 dark:text-white font-medium !px-4 !py-2.5"
                                >
                                    <img
                                        src={opt.img}
                                        alt={opt.label}
                                        className="w-5 h-auto"
                                    />
                                    {opt.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </div>
                </div>
                <div className="flex items-start mb-4">
                    <button
                        type="button"
                        className="text-sm text-brand-700 font-semibold hover:underline ml-auto"
                        onClick={async () => {
                            setLoading(true);
                            try {
                                await onSubmit('no-crm');
                            } finally {
                                setLoading(false);
                            }
                        }}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={20} color="inherit" /> : "Skip CRM Sync"}

                    </button>
                </div>
                {!loading && <button
                    type="button"
                    className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none flex items-center justify-center gap-2"
                    onClick={handleSubmit}
                    disabled={!value || loading}
                >
                    {loading && <CircularProgress size={20} color="inherit" />}
                    Submit
                </button>}

            </DialogContent>
        </Dialog>
    )
}
