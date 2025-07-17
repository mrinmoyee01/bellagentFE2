import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import SectionLazyLoader from '@/components/SectionLazyLoader';
import { useGetEnrichedCompaniesForAgentQuery } from '@/store/api/agentNodeApi';
import {
    Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Chip, Menu, MenuItem
} from '@mui/material';

const AiAgentLogsTable3: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { data: enrichedCompanies, isLoading } = useGetEnrichedCompaniesForAgentQuery(id!);

    // build columns only once per change to enrichedCompanies
    const columns = useMemo(() => {
        if (!enrichedCompanies || !enrichedCompanies.length) return [];

        // we want to preserve first-seen order
        const seen = new Set<string>();
        const keyToLabel = new Map<string, string>();
        const order: string[] = [];

        enrichedCompanies.forEach(item => {
            item.lead_data.company_data.forEach(({ key, label }) => {
                if (!seen.has(key)) {
                    seen.add(key);
                    keyToLabel.set(key, label);
                    order.push(key);
                }
            });
        });

        // extra fields
        const extras: Array<[string, string]> = [
            ['priority_score', 'Priority Score'],
            ['confidence_score', 'Confidence Score'],
            ['qualification_status', 'Qualification Status'],
            ['crmSync.status', 'CRM Sync Status'],
            ['processed', 'Processed'],
        ];
        extras.forEach(([key, label]) => {
            if (!seen.has(key)) {
                seen.add(key);
                keyToLabel.set(key, label);
                order.push(key);
            }
        });

        return order.map(key => ({ key, label: keyToLabel.get(key)! }));
    }, [enrichedCompanies]);

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const actionMenuOpen = Boolean(anchorEl);
    const openActionMenu = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
    const closeActionMenu = () => setAnchorEl(null);

    if (isLoading) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                <SectionLazyLoader />
            </div>
        );
    }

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
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            {columns.map(col => (
                                <TableCell key={col.key}>{col.label}</TableCell>
                            ))}
                            <TableCell>Action</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {enrichedCompanies?.map((item, rowIndex) => {
                            const lead = item.lead_data;
                            return (
                                <TableRow key={rowIndex}>
                                    {columns.map(col => {
                                        let raw: any = null;

                                        if (col.key.includes('.')) {
                                            // handle nested crmSync.status
                                            if (col.key === 'crmSync.status') {
                                                raw = item.crmSync?.status;
                                            }
                                        } else if (
                                            ['priority_score', 'confidence_score', 'qualification_status'].includes(col.key)
                                        ) {
                                            raw = (lead as any)[col.key];
                                        } else if (col.key === 'processed') {
                                            raw = item.processed;
                                        } else {
                                            // everything else comes from company_data array
                                            const entry = lead.company_data?.find((e: any) => e.key === col.key);
                                            raw = entry?.value;
                                        }

                                        let display: React.ReactNode = '–';
                                        if (Array.isArray(raw)) {
                                            if (raw.every(item => typeof item !== 'object')) {
                                                display = (raw as any[]).join(', ');
                                            } else {
                                                // array of objects – stringify each or pick a field
                                                display = (raw as object[])
                                                    .map(obj => JSON.stringify(obj))
                                                    .join('; ');
                                            }
                                            // display = raw.join(', ');
                                        } else if (raw !== null && raw !== undefined) {
                                            display = String(raw);
                                        }

                                        // for CRM Sync and Processed, use a Chip
                                        if (col.key === 'crmSync.status') {
                                            const success = raw === 'success';
                                            display = <Chip label={success ? 'Success' : 'Failed'} color={success ? 'success' : 'error'} />;
                                        } else if (col.key === 'processed') {
                                            const done = Boolean(raw);
                                            display = <Chip label={done ? 'Yes' : 'No'} color={done ? 'success' : 'warning'} />;
                                        }

                                        return <TableCell key={col.key} className="whitespace-pre-wrap">{display}</TableCell>;
                                    })}

                                    <TableCell>
                                        <button
                                            onClick={openActionMenu}
                                            className="p-1 rounded hover:bg-gray-100"
                                        >
                                            ⋮
                                        </button>
                                        <Menu
                                            anchorEl={anchorEl}
                                            open={actionMenuOpen}
                                            onClose={closeActionMenu}
                                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                                        >
                                            <MenuItem onClick={closeActionMenu}>Resync</MenuItem>
                                            <MenuItem onClick={closeActionMenu}>View Details</MenuItem>
                                        </Menu>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </>
    );
};

export default AiAgentLogsTable3;
