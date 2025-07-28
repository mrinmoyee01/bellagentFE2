import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import SectionLazyLoader from '@/components/SectionLazyLoader';
import { useGetEnrichedCompaniesForAgentQuery } from '@/store/api/agentNodeApi';
import {
    Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Chip, Menu, MenuItem, Radio, RadioGroup, FormControlLabel, Box,
    Dialog, DialogTitle, DialogContent, DialogActions, Button, Select, FormControl, InputLabel
} from '@mui/material';

const THRESHOLD = 40;

const AiAgentLogsTable3: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    // const { data: enrichedCompanies, isLoading } = useGetEnrichedCompaniesForAgentQuery(id!);

    const enrichedCompanies = [
        {
            "id": "4faa4050-35cb-4e6e-88e8-f043e2a7f803",
            "nodeKey": "template_3_sync_to_crm",
            "status": "success",
            "inputData": [
                {
                    "status": "success",
                    "lead_data": {
                        "company_data": [
                            {
                                "key": "Company Name",
                                "label": "Company Name",
                                "value": "Microsoft",
                                "ansType": "string"
                            },
                            {
                                "key": "LinkedIn URL",
                                "label": "Linkedin Url",
                                "value": "https://www.linkedin.com/company/microsoft",
                                "ansType": "string"
                            },
                            {
                                "key": "Company Size",
                                "label": "Company Size",
                                "value": "233992",
                                "ansType": "integer"
                            },
                            {
                                "key": "Industries",
                                "label": "Industries",
                                "value": "Software Development",
                                "ansType": "string"
                            },
                            {
                                "key": "Specialties",
                                "label": "Specialties",
                                "value": [
                                    "Business Software",
                                    "Developer Tools",
                                    "Home & Educational Software",
                                    "Tablets",
                                    "Search",
                                    "Advertising",
                                    "Servers",
                                    "Windows Operating System",
                                    "Windows Applications & Platforms",
                                    "Smartphones",
                                    "Cloud Computing",
                                    "Quantum Computing",
                                    "Future of Work",
                                    "Productivity",
                                    "AI",
                                    "Artificial Intelligence",
                                    "Machine Learning",
                                    "Laptops",
                                    "Mixed Reality",
                                    "Virtual Reality",
                                    "Gaming",
                                    "Developers",
                                    "IT Professional"
                                ],
                                "ansType": "string"
                            },
                            {
                                "key": "Headquarter Location",
                                "label": "Headquarter Location",
                                "value": "Redmond, US",
                                "ansType": "string"
                            }
                        ],
                        "qualification_status": true
                    }
                },
                {
                    "status": "success",
                    "lead_data": {
                        "company_data": [
                            {
                                "key": "LinkedIn URL",
                                "label": "Linkedin Url",
                                "value": "https://www.linkedin.com/company/google",
                                "ansType": "string"
                            },
                            {
                                "key": "Full Name",
                                "label": "Full Name",
                                "value": "Google",
                                "ansType": "string"
                            },
                            {
                                "key": "Company Size",
                                "label": "Company Size",
                                "value": "312993",
                                "ansType": "integer"
                            }
                        ],
                        "qualification_status": true
                    }
                },
                {
                    "status": "success",
                    "lead_data": {
                        "company_data": [
                            {
                                "key": "Specialties",
                                "label": "Specialties",
                                "value": [
                                    "e-Commerce",
                                    "Retail",
                                    "Operations",
                                    "Internet"
                                ],
                                "ansType": "string"
                            }
                        ],
                        "qualification_status": true
                    }
                },
                {
                    "status": "success",
                    "lead_data": {
                        "company_data": [
                            {
                                "key": "Company Name",
                                "label": "Company Name",
                                "value": "Meta",
                                "ansType": "string"
                            },
                            {
                                "key": "LinkedIn URL",
                                "label": "Linkedin Url",
                                "value": "https://www.linkedin.com/company/meta",
                                "ansType": "string"
                            },
                            {
                                "key": "Specialties",
                                "label": "Specialties",
                                "value": [
                                    "Connectivity",
                                    "Artificial Intelligence",
                                    "Virtual Reality",
                                    "Machine Learning",
                                    "Social Media",
                                    "Augmented Reality",
                                    "Marketing Science",
                                    "Mobile Connectivity",
                                    "Open Compute",
                                    "Metaverse"
                                ],
                                "ansType": "string"
                            }
                        ],
                        "qualification_status": false
                    }
                },
                {
                    "status": "success",
                    "lead_data": {
                        "company_data": [
                            {
                                "key": "Integration Opportunities",
                                "label": "Integration Opportunities",
                                "value": "Yes",
                                "ansType": "string"
                            },
                            {
                                "key": "Reasoning",
                                "label": "Reasoning",
                                "value": "The company is a strategy partner and official authorized solution developer for Amazon Alexa connection kit, which indicates potential for integration with any smart home or IoT products within our suite.",
                                "ansType": "string"
                            }
                        ],
                        "qualification_status": false
                    }
                },
                {
                    "status": "success",
                    "lead_data": {
                        "company_data": [
                            {
                                "key": "Qualification Opportunity",
                                "label": "Qualification Opportunity",
                                "value": "No",
                                "ansType": "string"
                            },
                            {
                                "key": "Reasoning",
                                "label": "Reasoning",
                                "value": "No specialties mentioned; however, they focus on cybersecurity services like Security Awareness Training and Breach Monitoring, which have potential integration opportunities, but further alignment with [insert product context] is needed.",
                                "ansType": "string"
                            }
                        ],
                        "qualification_status": false
                    }
                },
                {
                    "status": "success",
                    "lead_data": {
                        "company_data": [
                            {
                                "key": "Potential Integration Opportunity",
                                "label": "Potential Integration Opportunity",
                                "value": "No",
                                "ansType": "string"
                            },
                            {
                                "key": "Reasoning",
                                "label": "Reasoning",
                                "value": "The description lacks specific specialties related to integration with our product suite.",
                                "ansType": "string"
                            }
                        ],
                        "qualification_status": false
                    }
                },
                {
                    "status": "success",
                    "lead_data": {
                        "company_data": [
                            {
                                "key": "Partnership Opportunity",
                                "label": "Partnership Opportunity",
                                "value": "No",
                                "ansType": "string"
                            },
                            {
                                "key": "Reasoning",
                                "label": "Reasoning",
                                "value": "Nexgen Systems' specialties do not explicitly indicate a focus on integrations with external product suites despite their software development capabilities.",
                                "ansType": "string"
                            }
                        ],
                        "qualification_status": true
                    }
                }
            ],
            "outputData": {
                "enrichedCompanies": [
                    {
                        "status": "success",
                        "crmSync": {
                            "status": "success",
                            "response": {
                                "output": {
                                    "id": "127887151839"
                                }
                            }
                        },
                        "lead_data": {
                            "company_data": [
                                {
                                    "key": "Company Name",
                                    "label": "Company Name",
                                    "value": "Microsoft",
                                    "ansType": "string"
                                },
                                {
                                    "key": "LinkedIn URL",
                                    "label": "Linkedin Url",
                                    "value": "https://www.linkedin.com/company/microsoft",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Company Size",
                                    "label": "Company Size",
                                    "value": "233992",
                                    "ansType": "integer"
                                },
                                {
                                    "key": "Industries",
                                    "label": "Industries",
                                    "value": "Software Development",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Specialties",
                                    "label": "Specialties",
                                    "value": [
                                        "Business Software",
                                        "Developer Tools",
                                        "Home & Educational Software",
                                        "Tablets",
                                        "Search",
                                        "Advertising",
                                        "Servers",
                                        "Windows Operating System",
                                        "Windows Applications & Platforms",
                                        "Smartphones",
                                        "Cloud Computing",
                                        "Quantum Computing",
                                        "Future of Work",
                                        "Productivity",
                                        "AI",
                                        "Artificial Intelligence",
                                        "Machine Learning",
                                        "Laptops",
                                        "Mixed Reality",
                                        "Virtual Reality",
                                        "Gaming",
                                        "Developers",
                                        "IT Professional"
                                    ],
                                    "ansType": "string"
                                },
                                {
                                    "key": "Headquarter Location",
                                    "label": "Headquarter Location",
                                    "value": "Redmond, US",
                                    "ansType": "string"
                                }
                            ],
                            "qualification_status": true
                        },
                        "processed": true
                    },
                    {
                        "status": "success",
                        "crmSync": {
                            "status": "success",
                            "response": {
                                "output": {
                                    "id": "128069336792"
                                }
                            }
                        },
                        "lead_data": {
                            "company_data": [
                                {
                                    "key": "LinkedIn URL",
                                    "label": "Linkedin Url",
                                    "value": "https://www.linkedin.com/company/google",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Full Name",
                                    "label": "Full Name",
                                    "value": "Google",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Company Size",
                                    "label": "Company Size",
                                    "value": "312993",
                                    "ansType": "integer"
                                }
                            ],
                            "qualification_status": true
                        },
                        "processed": true
                    },
                    {
                        "status": "success",
                        "crmSync": {
                            "status": "success",
                            "response": {
                                "output": {
                                    "id": "127995410111"
                                }
                            }
                        },
                        "lead_data": {
                            "company_data": [
                                {
                                    "key": "Specialties",
                                    "label": "Specialties",
                                    "value": [
                                        "e-Commerce",
                                        "Retail",
                                        "Operations",
                                        "Internet"
                                    ],
                                    "ansType": "string"
                                }
                            ],
                            "qualification_status": true
                        },
                        "processed": true
                    },
                    {
                        "status": "success",
                        "crmSync": {
                            "status": "success",
                            "response": {
                                "output": {
                                    "id": "127997208311"
                                }
                            }
                        },
                        "lead_data": {
                            "company_data": [
                                {
                                    "key": "Company Name",
                                    "label": "Company Name",
                                    "value": "Meta",
                                    "ansType": "string"
                                },
                                {
                                    "key": "LinkedIn URL",
                                    "label": "Linkedin Url",
                                    "value": "https://www.linkedin.com/company/meta",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Specialties",
                                    "label": "Specialties",
                                    "value": [
                                        "Connectivity",
                                        "Artificial Intelligence",
                                        "Virtual Reality",
                                        "Machine Learning",
                                        "Social Media",
                                        "Augmented Reality",
                                        "Marketing Science",
                                        "Mobile Connectivity",
                                        "Open Compute",
                                        "Metaverse"
                                    ],
                                    "ansType": "string"
                                }
                            ],
                            "qualification_status": false
                        },
                        "processed": true
                    },
                    {
                        "status": "success",
                        "crmSync": {
                            "status": "success",
                            "response": {
                                "output": {
                                    "id": "127995410112"
                                }
                            }
                        },
                        "lead_data": {
                            "company_data": [
                                {
                                    "key": "Integration Opportunities",
                                    "label": "Integration Opportunities",
                                    "value": "Yes",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Reasoning",
                                    "label": "Reasoning",
                                    "value": "The company is a strategy partner and official authorized solution developer for Amazon Alexa connection kit, which indicates potential for integration with any smart home or IoT products within our suite.",
                                    "ansType": "string"
                                }
                            ],
                            "qualification_status": false
                        },
                        "processed": true
                    },
                    {
                        "status": "success",
                        "crmSync": {
                            "status": "success",
                            "response": {
                                "output": {
                                    "id": "128069336793"
                                }
                            }
                        },
                        "lead_data": {
                            "company_data": [
                                {
                                    "key": "Qualification Opportunity",
                                    "label": "Qualification Opportunity",
                                    "value": "No",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Reasoning",
                                    "label": "Reasoning",
                                    "value": "No specialties mentioned; however, they focus on cybersecurity services like Security Awareness Training and Breach Monitoring, which have potential integration opportunities, but further alignment with [insert product context] is needed.",
                                    "ansType": "string"
                                }
                            ],
                            "qualification_status": false
                        },
                        "processed": true
                    },
                    {
                        "status": "success",
                        "crmSync": {
                            "status": "success",
                            "response": {
                                "output": {
                                    "id": "128074735352"
                                }
                            }
                        },
                        "lead_data": {
                            "company_data": [
                                {
                                    "key": "Potential Integration Opportunity",
                                    "label": "Potential Integration Opportunity",
                                    "value": "No",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Reasoning",
                                    "label": "Reasoning",
                                    "value": "The description lacks specific specialties related to integration with our product suite.",
                                    "ansType": "string"
                                }
                            ],
                            "qualification_status": false
                        },
                        "processed": true
                    },
                    {
                        "status": "success",
                        "crmSync": {
                            "status": "success",
                            "response": {
                                "output": {
                                    "id": "128002607833"
                                }
                            }
                        },
                        "lead_data": {
                            "company_data": [
                                {
                                    "key": "Partnership Opportunity",
                                    "label": "Partnership Opportunity",
                                    "value": "No",
                                    "ansType": "string"
                                },
                                {
                                    "key": "Reasoning",
                                    "label": "Reasoning",
                                    "value": "Nexgen Systems' specialties do not explicitly indicate a focus on integrations with external product suites despite their software development capabilities.",
                                    "ansType": "string"
                                }
                            ],
                            "qualification_status": true
                        },
                        "processed": true
                    }
                ]
            },
            "errorMessage": null,
            "startedAt": "2025-07-27T11:23:43.222Z",
            "finishedAt": "2025-07-27T11:23:52.847Z",
            "percentage": 100,
            "createdAt": "2025-07-27T11:23:43.223Z",
            "updatedAt": "2025-07-27T11:23:52.849Z"
        }
    ]

    const [expandedCells, setExpandedCells] = useState<{ [key: string]: boolean }>({});
    const [dataSource, setDataSource] = useState<'input' | 'output'>('output'); // Default to Output Data
    const [actionOpenModal, setActionModal] = useState<boolean>(false);

    // Modal states
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [statusModalOpen, setStatusModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [selectedRowIndex, setSelectedRowIndex] = useState<number>(0);
    const [newStatus, setNewStatus] = useState('');

    const toggleCell = (cellId: string) => {
        setExpandedCells(prev => ({ ...prev, [cellId]: !prev[cellId] }));
    };

    const currentData = useMemo(() => {
        if (!enrichedCompanies || !enrichedCompanies.length) return [];

        const firstItem = enrichedCompanies[0];
        if (dataSource === 'input') {
            return firstItem.inputData || [];
        } else {
            return firstItem.outputData?.enrichedCompanies || [];
        }
    }, [enrichedCompanies, dataSource]);

    const columns = useMemo(() => {
        if (!currentData || !currentData.length) return [];

        const seen = new Set<string>();
        const keyToLabel = new Map<string, string>();
        const order: string[] = [];

        currentData.forEach(item => {
            item.lead_data?.company_data?.forEach(({ key, label }: any) => {
                if (!seen.has(key)) {
                    seen.add(key);
                    keyToLabel.set(key, label);
                    order.push(key);
                }
            });
        });

        if (dataSource === 'output') {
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
        } else {
            const inputExtras: Array<[string, string]> = [
                ['qualification_status', 'Qualification Status'],
            ];
            inputExtras.forEach(([key, label]) => {
                if (!seen.has(key)) {
                    seen.add(key);
                    keyToLabel.set(key, label);
                    order.push(key);
                }
            });
        }

        return order.map(key => ({ key, label: keyToLabel.get(key)! }));
    }, [currentData, dataSource]);

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const actionMenuOpen = Boolean(anchorEl);
    const openActionMenu = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
    const closeActionMenu = () => setAnchorEl(null);

    // Modal handlers
    const handleViewClick = (item: any, rowIndex: number) => {
        setSelectedItem(item);
        setSelectedRowIndex(rowIndex);
        setViewModalOpen(true);
        closeActionMenu();
    };

    const handleStatusClick = (item: any, rowIndex: number) => {
        setSelectedItem(item);
        setSelectedRowIndex(rowIndex);
        setNewStatus(item.lead_data?.qualification_status ? 'qualified' : 'unqualified');
        setStatusModalOpen(true);
        closeActionMenu();
    };

    const handleDeleteClick = (item: any, rowIndex: number) => {
        setSelectedItem(item);
        setSelectedRowIndex(rowIndex);
        setDeleteModalOpen(true);
        closeActionMenu();
    };

    const handleStatusChange = () => {
        // Handle status change logic here
        console.log('Status changed to:', newStatus, 'for item:', selectedItem);
        setStatusModalOpen(false);
    };

    const handleDeleteConfirm = () => {
        // Handle delete logic here
        console.log('Deleted item:', selectedItem);
        setDeleteModalOpen(false);
    };

    // if (isLoading) {
    //     return (
    //         <div className="min-h-[400px] flex items-center justify-center">
    //             <SectionLazyLoader />
    //         </div>
    //     );
    // }

    const downloadCSV = () => {
        if (!currentData || currentData.length === 0) return;

        const headers = columns.map(col => `"${col.label}"`).join(',');
        const rows = currentData.map((item) => {
            const lead = item.lead_data as any;
            return columns.map(col => {
                let value: any = '';

                if (col.key.includes('.')) {
                    if (col.key === 'crmSync.status' && dataSource === 'output') {
                        value = (item as any).crmSync?.status ?? '';
                    }
                } else if (['priority_score', 'confidence_score', 'qualification_status'].includes(col.key)) {
                    value = lead[col.key] ?? '';
                } else if (col.key === 'processed' && dataSource === 'output') {
                    value = (item as any).processed ?? '';
                } else {
                    const entry = lead.company_data?.find((e: any) => e.key === col.key);
                    value = entry?.value ?? '';
                }

                return `"${String(value).replace(/"/g, '""')}"`;
            }).join(',');
        });

        const csvContent = [headers, ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${dataSource}_data_companies.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <>
            <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                <h2 className="text-gray-900 text-lg font-semibold pr-4">LinkedIn Lead Researcher</h2>

                <Box className="mr-auto">
                    <RadioGroup
                        row
                        value={dataSource}
                        onChange={(e) => setDataSource(e.target.value as 'input' | 'output')}
                        className="ml-4"
                    >
                        <FormControlLabel
                            value="input"
                            control={<Radio size="small" />}
                            label="Input Data"
                            className="text-gray-700"
                        />
                        <FormControlLabel
                            value="output"
                            control={<Radio size="small" />}
                            label="Output Data"
                            className="text-gray-700"
                        />
                    </RadioGroup>
                </Box>

                <div className="ml-auto inline-flex items-start gap-2">
                    <select className="w-28 h-11 px-2 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Sort By</option>
                        <option value="">Ascending</option>
                        <option value="">Descending</option>
                    </select>
                    <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none inline-flex gap-1"><img src="/images/icons/filter-icon.svg" alt="" className="w-5 h-auto" /> Filter</button>
                    <button type="button" className="w-auto py-2 px-2 min-h-11 min-w-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none inline-flex justify-center items-center"><img className="w-5.5 h-auto" src="/images/icons/link-icon.svg" alt="" onClick={downloadCSV} /></button>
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
                        {currentData?.map((item, rowIndex) => {
                            const lead = item.lead_data as any;
                            return (
                                <TableRow key={rowIndex}>
                                    {columns.map(col => {
                                        const cellId = `${rowIndex}-${col.key}`;
                                        let raw: any = null;

                                        if (col.key.includes('.')) {
                                            if (col.key === 'crmSync.status' && dataSource === 'output') {
                                                raw = (item as any).crmSync?.status;
                                            }
                                        } else if (
                                            ['priority_score', 'confidence_score', 'qualification_status'].includes(col.key)
                                        ) {
                                            raw = lead[col.key];
                                        } else if (col.key === 'processed' && dataSource === 'output') {
                                            raw = (item as any).processed;
                                        } else {
                                            const entry = lead.company_data?.find((e: any) => e.key === col.key);
                                            raw = entry?.value;
                                        }

                                        // const text = raw !== null && raw !== undefined ? String(raw) : '';
                                        let text: string;
                                        if (raw === null || raw === undefined) {
                                            text = '';
                                        } else if (Array.isArray(raw)) {
                                            text = raw
                                                .map(item =>
                                                    typeof item === 'object'
                                                        ? JSON.stringify(item)
                                                        : String(item)
                                                )
                                                .join(', ');
                                        } else if (typeof raw === 'object') {
                                            text = JSON.stringify(raw);
                                        } else {
                                            text = String(raw);
                                        }
                                        const isUrl = typeof text === 'string' && text.startsWith('http');
                                        const isLong = text.length > THRESHOLD;
                                        const isExpanded = !!expandedCells[cellId];
                                        const displayText = isLong && !isExpanded ? text.slice(0, THRESHOLD) + '…' : text;

                                        let display: React.ReactNode = '–';

                                        if (col.key === 'crmSync.status' && dataSource === 'output') {
                                            const success = raw === 'success';
                                            display = <Chip label={success ? 'Success' : raw || 'Pending'} color={success ? 'success' : 'warning'} />;
                                        } else if (col.key === 'processed' && dataSource === 'output') {
                                            const done = Boolean(raw);
                                            display = <Chip label={done ? 'Yes' : 'No'} color={done ? 'success' : 'warning'} />;
                                        } else if (isUrl) {
                                            display = (
                                                <button
                                                    className="text-brand-600 font-semibold underline text-sm cursor-pointer"
                                                    onClick={() => window.open(text, '_blank')}
                                                >
                                                    Preview
                                                </button>
                                            );
                                        } else if (isLong) {
                                            display = (
                                                <div className="min-w-60 max-w-80 break-words">
                                                    {displayText}
                                                    &nbsp;
                                                    <button
                                                        onClick={() => toggleCell(cellId)}
                                                        className="text-[12px] text-blue-600 font-semibold"
                                                    >
                                                        {isExpanded ? 'Less' : 'More'}
                                                    </button>
                                                </div>
                                            );
                                        } else {
                                            display = text || '–';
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
                                            <MenuItem onClick={() => handleViewClick(item, rowIndex)}>View</MenuItem>
                                            <MenuItem onClick={() => handleStatusClick(item, rowIndex)}>Change Status</MenuItem>
                                            <MenuItem onClick={() => handleDeleteClick(item, rowIndex)}>Delete</MenuItem>
                                        </Menu>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* View Modal */}
            <Dialog open={viewModalOpen} onClose={() => setViewModalOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>View Details - Row {selectedRowIndex + 1}</DialogTitle>
                <DialogContent>
                    {selectedItem && (
                        <div className="space-y-4">
                            {selectedItem.lead_data?.company_data?.map((data: any, index: number) => (
                                <div key={index} className="border-b pb-2">
                                    <strong>{data.label}:</strong>
                                    <div className="mt-1">
                                        {Array.isArray(data.value) 
                                            ? data.value.join(', ')
                                            : String(data.value || '–')
                                        }
                                    </div>
                                </div>
                            ))}
                            <div className="border-b pb-2">
                                <strong>Qualification Status:</strong>
                                <div className="mt-1">
                                    {selectedItem.lead_data?.qualification_status ? 'Qualified' : 'Not Qualified'}
                                </div>
                            </div>
                            {dataSource === 'output' && (
                                <>
                                    <div className="border-b pb-2">
                                        <strong>CRM Sync Status:</strong>
                                        <div className="mt-1">{selectedItem.crmSync?.status || 'Pending'}</div>
                                    </div>
                                    <div className="border-b pb-2">
                                        <strong>Processed:</strong>
                                        <div className="mt-1">{selectedItem.processed ? 'Yes' : 'No'}</div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewModalOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Change Status Modal */}
            <Dialog open={statusModalOpen} onClose={() => setStatusModalOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Change Status - Row {selectedRowIndex + 1}</DialogTitle>
                <DialogContent>
                    <div className="mt-4">
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={newStatus}
                                label="Status"
                                onChange={(e) => setNewStatus(e.target.value)}
                            >
                                <MenuItem value="qualified">Qualified</MenuItem>
                                <MenuItem value="unqualified">Not Qualified</MenuItem>
                                <MenuItem value="pending">Pending Review</MenuItem>
                            </Select>
                        </FormControl>
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setStatusModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleStatusChange} variant="contained">Update Status</Button>
                </DialogActions>
            </Dialog>

            {/* Delete Modal */}
            <Dialog open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Confirm Delete - Row {selectedRowIndex + 1}</DialogTitle>
                <DialogContent>
                    <div className="mt-4">
                        <p>Are you sure you want to delete this item? This action cannot be undone.</p>
                        {selectedItem?.lead_data?.company_data?.find((d: any) => d.key === 'Company Name')?.value && (
                            <p className="mt-2 font-semibold">
                                Company: {selectedItem.lead_data.company_data.find((d: any) => d.key === 'Company Name')?.value}
                            </p>
                        )}
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleDeleteConfirm} variant="contained" color="error">Delete</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default AiAgentLogsTable3;