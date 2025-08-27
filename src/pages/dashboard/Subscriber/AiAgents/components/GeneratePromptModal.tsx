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
    CircularProgress,
} from '@mui/material';
import { Send } from 'lucide-react'; // icon from lucide-react
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion'; // for animations
import { toast } from 'react-toastify';

import { useCaseData } from '@/helpers/constants';
import { useUpdatePromptMutation } from '@/store/api/aiApis';

interface ModalProps {
    open: boolean;
    isEdit: boolean;
    onClose: () => void;
    selectedUseCase: { businessFunction?: string; useCaseType?: string };
    onSubmit: (finalPrompt: string) => Promise<void>;
    AiAgentName: string;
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

// Typing animation component
const TypingAnimation: React.FC = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <motion.div
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: 0 }}
        >
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'grey.500' }} />
        </motion.div>
        <motion.div
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: 0.2 }}
        >
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'grey.500' }} />
        </motion.div>
        <motion.div
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: 0.4 }}
        >
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'grey.500' }} />
        </motion.div>
    </Box>
);

const GeneratePromptModal: React.FC<ModalProps> = ({
    open,
    onClose,
    selectedUseCase,
    onSubmit,
    AiAgentName
    // isEdit,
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
    const [showTyping, setShowTyping] = useState(false);
    const [hasAgreedToPrompt, setHasAgreedToPrompt] = useState(false);
    const [showInitialMessages, setShowInitialMessages] = useState(false);
    const [showSatisfactionDialog, setShowSatisfactionDialog] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // initialize chat when modal opens or use case changes
    useEffect(() => {
        if (!open) return;

        // Reset all states
        setMessages([]);
        setAskUpdate(true);
        setInputValue('');
        setModifyCount(0);
        setHasAgreedToPrompt(false);
        setShowInitialMessages(true);

        // Clear any existing timeouts
        const timeouts: ReturnType<typeof setTimeout>[] = [];

        // Show first message after delay
        timeouts.push(setTimeout(() => {
            setMessages([{ sender: 'assistant', text: `Hi, I am ${AiAgentName}, your AI assistant!` }]);

            // Show second message after another delay
            timeouts.push(setTimeout(() => {
                setMessages(prev => {
                    // Only add if not already present
                    if (prev.length === 1) {
                        return [...prev, {
                            sender: 'assistant',
                            text: 'Based on your use case, I have prepared these instructions for you:'
                        }];
                    }
                    return prev;
                });

                // Show the actual prompt as third message
                timeouts.push(setTimeout(() => {
                    const initial = selectedType?.prompt ?? '';
                    setMessages(prev => {
                        // Only add if not already present
                        if (prev.length === 2) {
                            return [...prev, {
                                sender: 'assistant',
                                text: initial
                            }];
                        }
                        return prev;
                    });
                    setShowInitialMessages(false);
                }, 1000));
            }, 1500));
        }, 500));

        // Cleanup timeouts on unmount or dependencies change
        return () => {
            timeouts.forEach(timeout => clearTimeout(timeout));
        };
    }, [open, selectedType?.prompt, AiAgentName]); // Only depend on open and the actual prompt value

    // separate effect for form reset
    useEffect(() => {
        if (open && (bfKey || ucKey)) {
            reset({ businessFunction: bfKey, useCaseType: ucKey });
        }
    }, [open, bfKey, ucKey, reset]);

    // user chooses to update
    const handleUpdateYes = () => {
        setAskUpdate(false);
    };

    // user chooses not to update (agrees with current prompt)
    const handleUpdateNo = () => {
        setAskUpdate(false);
        setHasAgreedToPrompt(true);
        setShowSatisfactionDialog(false);
        toast.info('You can submit the prompt now');
    };

    // send instruction and get AI response
    const handleSend = async () => {
        const instruction = inputValue.trim();
        if (!instruction || modifyCount >= 4) return;

        // add user message
        setMessages(msgs => [...msgs, { sender: 'user', text: instruction }]);
        setInputValue('');
        setShowTyping(true);

        // Force scroll after adding user message
        setTimeout(() => {
            if (scrollRef.current) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }
        }, 50);

        try {
            // Get the last assistant message that's not the intro messages
            const assistantMessages = messages.filter(m => m.sender === 'assistant');
            const currentPrompt = assistantMessages[assistantMessages.length - 1]?.text || '';

            const { newPrompt } = await updatePrompt({
                oldPrompt: currentPrompt,
                userInstruction: instruction,
            }).unwrap();

            // simulate typing delay
            setTimeout(() => {
                setShowTyping(false);
                // add assistant response
                setMessages(msgs => [
                    ...msgs,
                    { sender: 'assistant', text: newPrompt },
                ]);
                setModifyCount(c => c + 1);
                toast.success('Prompt updated');

                // Show satisfaction dialog after response
                setShowSatisfactionDialog(true);

                // Force scroll after adding assistant message
                setTimeout(() => {
                    if (scrollRef.current) {
                        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                    }
                }, 50);
            }, 1000);
        } catch (err) {
            console.error(err);
            setShowTyping(false);
            toast.error('Failed to update prompt');
        }
    };
     const [loadingSubmit, setLoadingSubmit] = useState(false);
    // final submit
    // const handleSubmitFinal = useCallback(async () => {
    //     // Get the last assistant message which contains the most recent prompt
    //     const assistantMessages = messages.filter(m => m.sender === 'assistant');
    //     const finalPrompt = assistantMessages[assistantMessages.length - 1]?.text || '';

    //     await onSubmit(finalPrompt);
    // }, [messages, onSubmit]);
    // update handleSubmitFinal to manage loader
        const handleSubmitFinal = useCallback(async () => {
            if (!hasAgreedToPrompt) return;

            setLoadingSubmit(true);
            try {
                // Get the last assistant message which contains the most recent prompt
                const assistantMessages = messages.filter(m => m.sender === 'assistant');
                const finalPrompt = assistantMessages[assistantMessages.length - 1]?.text || '';

                await onSubmit(finalPrompt);
            } finally {
                setLoadingSubmit(false);
            }
        }, [messages, onSubmit, hasAgreedToPrompt]);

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

                    {/* typing animation */}
                    {showTyping && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'flex-start',
                                    mb: 1,
                                }}
                            >
                                <Box
                                    sx={{
                                        p: 1,
                                        borderRadius: 1,
                                        bgcolor: 'grey.200',
                                    }}
                                >
                                    <TypingAnimation />
                                </Box>
                            </Box>
                        </motion.div>
                    )}

                    {/* system question bubble */}
                    {askUpdate && messages.length > 0 && !showInitialMessages && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.2 }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'flex-start',
                                    mb: 1,
                                }}
                            >
                                <Box
                                    sx={{
                                        maxWidth: '75%',
                                        p: 2,
                                        borderRadius: 1,
                                        bgcolor: 'grey.200',
                                    }}
                                >
                                    <Typography variant="body2" sx={{ mb: 1.5 }}>
                                        Do you want to update the prompt?
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            gap: 2,
                                        }}
                                    >
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={handleUpdateYes}
                                            sx={{
                                                minWidth: 80,
                                                textTransform: 'none',
                                                borderColor: 'primary.main',
                                                color: 'primary.main',
                                                '&:hover': {
                                                    borderColor: 'primary.dark',
                                                    bgcolor: 'primary.light',
                                                }
                                            }}
                                        >
                                            YES
                                        </Button>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={handleUpdateNo}
                                            sx={{
                                                minWidth: 80,
                                                textTransform: 'none',
                                                borderColor: 'primary.main',
                                                color: 'primary.main',
                                                '&:hover': {
                                                    borderColor: 'primary.dark',
                                                    bgcolor: 'primary.light',
                                                }
                                            }}
                                        >
                                            NO
                                        </Button>
                                    </Box>
                                </Box>
                            </Box>
                        </motion.div>
                    )}
                </Box>

                {/* input area - hidden when satisfaction dialog is showing */}
                {!askUpdate && !hasAgreedToPrompt && modifyCount < 4 && !showSatisfactionDialog && (
                    <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                        <TextField
                            fullWidth
                            placeholder="Type your instruction…"
                            value={inputValue}
                            onChange={e => setInputValue(e.target.value)}
                            disabled={isUpdating || showTyping}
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
                                !inputValue.trim() || isUpdating || showTyping
                            }
                            sx={{ ml: 1 }}
                        >
                            <Send size={20} />
                        </IconButton>
                    </Box>
                )}

                {/* Satisfaction dialog - shows after response */}
                {showSatisfactionDialog && (
                    <Box
                        sx={{
                            mt: 2,
                            p: 2,
                            bgcolor: 'grey.100',
                            borderRadius: 1,
                            textAlign: 'center'
                        }}
                    >
                        <Typography variant="body2" sx={{ mb: 1.5, color: 'text.primary' }}>
                            Are you satisfied with this prompt?
                        </Typography>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                gap: 2,
                            }}
                        >
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    setHasAgreedToPrompt(true);
                                    setShowSatisfactionDialog(false);
                                }}
                                sx={{
                                    minWidth: 100,
                                    textTransform: 'none',
                                    borderColor: 'primary.main',
                                    color: 'primary.main',
                                    '&:hover': {
                                        borderColor: 'primary.dark',
                                        bgcolor: 'primary.light',
                                    }
                                }}
                            >
                                YES
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    if (modifyCount < 4) {
                                        setShowSatisfactionDialog(false);
                                    } else {
                                        toast.warning('Modification limit reached');
                                    }
                                }}
                                disabled={modifyCount >= 4}
                                sx={{
                                    minWidth: 100,
                                    textTransform: 'none',
                                    borderColor: modifyCount >= 4 ? 'grey.400' : 'primary.main',
                                    color: modifyCount >= 4 ? 'grey.400' : 'primary.main',
                                    '&:hover': {
                                        borderColor: modifyCount >= 4 ? 'grey.400' : 'primary.dark',
                                        bgcolor: modifyCount >= 4 ? 'transparent' : 'primary.light',
                                    },
                                    '&.Mui-disabled': {
                                        borderColor: 'grey.400',
                                        color: 'grey.400',
                                    }
                                }}
                            >
                                NO
                            </Button>
                        </Box>
                    </Box>
                )}

                {/* modification limit notice */}
                {modifyCount >= 4 && !askUpdate && (
                    <Typography color="error" sx={{ mt: 1 }}>
                        {`You've reached the maximum of 4 prompt modifications.`}
                    </Typography>
                )}

                {/* final submit - only enabled when user agrees */}
                <Box sx={{ mt: 3 }}>
                    <Button
                        fullWidth
                        variant="contained"
                        onClick={handleSubmitFinal}
                        disabled={!hasAgreedToPrompt || loadingSubmit}
                        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}
                    >
                        {loadingSubmit && (
                            <CircularProgress size={20} color="inherit" />
                        )}
                        Submit Instruction
                    </Button>
                    {!hasAgreedToPrompt && (
                        <Typography
                            variant="caption"
                            sx={{ display: 'block', textAlign: 'center', mt: 1, color: 'text.secondary' }}
                        >
                            Please confirm you want to use this prompt before submitting
                        </Typography>
                    )}
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default GeneratePromptModal;