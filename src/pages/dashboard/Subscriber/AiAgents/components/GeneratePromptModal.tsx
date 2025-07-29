import React, {
    useState,
    useEffect,
    useMemo,
    useCallback,
    useRef,
} from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
    Box,
    Grid,
    Typography,
    TextField,
    IconButton,
    Button,
} from '@mui/material';
import { Send } from 'lucide-react'; // icon from lucide-react
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion'; // for animations
import { useCaseData } from '@/helpers/constants';
import { useUpdatePromptMutation } from '@/store/api/aiApis';
import { toast } from 'react-toastify';

interface ModalProps {
    open: boolean;
    isEdit: boolean;
    onClose: () => void;
    selectedUseCase: { businessFunction?: string; useCaseType?: string };
    onSubmit: (finalPrompt: string) => Promise<void>;
}

// schema only for selectors
const schema = z.object({
    businessFunction: z.string().nonempty(),
    useCaseType: z.string().nonempty(),
});
type FormValues = z.infer<typeof schema>;

interface Message {
    sender: 'user' | 'assistant';
    text: string;
}

const GeneratePromptModal: React.FC<ModalProps> = ({
    open,
    onClose,
    selectedUseCase,
    onSubmit,
    isEdit,
}) => {
    // RTK Query mutation
    const [updatePrompt, { isLoading: isUpdating }] =
        useUpdatePromptMutation();

    // react-hook-form setup for selectors
    const {
        control,
        watch,
        reset,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            businessFunction: selectedUseCase.businessFunction ?? '',
            useCaseType: selectedUseCase.useCaseType ?? '',
        },
    });

    // watch dropdowns
    const bfKey = watch('businessFunction');
    const ucKey = watch('useCaseType');

    // lookup selected use case data
    const selectedBF = useMemo(
        () => useCaseData.find(bf => bf.key === bfKey),
        [bfKey]
    );
    const selectedType = useMemo(
        () => selectedBF?.types.find(t => t.key === ucKey),
        [selectedBF, ucKey]
    );

    // chat state
    const [messages, setMessages] = useState<Message[]>([]);
    const [askUpdate, setAskUpdate] = useState(true);
    const [inputValue, setInputValue] = useState('');
    const [modifyCount, setModifyCount] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);

    // initialize chat when modal opens or use case changes
    useEffect(() => {
        if (!open) return;
        reset({ businessFunction: bfKey, useCaseType: ucKey });
        const initial = selectedType?.prompt ?? '';
        setMessages([{ sender: 'assistant', text: initial }]);
        setAskUpdate(true);
        setInputValue('');
        setModifyCount(0);
    }, [open, selectedType, bfKey, ucKey, reset]);

    // auto-scroll on new messages or question bubble
    useEffect(() => {
        scrollRef.current?.scrollTo({
            top: scrollRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }, [messages, askUpdate]);

    // user chooses to update
    const handleUpdateYes = () => {
        setAskUpdate(false);
    };
    // user chooses not to update
    const handleUpdateNo = () => {
        setAskUpdate(false);
    };

    // send instruction and get AI response
    const handleSend = async () => {
        const instruction = inputValue.trim();
        if (!instruction || modifyCount >= 4) return;
        // add user message
        setMessages(msgs => [...msgs, { sender: 'user', text: instruction }]);
        setInputValue('');
        try {
            const { newPrompt } = await updatePrompt({
                oldPrompt: messages[messages.length - 1].text,
                userInstruction: instruction,
            }).unwrap();
            // add assistant response
            setMessages(msgs => [
                ...msgs,
                { sender: 'assistant', text: newPrompt },
            ]);
            setModifyCount(c => c + 1);
            toast.success('Prompt updated');
        } catch (err) {
            console.error(err);
            toast.error('Failed to update prompt');
        }
    };

    // final submit
    const handleSubmitFinal = useCallback(async () => {
        await onSubmit(messages[messages.length - 1].text);
    }, [messages, onSubmit]);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: 600, borderRadius: 2 } }}
        >
            <DialogTitle>Generate AI Prompt</DialogTitle>
            <DialogContent>
                {/* selectors side by side */}
                <Grid container spacing={2} sx={{ mt: 2 }}>
                    <Grid size={{ xs: 6 }}>
                        <Controller
                            name="businessFunction"
                            control={control}
                            render={({ field }) => (
                                <FormControl
                                    fullWidth
                                    error={!!errors.businessFunction}
                                    disabled
                                >
                                    <InputLabel>Business Function</InputLabel>
                                    <Select {...field} label="Business Function">
                                        {useCaseData.map(bf => (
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
                        <Controller
                            name="useCaseType"
                            control={control}
                            render={({ field }) => (
                                <FormControl
                                    fullWidth
                                    error={!!errors.useCaseType}
                                    disabled
                                >
                                    <InputLabel>Use Case Type</InputLabel>
                                    <Select {...field} label="Use Case Type">
                                        {selectedBF?.types.map(t => (
                                            <MenuItem key={t.key} value={t.key}>
                                                {t.label}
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

                {/* chat history container */}
                <Box
                    ref={scrollRef}
                    sx={{
                        mt: 2,
                        p: 2,
                        height: 300,
                        overflowY: 'auto',
                        bgcolor: 'grey.100',
                        borderRadius: 1,
                    }}
                >
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: idx * 0.1 }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent:
                                        msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                    mb: 1,
                                }}
                            >
                                <Box
                                    sx={{
                                        maxWidth: '75%',
                                        p: 1,
                                        borderRadius: 1,
                                        bgcolor:
                                            msg.sender === 'user' ? 'primary.light' : 'grey.200',
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        sx={{ whiteSpace: 'pre-wrap' }}
                                    >
                                        {msg.text}
                                    </Typography>
                                </Box>
                            </Box>
                        </motion.div>
                    ))}

                    {/* system question bubble */}
                    {askUpdate && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: messages.length * 0.1 }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    mb: 1,
                                }}
                            >
                                <Box
                                    sx={{
                                        maxWidth: '75%',
                                        p: 1.5,
                                        borderRadius: 1,
                                        bgcolor: 'rgba(0,0,0,0.05)',
                                        textAlign: 'center',
                                    }}
                                >
                                    <Typography variant="body2">
                                        Do you want to update the prompt?
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            gap: 1,
                                            mt: 1,
                                        }}
                                    >
                                        <Button size="small" variant="outlined" onClick={handleUpdateYes}>
                                            Yes
                                        </Button>
                                        <Button size="small" variant="outlined" onClick={handleUpdateNo}>
                                            No
                                        </Button>
                                    </Box>
                                </Box>
                            </Box>
                        </motion.div>
                    )}
                </Box>

                {/* input area, only after "Yes" */}
                {!askUpdate && (
                    <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                        <TextField
                            fullWidth
                            placeholder={
                                modifyCount >= 4
                                    ? 'Modification limit reached'
                                    : 'Type your instruction…'
                            }
                            value={inputValue}
                            onChange={e => setInputValue(e.target.value)}
                            disabled={isUpdating || modifyCount >= 4}
                            onKeyDown={e => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                        />
                        <IconButton
                            onClick={handleSend}
                            disabled={
                                !inputValue.trim() || isUpdating || modifyCount >= 4
                            }
                            sx={{ ml: 1 }}
                        >
                            <Send size={20} />
                        </IconButton>
                    </Box>
                )}

                {/* modification limit notice */}
                {modifyCount >= 4 && !askUpdate && (
                    <Typography color="error" sx={{ mt: 1 }}>
                        You’ve reached the maximum of 4 prompt modifications.
                    </Typography>
                )}

                {/* final submit */}
                {!isEdit && (
                    <Box sx={{ mt: 3 }}>
                        <Button
                            fullWidth
                            variant="contained"
                            onClick={handleSubmitFinal}
                        >
                            Submit Prompt
                        </Button>
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default GeneratePromptModal;
