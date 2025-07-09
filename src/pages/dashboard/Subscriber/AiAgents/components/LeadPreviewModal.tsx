import { Dialog, DialogTitle, DialogContent, } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

interface Lead {
    company_name: string;
    link: string;
}

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    data: Lead[];
}


export const LeadPreviewModal: React.FC<ModalProps> = ({ onClose, onSubmit, open, data }) => {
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
            <DialogTitle>
                <div className="flex justify-center relative px-12">
                    Preview Leads
                    <button type="button"
                        className="w-auto py-2 px-2 min-h-9.5 min-w-9.5 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none inline-flex justify-center items-center absolute top-0; right-0">
                        <img src="/images/icons/link-icon.svg" alt="" className="w-5.5 h-auto" />
                    </button>
                </div>
            </DialogTitle>
            <DialogContent>
                <div className="mb-4">
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell className='text-nowrap'>Sr No.</TableCell>
                                    <TableCell className='text-nowrap'>Company Name</TableCell>
                                    <TableCell className='text-nowrap'>Link</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.map((row, idx) => (
                                    <TableRow
                                        key={idx}
                                    >
                                        <TableCell>{idx + 1}</TableCell>
                                        <TableCell>{row.company_name}</TableCell>
                                        <TableCell>
                                            <span className="block text-brand-600 w-auto max-w-40 overflow-hidden whitespace-nowrap text-ellipsis">{row.link}</span>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </div>

                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={() => {
                            // linkedinDialogOpen(true);
                            // previewLeadsDialogClose();
                            onSubmit()
                        }}
                    >Save</button>
                </div>
            </DialogContent>
        </Dialog>
    )
}