import React, { useState } from 'react';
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


interface ModalProps {
    open: boolean;
    onClose: () => void;
    selectedUseCase: { businessFunction?: string; useCaseType?: string; }
    onSubmit: (finalPrompt: string) => void;
}

const schema = z.object({
    businessFunction: z.string().nonempty('Please select a Business Function'),
    useCaseType: z.string().nonempty('Please select a Use Case Type'),
    instruction: z.string().nonempty('Please enter an instruction'),
});

type FormValues = z.infer<typeof schema>;


const GeneratePromptModal: React.FC<ModalProps> = ({ open, onClose, selectedUseCase, onSubmit }) => {
    const [updatePrompt, { isLoading: isUpdating }] = useUpdatePromptMutation();
    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        reset,
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            businessFunction: selectedUseCase?.businessFunction ?? '',
            useCaseType: selectedUseCase?.useCaseType ?? '',
            instruction: '',
        },
    });

    const [editing, setEditing] = useState(false)
    const [askUpdate, setAskUpdate] = useState(true)
    const [modifyCount, setModifyCount] = useState(0)

    // Watch selections
    const bfKey = watch('businessFunction');
    const ucKey = watch('useCaseType');
    const selectedBF = useCaseData.find((bf) => bf.key === bfKey);
    const selectedType = selectedBF?.types.find((t) => t.key === ucKey);

    const [currentPrompt, setCurrentPrompt] = useState(selectedType?.prompt ?? '');


    const onGenerate: SubmitHandler<FormValues> = async ({ instruction, businessFunction, useCaseType }) => {
        try {
            const { newPrompt } = await updatePrompt({
                oldPrompt: currentPrompt,
                userInstruction: instruction,
            }).unwrap();
            setCurrentPrompt(newPrompt);
            setEditing(false);
            setAskUpdate(true);
            setModifyCount(c => c + 1)
            reset({ businessFunction, useCaseType, instruction: '' });
        } catch (err) {
            console.error('Failed to update prompt', err);
        }
    };

    const handlePromptSubmission = async () => {
        await onSubmit(currentPrompt)
    }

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
            <DialogTitle>Generate Prompt </DialogTitle>
            <DialogContent>
                <form onSubmit={handleSubmit(onGenerate)} noValidate>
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

                    {currentPrompt && (
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{ mt: 2, p: 2, bgcolor: 'grey.100', whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}
                        >
                            <strong>AI Prompt (Template):</strong>{'\n'}
                            {currentPrompt}
                        </Typography>
                    )}

                    {askUpdate && !editing && modifyCount < 4 && (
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

                    {editing && (
                        <Box >
                            <Controller
                                name="instruction"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label="Your instruction"
                                        multiline
                                        fullWidth
                                        minRows={3}
                                        placeholder="E.g. please make it more concise"
                                        error={!!errors.instruction}
                                        helperText={errors.instruction?.message}
                                        sx={{ mt: 2 }}
                                    />
                                )}
                            />
                            <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 2 }}>
                                <Button variant="outlined" onClick={() => { setEditing(false); setAskUpdate(true); reset({ ...watch(), instruction: '' }); }}>
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? 'Updating…' : 'Generate Prompt'}
                                </Button>
                            </Stack>
                        </Box>
                    )}

                    {modifyCount >= 4 && !editing && (
                        <Typography color="error" sx={{ mt: 2 }}>
                            You’ve reached the maximum of 4 prompt modifications.
                        </Typography>
                    )}

                    {/* Submit Button */}
                    <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
                        <Button onClick={handlePromptSubmission} type="button" variant="contained" fullWidth>
                            Submit
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default GeneratePromptModal;
