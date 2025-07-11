import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { Fragment } from 'react/jsx-runtime';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    data: any[]
    selectedFields: Record<string, { enabled: boolean; selected: string[] }>

}

export const EnrichWithLinkedInInsightTableModal: React.FC<ModalProps> = ({ onClose, onSubmit, open, data }) => {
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
                    <TableContainer className="max-h-100">
                        <Table stickyHeader aria-label="sticky table">
                            <TableHead>
                                <TableRow>
                                    <TableCell className='text-nowrap'>Sr No.</TableCell>
                                    <TableCell className='text-nowrap'>Company Name</TableCell>
                                    <TableCell className='text-nowrap'>Company Size</TableCell>
                                    <TableCell className='text-nowrap'>Industry</TableCell>
                                    <TableCell className='text-nowrap'>Funding</TableCell>
                                    <TableCell>LinkedIn Bio of the Company</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {
                                    data?.map((row, idx) => {
                                        const e = row.enrichedData || {};
                                        return (
                                            <TableRow key={idx}>
                                                <TableCell>{idx + 1}</TableCell>
                                                <TableCell>{row.company_name}</TableCell>
                                                <TableCell>
                                                    {e.staff_count ?? 'N/A'}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col min-w-30">
                                                        {(e.industries || []).join(', ')}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col gap-0.5 min-w-45">
                                                        {Number(e?.funding?.last_round?.lead_investors?.length) > 0 ? e?.funding?.last_round?.lead_investors?.map((inv: any, idx: number) => <Fragment key={idx}>
                                                            <span>- {inv?.name?.text}</span>
                                                        </Fragment>) : "N/A"}
                                                        {e?.funding?.last_round?.raised?.amount && <p>Amount : {e?.funding?.last_round?.raised?.amount} {e?.funding?.last_round?.raised?.currency} </p>}
                                                        {/* {Array.isArray(e.executives)
                                                            ? e.executives.map((ex: any) => `${ex.name}, ${ex.title}`).join('; ')
                                                            : 'N/A'} */}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="whitespace-pre-wrap">{e.description}</TableCell>
                                            </TableRow>
                                        )
                                    })
                                }


                            </TableBody>
                        </Table>
                    </TableContainer>
                </div>

                <div className="flex justify-center">

                </div>
            </DialogContent>
            <DialogActions className="!p-4 !pt-3 flex w-full !justify-center">
                <button
                    type="submit"
                    className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                    onClick={onSubmit}
                >Save</button>
            </DialogActions>
        </Dialog>
    )
}