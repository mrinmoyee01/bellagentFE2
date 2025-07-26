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


interface ModalProps {
    open: boolean;
    onClose: () => void;
    selectedUseCase: { businessFunction?: string; useCaseType?: string; }
}

const schema = z.object({
    businessFunction: z.string().nonempty('Please select a Business Function'),
    useCaseType: z.string().nonempty('Please select a Use Case Type'),
});

type FormValues = z.infer<typeof schema>;


const GeneratePromptModal: React.FC<ModalProps> = ({ open, onClose, selectedUseCase }) => {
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
        },
    });

    const [editing, setEditing] = useState(false)
    const [askUpdate, setAskUpdate] = useState(true)
    const [instruction, setInstruction] = useState('')

    // Watch selections
    const bfKey = watch('businessFunction');
    const ucKey = watch('useCaseType');
    const selectedBF = useCaseData.find((bf) => bf.key === bfKey);
    const selectedType = selectedBF?.types.find((t) => t.key === ucKey);

    const onSubmitInternal: SubmitHandler<FormValues> = () => {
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
            <DialogTitle>Generate Prompt </DialogTitle>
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

                    {selectedType?.prompt && (
                        <Typography
                            variant="body2"
                            component="pre"
                            sx={{ mt: 2, p: 2, bgcolor: 'grey.100', whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}
                        >
                            <strong>AI Prompt (Template):</strong>{'\n'}
                            {selectedType.prompt}
                        </Typography>
                    )}

                    {askUpdate && !editing && (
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
                        <Box>
                            <TextField
                                label="Your instruction"
                                multiline
                                fullWidth
                                minRows={3}
                                value={instruction}
                                onChange={e => setInstruction(e.target.value)}
                                placeholder="E.g. please make it more concise"
                            />
                            <Box textAlign="right" sx={{ mt: 1 }}>
                                <Button
                                    variant="contained"
                                    disabled={!instruction.trim()}
                                > Generate Prompt </Button>
                            </Box>
                        </Box>
                    )}

                    {/* Submit Button */}
                    <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
                        <Button type="submit" variant="contained" fullWidth>
                            Submit
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default GeneratePromptModal;
