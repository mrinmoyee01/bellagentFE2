import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
    Box,
    Stack,
    TextField,
} from '@mui/material';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCaseData } from '@/helpers/constants';
import { useUpdatePromptMutation } from '@/store/api/aiApis';
import { toast } from 'react-toastify';
import { Grid } from '@mui/material';

interface ModalProps {
    open: boolean;
    isEdit: boolean;
    onClose: () => void;
    selectedUseCase: { businessFunction?: string; useCaseType?: string };
    onSubmit: (finalPrompt: string) => Promise<void>;
}

// Validation schema
const schema = z.object({
    businessFunction: z.string().nonempty('Please select a Business Function'),
    useCaseType: z.string().nonempty('Please select a Use Case Type'),
    instruction: z.string().nonempty('Please enter an instruction'),
});

type FormValues = z.infer<typeof schema>;

const GeneratePromptModal: React.FC<ModalProps> = ({
    open,
    onClose,
    selectedUseCase,
    onSubmit,
    isEdit
}) => {
    const [updatePrompt, { isLoading: isUpdating }] =
        useUpdatePromptMutation();

    // react-hook-form setup with Zod resolver
    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        reset,
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            businessFunction: selectedUseCase.businessFunction ?? '',
            useCaseType: selectedUseCase.useCaseType ?? '',
            instruction: '',
        },
    });

    // Watch dropdown values
    const bfKey = watch('businessFunction');
    const ucKey = watch('useCaseType');

    // Memoize selected business function and type lookup
    const selectedBF = useMemo(
        () => useCaseData.find((bf) => bf.key === bfKey),
        [bfKey]
    );
    const selectedType = useMemo(
        () => selectedBF?.types.find((t) => t.key === ucKey),
        [selectedBF, ucKey]
    );

    // Current prompt state
    const [currentPrompt, setCurrentPrompt] = useState(
        () => selectedType?.prompt ?? ''
    );
    const [editing, setEditing] = useState(false);
    const [askUpdate, setAskUpdate] = useState(true);
    const [modifyCount, setModifyCount] = useState(0);
    const [isSubmittingPrompt, setIsSubmittingPrompt] = useState(false);

    // Reset form and prompt when modal opens or selected use case changes
    useEffect(() => {
        if (!open) return;
        reset({
            businessFunction: bfKey,
            useCaseType: ucKey,
            instruction: '',
        });
        setCurrentPrompt(selectedType?.prompt ?? '');
        setEditing(false);
        setAskUpdate(true);
        setModifyCount(0);
    }, [open, selectedType, bfKey, ucKey, reset]);

    // Handle "Generate Prompt" submission
    const onGenerate: SubmitHandler<FormValues> = async ({
        instruction,
        businessFunction,
        useCaseType,
    }) => {
        try {
            const { newPrompt } = await updatePrompt({
                oldPrompt: currentPrompt,
                userInstruction: instruction,
            }).unwrap();
            setCurrentPrompt(newPrompt);
            setEditing(false);
            setAskUpdate(true);
            setModifyCount((c) => c + 1);
            reset({ businessFunction, useCaseType, instruction: '' });
            toast.success('New prompt generated');
        } catch (err) {
            console.error('Failed to update prompt', err);
            toast.error('Failed to update prompt');
        }
    };

    // Handle final "Submit" button
    const handlePromptSubmission = useCallback(async () => {
        setIsSubmittingPrompt(true);
        try {
            await onSubmit(currentPrompt);
        } finally {
            setIsSubmittingPrompt(false);
        }
    }, [onSubmit, currentPrompt]);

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
            <DialogTitle>Generate AI Prompt</DialogTitle>
            <DialogContent>
                <form onSubmit={handleSubmit(onGenerate)} noValidate>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 6 }}>
                            {/* Business Function selector */}
                            <Controller
                                name="businessFunction"
                                control={control}
                                render={({ field }) => (
                                    <FormControl
                                        fullWidth
                                        margin="normal"
                                        error={!!errors.businessFunction}
                                        disabled={true}
                                    >
                                        <InputLabel id="bf-label">Business Function</InputLabel>
                                        <Select {...field} labelId="bf-label" label="Business Function">
                                            {useCaseData.map((bf) => (
                                                <MenuItem key={bf.key} value={bf.key}>
                                                    {bf.label}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                        <FormHelperText>
                                            {errors.businessFunction?.message}
                                        </FormHelperText>
                                    </FormControl>
                                )}
                            />
                        </Grid>

                        <Grid size={{ xs: 6 }}>
                            {/* Use Case Type selector */}
                            <Controller
                                name="useCaseType"
                                control={control}
                                render={({ field }) => (
                                    <FormControl
                                        fullWidth
                                        margin="normal"
                                        disabled={true}
                                        error={!!errors.useCaseType}
                                    >
                                        <InputLabel id="uc-label">Use Case Type</InputLabel>
                                        <Select {...field} labelId="uc-label" label="Use Case Type">
                                            {selectedBF?.types.map((type) => (
                                                <MenuItem key={type.key} value={type.key}>
                                                    {type.label}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                        <FormHelperText>
                                            {errors.useCaseType?.message}
                                        </FormHelperText>
                                    </FormControl>
                                )}
                            />
                        </Grid>
                    </Grid>

                    {/* Display current prompt */}
                    {currentPrompt && (
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{
                                mt: 2,
                                p: 2,
                                bgcolor: 'grey.100',
                                whiteSpace: 'pre-wrap',
                                fontFamily: 'monospace',
                            }}
                        >
                            <strong>Prompt :</strong>{'\n'}
                            {currentPrompt}
                        </Typography>
                    )}

                    {/* Ask if user wants to update the prompt */}
                    {!isEdit && askUpdate && !editing && modifyCount < 4 && (
                        <Box>
                            <Typography>Do you want to update the prompt?</Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                <Button variant="outlined" onClick={() => setEditing(true)}>
                                    Yes
                                </Button>
                                <Button variant="outlined" onClick={() => setAskUpdate(false)}>
                                    No
                                </Button>
                            </Stack>
                        </Box>
                    )}

                    {/* Instruction input for updating prompt */}
                    {editing && (
                        <Box>
                            <Controller
                                name="instruction"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label="Instruction"
                                        multiline
                                        fullWidth
                                        minRows={3}
                                        placeholder="e.g. Please make it more concise"
                                        error={!!errors.instruction}
                                        helperText={errors.instruction?.message}
                                        sx={{ mt: 2 }}
                                    />
                                )}
                            />
                            <Stack
                                direction="row"
                                spacing={1}
                                justifyContent="flex-end"
                                sx={{ mt: 2 }}
                            >
                                <Button
                                    variant="outlined"
                                    onClick={() => {
                                        setEditing(false);
                                        setAskUpdate(true);
                                        reset({
                                            businessFunction: bfKey,
                                            useCaseType: ucKey,
                                            instruction: '',
                                        });
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" variant="contained" disabled={isUpdating}>
                                    {isUpdating ? 'Updating…' : 'Generate Prompt'}
                                </Button>
                            </Stack>
                        </Box>
                    )}

                    {/* Show error when modification limit reached */}
                    {modifyCount >= 4 && !editing && (
                        <Typography color="error" sx={{ mt: 2 }}>
                            You’ve reached the maximum of 4 prompt modifications.
                        </Typography>
                    )}

                    {/* Final Submit button */}
                    <Box sx={{ mt: 3 }}>
                        <Button
                            onClick={handlePromptSubmission}
                            type="button"
                            variant="contained"
                            fullWidth
                            disabled={isSubmittingPrompt}
                        >
                            {isSubmittingPrompt ? 'Submitting…' : 'Submit'}
                        </Button>
                    </Box>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default GeneratePromptModal;
