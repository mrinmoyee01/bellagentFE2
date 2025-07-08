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
    data: any[]
}

export const EnrichWithLinkedInInsightTableModal: React.FC<ModalProps> = ({ onClose, onSubmit, open }) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: '100%',
                    maxWidth: '1208px',
                    borderRadius: '10px',
                },
            }}
        >
            <DialogTitle>
                <div className="flex justify-center relative px-12">
                    Enrich With LinkedIn Insights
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
                                    <TableCell>Company Size</TableCell>
                                    <TableCell>Industry</TableCell>
                                    <TableCell>Executive Team Member Names &amp; Titles</TableCell>
                                    <TableCell>LinkedIn Bio of the Company</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                <TableRow>
                                    <TableCell>01</TableCell>
                                    <TableCell>Company Name 1</TableCell>
                                    <TableCell>500+</TableCell>
                                    <TableCell>SaaS / Technology</TableCell>
                                    <TableCell>
                                        - John Doe, CEO<br />
                                        - Jane Smith, CTO<br />
                                        - Adam Clark, CFO
                                    </TableCell>
                                    <TableCell>CloudNova builds scalable SaaS tools for modern enterprises, focused on automation, productivity, and collaboration.</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell>02</TableCell>
                                    <TableCell>Company Name 1</TableCell>
                                    <TableCell>500+</TableCell>
                                    <TableCell>SaaS / Technology</TableCell>
                                    <TableCell>
                                        - John Doe, CEO<br />
                                        - Jane Smith, CTO<br />
                                        - Adam Clark, CFO
                                    </TableCell>
                                    <TableCell>CloudNova builds scalable SaaS tools for modern enterprises, focused on automation, productivity, and collaboration.</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell>03</TableCell>
                                    <TableCell>Company Name 1</TableCell>
                                    <TableCell>500+</TableCell>
                                    <TableCell>SaaS / Technology</TableCell>
                                    <TableCell>
                                        - John Doe, CEO<br />
                                        - Jane Smith, CTO<br />
                                        - Adam Clark, CFO
                                    </TableCell>
                                    <TableCell>CloudNova builds scalable SaaS tools for modern enterprises, focused on automation, productivity, and collaboration.</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell>04</TableCell>
                                    <TableCell>Company Name 1</TableCell>
                                    <TableCell>500+</TableCell>
                                    <TableCell>SaaS / Technology</TableCell>
                                    <TableCell>
                                        - John Doe, CEO<br />
                                        - Jane Smith, CTO<br />
                                        - Adam Clark, CFO
                                    </TableCell>
                                    <TableCell>CloudNova builds scalable SaaS tools for modern enterprises, focused on automation, productivity, and collaboration.</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </div>

                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={() => {
                            onSubmit()
                        }}
                    >Save</button>
                </div>
            </DialogContent>
        </Dialog>
    )
}