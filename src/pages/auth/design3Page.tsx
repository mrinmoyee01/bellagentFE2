import * as React from "react";
import { MenuItem, LinearProgress, Chip, Menu, } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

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

const DesignPage3 = () => {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => setAnchorEl(null);

    return (
        <>
            <div className="flex">

                {/* LEFT PANEL */}
                <div className="flex flex-col left-0 z-50 py-5 px-4 border-r-1 border-r-gray-200 dark:border-r-gray-700 overflow-y-auto overflow-x-hidden top-0 min-h-screen w-85">
                    <div className="block pb-3">
                        <a className="inline-flex items-center space-x-2" href="/">
                            <img src="/images/bellagent-logo.svg" alt="" className="max-w-[140px] block dark:hidden" />
                            <img src="/images/bellagent-white-logo.svg" alt="" className="max-w-[140px] hidden dark:block" />

                        </a>
                        <div className="block w-full relative mt-3">
                            <button className="inline-flex items-center justify-center w-11 h-full absolute top-0 left-0 bg-transparent outline-none">
                                <img src="/images/search-icon-thin.svg" alt="" className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert" />
                            </button>
                            <input type="text" className="w-full h-11 px-4 py-2 pr-10 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pl-11 shadow-xs" placeholder="Search" />
                        </div>
                    </div>

                    {/* MENU */}
                    <div className="block flex-1">
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/dashboard-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Dashboard</span>
                        </a>

                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/ai-agent-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">My AI Agents</span>
                        </a>

                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/template-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Template Management</span>
                        </a>

                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/pie-chart-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Roles</span>
                        </a>

                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/users-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Users</span>
                        </a>
                    </div>

                    <div className="block mt-auto pt-3">
                        <div className="bg-gray-100 dark:bg-[var(--gray-800)] p-4 -mx-4">
                            <span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">Credit Usage</span>
                            <LinearProgress
                                variant="determinate"
                                value={Number(100)}
                                className="
                                    !h-0.75
                                    rounded-full
                                    !bg-gray-300
                                    my-1.25
                                    [&>.MuiLinearProgress-bar]:rounded-full 
                                    [&>.MuiLinearProgress-bar]:!bg-[#5FC859]
                                "
                            />
                            <span className="text-gray-700 dark:text-gray-200 text-md font-semibold px-3">400 / 400</span>
                            <button className="w-full py-2 px-3 mt-4 min-h-11 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 hover:dark:bg-gray-500 text-black dark:text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">Upgrade</button>
                        </div>
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/settings-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Settings</span>
                        </a>
                        <a href=""
                            className="flex items-center p-3 transition-all duration-200 rounded rounded-[6px] text-gray-800 dark:text-white transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-800">
                            <img src="/images/icons/need-help-icon.svg" className="inline-block w-5" />
                            <span className="text-sm font-medium transition-opacity duration-300 pl-2.5">Need Help?</span>
                        </a>



                        <div className="flex items-center border border-gray-200 dark:border-gray-500 rounded rounded-[12px] p-3 mt-4">
                            <div className="d-inline-block relative min-w-10 h-10">
                                <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                                    <img src="/images/dummy/user-1.jpg" alt="" className="w-full h-full object-cover object-top object-center" />
                                </div>
                                <span className="w-3.5 h-3.5 bg-success-500 rounded rounded-full border-2 border-white absolute -bottom-[2px] -right-[2px]"></span>
                            </div>
                            <div className="flex w-full flex-nowrap items-start">
                                <div className="inline-flex flex-col pl-2 pr-2">
                                    <span className="text-gray-900 dark:text-gray-200 text-sm font-semibold">Olivia Rhye</span>
                                    <span className="text-gray-600 dark:text-gray-400 text-sm">olivia@untitledui.com</span>
                                </div>
                                <button className="flex items-center justify-center p-0 w-6 h-6 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100 hover:dark:bg-gray-700">
                                    <img src="/images/icons/up-down-arrow.svg" alt="" className="w-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                </div>

                {/* RIGHT PANEL */}
                <div className="w-full max-h-screen overflow-auto px-8 py-6">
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
                                {rows.map((row, idx) => (
                                    <TableRow key={idx}>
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
                </div>
            </div>

        </>
    );
};

export default DesignPage3;
