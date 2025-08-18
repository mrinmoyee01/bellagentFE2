import React, { useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Button,
    FormHelperText,
} from '@mui/material';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useCaseData } from '@/helpers/constants';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (businessFunction: string, useCaseType: string) => void;
}


const schema = z.object({
    businessFunction: z.string().nonempty('Please select a Business Function'),
    useCaseType: z.string().nonempty('Please select a Use Case Type'),
});

type FormValues = z.infer<typeof schema>;

const UseCaseModal: React.FC<ModalProps> = ({ open, onClose, onSubmit }) => {
    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
        reset,
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            businessFunction: '',
            useCaseType: '',
        },
    });

    // Watch selections
    const bfKey = watch('businessFunction');
    const ucKey = watch('useCaseType');
    const selectedBF = useCaseData.find((bf) => bf.key === bfKey);
    const selectedType = selectedBF?.types.find((t) => t.key === ucKey);

    // Clear useCaseType when businessFunction changes
    useEffect(() => {
        setValue('useCaseType', '');
    }, [bfKey, setValue]);

    const onSubmitInternal: SubmitHandler<FormValues> = (data) => {
        onSubmit(data.businessFunction, data.useCaseType);
        reset();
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
            <DialogTitle>Use Case</DialogTitle>
            <DialogContent>
                <form noValidate onSubmit={handleSubmit(onSubmitInternal)}>
                    {/* Business Function */}
                    <Controller
                        name="businessFunction"
                        control={control}
                        render={({ field }) => (
                            <FormControl fullWidth margin="normal" error={!!errors.businessFunction}>
                                <InputLabel id="bf-label">Business Function</InputLabel>
                                <Select
                                    {...field}
                                    labelId="bf-label"
                                    label="Business Function"
                                >
                                    {useCaseData.map((bf) => (
                                        <MenuItem key={bf.key} value={bf.key}>
                                            {bf.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                                <FormHelperText>{errors.businessFunction?.message}</FormHelperText>
                            </FormControl>
                        )}
                    />

                    {/* Use Case Type */}
                    <Controller
                        name="useCaseType"
                        control={control}
                        render={({ field }) => (
                            <FormControl
                                fullWidth
                                margin="normal"
                                disabled={!bfKey}
                                error={!!errors.useCaseType}
                            >
                                <InputLabel id="uc-label">Use Case Type</InputLabel>
                                <Select
                                    {...field}
                                    labelId="uc-label"
                                    label="Use Case Type"
                                >
                                    {selectedBF?.types.map((type) => (
                                        <MenuItem key={type.key} value={type.key}>
                                            {type.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                                <FormHelperText>{errors.useCaseType?.message}</FormHelperText>
                            </FormControl>
                        )}
                    />

                    {/* Action Execution */}
                    {selectedType && (
                        <Typography variant="body2" sx={{ mt: 2 }}>
                            {selectedType.description}
                        </Typography>
                    )}

                    {/* Submit Button */}
                    <div className="flex justify-center mt-6">
                        <button type="submit" className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">
                            Submit
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default UseCaseModal;
