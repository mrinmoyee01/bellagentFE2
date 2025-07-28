import React, { useEffect, useState, } from "react";
import { Dialog, DialogTitle, DialogContent, } from "@mui/material";
import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";

interface CrmFieldDef {
    type: "string" | "number" | "boolean" | string;
    title?: string;
    [key: string]: any;
}
type CrmPropsMap = Record<string, CrmFieldDef>;

interface CompanyField {
    key: string;
    label: string;
    ansType: string;
    value: string | number | any[];
}

interface Lead {
    status: string;
    lead_data: {
        qualification_status: boolean;
        company_data: CompanyField[];
    };
}

interface IncomingData {
    status: string;
    examples: Record<string, string | number>;
    enriched_companies: Lead[];
}

interface MapCrmModalProps {
    open: boolean;
    selectedCRM: string;
    data: IncomingData;
    onClose: () => void;
    onSubmit: (syncDataSet: Record<string, string>) => void;
    selectionType: string;
    customerToken?: string;
}

const MapCrmModal: React.FC<MapCrmModalProps> = ({
    open, onClose, onSubmit,
    data, selectedCRM, selectionType, customerToken
}) => {
    const [mapping, setMapping] = useState<Record<string, string>>({});
    const [errorMsg, setErrorMsg] = useState<string>('');
    const [fieldsInCrm, setFieldsInCrm] = useState<{ key: string; title: string; type: string }[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const callSetupApi = async () => {
        if (!customerToken) throw new Error("Customer token not available");
        setIsLoading(true);
        try {
            const url1 = `https://api.integration.app/connections/${selectedCRM}/data-sources/${selectionType === 'Business Profile' ? 'companies' : 'contacts'}/setup`;
            const url2 = `https://api.integration.app/connections/${selectedCRM}/data-sources/${selectionType === 'Business Profile' ? 'companies' : 'contacts'}?autoCreate=true`;

            await fetch(url1, {
                method: 'POST',
                headers: { Authorization: `Bearer ${customerToken}` },
            });

            const res2 = await fetch(url2, {
                method: 'GET',
                headers: { Authorization: `Bearer ${customerToken}` },
            });
            const crmJson = await res2.json();

            // cast and extract only simple fields
            const props = crmJson.collectionSpec.fieldsSchema.properties as CrmPropsMap;
            const simpleStringFields = Object.entries(props)
                .filter(([_, def]) => ['string', 'number', 'boolean'].includes(def.type) && Number(Object.keys(def).length) === 2)
                .map(([key, def]: [string, any]) => ({
                    key,
                    title: def.title || key,
                    type: def.type,
                }));
            setFieldsInCrm(simpleStringFields);
        } catch (err) {
            console.error("Error loading CRM fields", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            callSetupApi();
        }
    }, [open]);

    // map your CRM‐fields into select options
    const options = fieldsInCrm.map(f => ({
        label: f.title,
        value: f.key,
        fieldType: f.type,
    }));

    // incoming example fields to map
    const fields = data.enriched_companies[0]?.lead_data.company_data.map(field => ({
        ...field,
        value: data.examples[field.key] ?? ''
    })) || [];

    const handleSelect = (fieldKey: string, value: string) => {
        setErrorMsg('');
        setMapping(prev => ({ ...prev, [fieldKey]: value }));
    };

    const handleSubmitClick = () => {
        if (!Object.values(mapping).some(v => v)) {
            return setErrorMsg('Minimum 1 field mapping is required');
        }
        const filtered = Object.fromEntries(Object.entries(mapping).filter(([, v]) => v));
        onSubmit(filtered);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: { width: '100%', maxWidth: '784px', borderRadius: '10px' } }}
        >
            <DialogTitle>Automate CRM</DialogTitle>
            <DialogContent>
                {isLoading ? (
                    <div className="min-h-[400px] flex items-center justify-center">
                        <SectionLazyLoader />
                    </div>
                ) : (
                    <div className="block mb-6">
                        {fields.length > 0 ? fields.map(({ key, label, value, ansType }) => {
                            const selectedValues = Object.values(mapping).filter(v => v);
                            const typeOptions = options.filter(opt => opt.fieldType === ansType);
                            const fieldOptions = typeOptions.filter(opt =>
                                opt.value === mapping[key] || !selectedValues.includes(opt.value)
                            );
                            return (
                                <div
                                    key={key}
                                    className="flex gap-3 items-start py-3.5 border-b-1 border-b-gray-200 dark:border-b-gray-700"
                                >
                                    <div className="inline-flex flex-wrap w-[60%]">
                                        <span className="inline-flex flex-col align-start text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                            <span className="mr-1"> {label} </span>
                                            {value && <span className="text-gray-500 dark:text-gray-300 font-normal break-all">
                                                {`(Eg: ${value})`}
                                            </span>}
                                        </span>
                                    </div>
                                    <div className="inline-flex w-[40%]">
                                        <select
                                            onChange={e => handleSelect(key, e.target.value)}
                                            value={mapping[key] || ''}
                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="">Select Field</option>
                                            {fieldOptions.map(opt => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            );
                        }) : (
                            <p className="text-center text-gray-600 dark:text-gray-300 py-4">
                                No example fields available to map.
                            </p>
                        )}
                    </div>
                )}

                {errorMsg && <div className="text-red-500 text-sm text-center mb-2">{errorMsg}</div>}

                <div className="flex justify-center">
                    <button
                        type="button"
                        className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none"
                        onClick={handleSubmitClick}
                        
                        disabled={isLoading || fields.length === 0}
                    >
                        Submit
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default MapCrmModal;
