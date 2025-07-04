import { Dialog, DialogTitle, DialogContent, } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
}

function createData(
    srNo: string,
    companyName: string,
) {
    return { srNo, companyName };
}

const rows = [
    createData('01', 'Dummy Company Name 1',),
    createData('02', 'Dummy Company Name 2',),
    createData('03', 'Dummy Company Name 3',),
    createData('04', 'Dummy Company Name 4',),
    createData('05', 'Dummy Company Name 5',),
    createData('06', 'Dummy Company Name 6',),
];


export const LeadPreviewModal: React.FC<ModalProps> = ({ onClose, onSubmit, open }) => {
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
                                    <TableCell>Sr No.</TableCell>
                                    <TableCell>Company Name</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((row) => (
                                    <TableRow
                                        key={row.srNo}
                                    >
                                        <TableCell>
                                            {row.srNo}
                                        </TableCell>
                                        <TableCell>{row.companyName}</TableCell>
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