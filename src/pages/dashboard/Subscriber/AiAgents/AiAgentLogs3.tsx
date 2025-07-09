import { useGetEnrichedCompaniesForAgentQuery } from '@/store/api/agentNodeApi';
import { MenuItem, Chip, Menu, } from '@mui/material';

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

function createData(
    date: string,
    time: string,
    company: string,
    industry: string,
    size: string,
    executivesFound: string,
    syncedCRM: string,
    priorityScore: string,
    enrichmentStatus: string,
    summary: string,
) {
    return { date, time, company, industry, size, executivesFound, syncedCRM, priorityScore, enrichmentStatus, summary };
}

const rows = [
    createData('2025 Jun 09', '10:10', 'CloudPulse', 'SaaS', '120', 'CTO, CEO', 'Yes', '89', 'Complete', 'B2B SaaS with AI focus, growing rapidly'),
    createData('2025 Jun 09', '10:10', 'CloudPulse', 'SaaS', '120', 'CTO, CEO', 'Yes', '89', 'Complete', 'B2B SaaS with AI focus, growing rapidly'),
    createData('2025 Jun 09', '10:10', 'CloudPulse', 'SaaS', '120', 'CTO, CEO', 'Yes', '89', 'Complete', 'B2B SaaS with AI focus, growing rapidly'),
    createData('2025 Jun 09', '10:10', 'CloudPulse', 'SaaS', '120', 'CTO, CEO', 'Yes', '89', 'Complete', 'B2B SaaS with AI focus, growing rapidly'),
    createData('2025 Jun 09', '10:10', 'CloudPulse', 'SaaS', '120', 'CTO, CEO', 'Yes', '89', 'Complete', 'B2B SaaS with AI focus, growing rapidly'),
    createData('2025 Jun 09', '10:10', 'CloudPulse', 'SaaS', '120', 'CTO, CEO', 'Yes', '89', 'Complete', 'B2B SaaS with AI focus, growing rapidly'),
];


const AiAgentLogs3 = () => {
    const { id } = useParams<{ id: string }>();
    const { data: enrichedCompanies, isLoading, error } = useGetEnrichedCompaniesForAgentQuery(id!);
    console.log({ enrichedCompanies, isLoading, error })

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);

    return (
        <>
            <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                <h2 className="text-gray-900 text-lg font-semibold pr-4">LinkedIn Lead Researcher</h2>
                <div className="ml-auto inline-flex items-start gap-2">
                    <select className="w-28 h-11 px-2 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Short By</option>
                        <option value="">Ascending</option>
                        <option value="">Descending</option>
                    </select>
                    <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none inline-flex gap-1"><img src="/images/icons/filter-icon.svg" alt="" className="w-5 h-auto" /> Filter</button>
                    <button type="button" className="w-auto py-2 px-2 min-h-11 min-w-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none inline-flex justify-center items-center"><img className="w-5.5 h-auto" src="/images/icons/link-icon.svg" alt="" /></button>
                </div>
            </div>
            <TableContainer>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Timestamp</TableCell>
                            <TableCell>Company</TableCell>
                            <TableCell>Industry</TableCell>
                            <TableCell>Size</TableCell>
                            <TableCell>Executives Found</TableCell>
                            <TableCell>Synced to CRM</TableCell>
                            <TableCell>Priority Score</TableCell>
                            <TableCell>Enrichment Status</TableCell>
                            <TableCell>Summary</TableCell>
                            <TableCell>Action</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow>
                                <TableCell>
                                    {row.date}
                                    <Chip label={row.time} className="mt-1" />
                                </TableCell>
                                <TableCell>
                                    {row.company}
                                </TableCell>
                                <TableCell>
                                    {row.industry}
                                </TableCell>
                                <TableCell>
                                    {row.size}
                                </TableCell>
                                <TableCell>
                                    {row.executivesFound}
                                </TableCell>
                                <TableCell>
                                    <Chip label={row.syncedCRM} color="success" />
                                </TableCell>
                                <TableCell>
                                    {row.priorityScore}
                                </TableCell>
                                <TableCell>
                                    <Chip label={row.enrichmentStatus} color="success" />
                                </TableCell>
                                <TableCell>
                                    {row.summary}
                                </TableCell>
                                <TableCell>
                                    <button
                                        className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
                                        onClick={userDropdownClick}
                                        aria-controls={open ? "basic-menu" : undefined}
                                        aria-haspopup="true"
                                        aria-expanded={open ? "true" : undefined}
                                    >
                                        <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-5 dark:brightness-1 dark:invert" />
                                    </button>
                                    <Menu
                                        anchorEl={anchorEl}
                                        open={open}
                                        onClose={handleClose}
                                        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
                                    >
                                        <MenuItem>Menu - 1</MenuItem>
                                        <MenuItem>Menu - 2</MenuItem>
                                        <MenuItem>Menu - 3</MenuItem>
                                        <MenuItem>Menu - 4</MenuItem>
                                    </Menu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </>
    )
}

export default AiAgentLogs3