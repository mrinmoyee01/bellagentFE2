import { Dialog, DialogTitle, DialogContent, } from '@mui/material';

interface ModalProps {
    open: boolean;
    onClose: () => void;
}

const UseCaseModal: React.FC<ModalProps> = ({ onClose, open }) => {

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
            <DialogTitle> Use Case </DialogTitle>
            <DialogContent>
                <form noValidate>

                </form>
            </DialogContent>
        </Dialog>
    )
}

export default UseCaseModal