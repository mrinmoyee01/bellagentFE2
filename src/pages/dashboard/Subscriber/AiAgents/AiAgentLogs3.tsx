import SectionLazyLoader from '@/components/SectionLazyLoader';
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

const AiAgentLogs3 = () => {
    const { id } = useParams<{ id: string }>();
    const { data: enrichedCompanies, isLoading } = useGetEnrichedCompaniesForAgentQuery(id!);

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);

    if (isLoading)
        return (<div className="min-h-[400px] flex items-center justify-center">
            <SectionLazyLoader />
        </div>)

    return (
        <>
            <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                <h2 className="text-gray-900 text-lg font-semibold pr-4">LinkedIn Lead Researcher</h2>
                <div className="ml-auto inline-flex items-start gap-2">
                    <select className="w-28 h-11 px-2 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Sort By</option>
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
                            {/* <TableCell>Timestamp</TableCell> */}

                            <TableCell>Company</TableCell>
                            <TableCell>Industry</TableCell>
                            <TableCell>Size</TableCell>
                            <TableCell>Funding Insight</TableCell>
                            <TableCell>Synced to CRM</TableCell>
                            <TableCell>Priority Score</TableCell>
                            <TableCell>Enrichment Status</TableCell>
                            <TableCell>Summary</TableCell>
                            <TableCell>Action</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {enrichedCompanies?.map((item, idx) => {

                            const lead = item.lead_data || {};
                            const company = lead.company_data?.company_name || "N/A";
                            const industry = lead.company_data?.industry || "N/A";
                            const size = lead.company_data?.company_size || "N/A";
                            const fundingInsight = lead.company_data?.company_funding || "N/A";
                            const syncedCRM = item.crmSync?.status === "success" ? "Yes" : "No";
                            const priorityScore = lead.priority_score ?? "N/A";
                            const enrichmentStatus = item.processed ? "Complete" : "Pending";
                            const summary = Array.isArray(lead.summary) ? lead.summary.join(' ') : "N/A";

                            return <TableRow key={idx}>
                                {/* <TableCell> {'row.date'} <Chip label={'row.time'} className="mt-1" /> </TableCell> */}

                                <TableCell>{company}</TableCell>
                                <TableCell>{industry}</TableCell>
                                <TableCell>{size}</TableCell>
                                <TableCell>{fundingInsight}</TableCell>

                                <TableCell>
                                    <Chip label={syncedCRM} color={syncedCRM === "Yes" ? "success" : "warning"} />
                                </TableCell>
                                <TableCell>{priorityScore}</TableCell>
                                <TableCell>
                                    <Chip label={enrichmentStatus} color={enrichmentStatus === "Complete" ? "success" : "warning"} />
                                </TableCell>

                                <TableCell className="max-w-[250px] whitespace-pre-wrap">{summary}</TableCell>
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
                                        <MenuItem>Option - 1</MenuItem>
                                        <MenuItem>Option - 2</MenuItem>
                                        <MenuItem>Option - 3</MenuItem>
                                    </Menu>
                                </TableCell>
                            </TableRow>
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </>
    )
}

export default AiAgentLogs3