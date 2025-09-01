import React, { useCallback, useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";

import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";
import type { LeadData } from "@/store/api/aiApisViaBackend";

// Zod schema for HubSpot field creation
const hubspotSchema = z.object({
    name: z.string().nonempty("Key is required"),
    label: z.string().nonempty("Label is required"),
    type: z.enum(["string", "number", "boolean"], {
        errorMap: () => ({ message: "Type is required" }),
    }),
    fieldType: z.enum(["text", "number", "boolean"], {
        errorMap: () => ({ message: "Field type is required" }),
    }),
    description: z.string().optional(), // Made optional
});

// Zod schema for Zoho CRM field creation
const zohoSchema = z.object({
    api_name: z.string().nonempty("API name is required"),
    field_label: z.string().nonempty("Field label is required"),
    data_type: z.enum(["text", "integer", "email", "phone"], {
        errorMap: () => ({ message: "Data type is required" }),
    }),
    length: z
        .number({ invalid_type_error: "Length must be a number" })
        .int("Length must be an integer")
        .min(10, "Min length is 10")
        .max(250, "Max length is 250"),
});

// Updated Salesforce schema with optional description
const salesforceSchema = z.object({
    name: z.string().nonempty("Key is required"),
    label: z.string().nonempty("Label is required"),
    // type: z.enum(["Contact", "Account"], {
    //     errorMap: () => ({ message: "Object type is required" }),
    // }),
    // fieldType: z.enum(["Text", "Number", "Checkbox"], {
    //     errorMap: () => ({ message: "Field type is required" }),
    // }),
    type: z.enum(["text", "number", "boolean"], {
        errorMap: () => ({ message: "Type is required" }),
    }),
    fieldType: z.enum(["string", "number", "boolean"], {
        errorMap: () => ({ message: "Field type is required" }),
    }),
    description: z.string().optional(), // Made optional
    length: z
        .number({ invalid_type_error: "Length must be a number" })
        .int("Length must be an integer")
        .min(10, "Min length is 10")
        .max(255, "Max length is 255"),
});

// Utility function to slugify text
const slugify = (text: string): string => {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "") // Remove special characters
        .replace(/[\s_-]+/g, "_") // Replace spaces, underscores, and hyphens with single underscore
        .replace(/^_+|_+$/g, ""); // Remove leading/trailing underscores
};

type HubspotFormValues = z.infer<typeof hubspotSchema>;
type ZohoFormValues = z.infer<typeof zohoSchema>;
type SalesForceFormValues = z.infer<typeof salesforceSchema>;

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
    value: string | number | string[];
}

interface MapCrmModalProps {
    open: boolean;
    selectedCRM: string;
    data: LeadData[];
    onClose: () => void;
    onSubmit: (syncDataSet: Record<string, string>) => void;
    selectionType: string;
    customerToken?: string;
}

const MapCrmModal1: React.FC<MapCrmModalProps> = ({ open, onClose, onSubmit, data, selectedCRM, selectionType, customerToken }) => {
    const [mapping, setMapping] = useState<Record<string, string>>({});
    const [showAddFieldForm, setShowAddFieldForm] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string>("");
    const [fieldsInCrm, setFieldsInCrm] = useState<{ key: string; title: string; type: string }[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    // State for new-option form
    const [addLoading, setAddLoading] = useState<boolean>(false);
    const isHubspot = selectedCRM === "hubspot";
    const isZoho = selectedCRM === "zoho-crm";
    const isSalesforce = selectedCRM === "salesforce";

    // choose the appropriate schema based on CRM
    const schema = isHubspot ? hubspotSchema : isZoho ? zohoSchema : isSalesforce ? salesforceSchema : hubspotSchema;
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
        watch,
    } = useForm<HubspotFormValues & ZohoFormValues & SalesForceFormValues>({
        resolver: zodResolver(schema as any),
        defaultValues: {
            type: "string" as any,
            // fieldType: (isHubspot || isSalesforce ? "text" : "string") as any,
            fieldType: (isHubspot ? "text" : "string") as any,
            data_type: "text" as any,
            length: 50,
        },
    });

    // Watch label changes and auto-generate key/api_name
    const labelValue = watch("label");
    const fieldLabelValue = watch("field_label");

    useEffect(() => {
        if (labelValue && (isHubspot || isSalesforce)) {
            const slugifiedKey = slugify(labelValue);
            setValue("name", slugifiedKey);
        }
    }, [labelValue, isHubspot, isSalesforce, setValue]);

    useEffect(() => {
        if (fieldLabelValue && isZoho) {
            const slugifiedKey = slugify(fieldLabelValue) + "__c";
            setValue("api_name", slugifiedKey);
        }
    }, [fieldLabelValue, isZoho, setValue]);

    useEffect(() => {
        if (isSalesforce) {
            // force-set with any to bypass intersection literal type errors
            (setValue as any)("type", "text", { shouldValidate: false, shouldDirty: false });
            (setValue as any)("fieldType", "string", { shouldValidate: false, shouldDirty: false });
        }
    }, [isSalesforce, setValue]);

    const callSetupApi = useCallback(async () => {
        if (!customerToken) throw new Error("Customer token not available");
        setIsLoading(true);
        try {
            const entity = selectionType === "Business Profile" ? "companies" : "contacts";
            const url1 = `https://api.integration.app/connections/${selectedCRM}/data-sources/${entity}/setup`;
            const url2 = `https://api.integration.app/connections/${selectedCRM}/data-sources/${entity}?autoCreate=true`;

            await fetch(url1, {
                method: "POST",
                headers: { Authorization: `Bearer ${customerToken}` },
            });

            const res2 = await fetch(url2, {
                method: "GET",
                headers: { Authorization: `Bearer ${customerToken}` },
            });
            const crmJson = await res2.json();

            // cast and extract only simple fields
            const props = crmJson.collectionSpec.fieldsSchema.properties as CrmPropsMap;
            // after—allow all basic‐typed fields for Salesforce
            const simpleStringFields = Object.entries(props)
                .filter(([, def]) => (["string", "number", "boolean"].includes(def.type) && isSalesforce ? true : Object.keys(def).length === 2))
                .map(([key, def]) => ({ key, title: def.title || key, type: def.type }));

            setFieldsInCrm(simpleStringFields);
        } catch (err) {
            console.error("Error loading CRM fields", err);
        } finally {
            setIsLoading(false);
        }
    }, [customerToken, selectedCRM, selectionType]);

    useEffect(() => {
        if (open) {
            callSetupApi();
        }
    }, [open, callSetupApi]);

    // handle adding a new option
    const handleAddOption: SubmitHandler<any> = async (formData) => {
        if (isLoading) return;
        if (!customerToken) {
            toast.error("Customer token missing");
            return;
        }
        setAddLoading(true);
        try {
            const actionName = selectionType === "Business Profile" ? "create-crm--companies-fields" : "create-crm-fields";
            let url = `https://api.integration.app/connections/${selectedCRM}/actions/${actionName}/run`;

            let body: any;
            if (isHubspot) {
                // HubSpot expects flat object
                const groupName = selectionType === "Business Profile" ? "companyinformation" : "contactinformation";
                body = {
                    name: formData.name,
                    label: formData.label,
                    type: formData.type,
                    groupName,
                    fieldType: formData.fieldType,
                    description: formData.description || "",
                };
            } else if (isZoho) {
                // Zoho expects fields array
                body = {
                    fields: [
                        {
                            api_name: formData.api_name,
                            data_type: formData.data_type,
                            length: formData.length,
                            field_label: formData.field_label,
                            created_source: "ext",
                        },
                    ],
                };
            } else if (isSalesforce) {
                const objectType = selectionType === "Business Profile" ? "Account" : "Contact";
                url = `https://api.integration.app/connections/${selectedCRM}/actions/create-custom-fields-fieldpermissions/run`;
                body = {
                    name: formData.name,
                    label: formData.label,
                    type: objectType,
                    fieldType: "Text", // Salesforce always expects capitalized string
                    description: formData.description || "",
                    length: String(formData.length), // Salesforce expects length as string
                };
            } else {
                throw new Error("Unsupported CRM");
            }

            const res = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${customerToken}`,
                },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(errorText || "Failed to add option");
            }
            toast.success("Option added successfully");
            reset();
            setShowAddFieldForm(false);
            // reload latest options
            await callSetupApi();
        } catch (err: any) {
            console.error(err);
            toast.error("Error adding option");
        } finally {
            setAddLoading(false);
        }
    };

    // map your CRM‐fields into select options
    const options = fieldsInCrm.map((f) => ({
        label: f.title,
        value: f.key,
        fieldType: f.type,
    }));

    // incoming example fields to map
    const fields: CompanyField[] = data?.map((item) => ({
        key: item.key,
        label: item.label,
        ansType: ['text', 'textarea'].includes(item.field_type) ? 'string' : item.field_type,
        value: item.value,
    }));

    const handleSelect = (fieldKey: string, value: string) => {
        setErrorMsg("");
        setMapping((prev) => ({ ...prev, [fieldKey]: value }));
    };

    const handleSubmitClick = () => {
        if (!Object.values(mapping).some((v) => v)) {
            return setErrorMsg("Minimum 1 field mapping is required");
        }
        const filtered = Object.fromEntries(Object.entries(mapping).filter(([, v]) => v));
        onSubmit(filtered);
    };

    return (
        <Dialog open={open} onClose={onClose} PaperProps={{ sx: { width: "100%", maxWidth: "784px", borderRadius: "10px" } }}>
            <DialogTitle>Automate CRM</DialogTitle>
            <DialogContent>
                {isLoading ? (
                    <div className="min-h-[400px] flex items-center justify-center">
                        <SectionLazyLoader />
                    </div>
                ) : (
                    <>
                        {(isHubspot || isZoho || isSalesforce) && (
                            <>
                                <div className="flex justify-end mb-4">
                                    <button
                                        type="button"
                                        className="bg-brand-600 text-white py-2 px-4 rounded hover:bg-brand-500"
                                        onClick={() => setShowAddFieldForm((prev) => !prev)}>
                                        {showAddFieldForm ? "Back" : "Add field option(s)"}
                                    </button>
                                </div>

                                {showAddFieldForm && (
                                    <div className="mb-6 p-4 border border-gray-300 dark:border-[#BABABA] rounded-md">
                                        <h3 className="text-lg font-semibold mb-4">Add Option</h3>
                                        <form onSubmit={handleSubmit(handleAddOption)} className="space-y-4">
                                            {isHubspot && (
                                                <>
                                                    {/* HubSpot fields */}
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Label <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            {...register("label")}
                                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="e.g. Custom Field"
                                                        />
                                                        {errors.label && <p className="text-red-500 text-sm">{errors.label.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Key <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            {...register("name")}
                                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="e.g. custom_field_key"
                                                        />
                                                        {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Type <span className="text-red-500">*</span>
                                                        </label>
                                                        <select {...register("type")} className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                            <option value="string">String</option>
                                                        </select>
                                                        {errors.type && <p className="text-red-500 text-sm">{errors.type.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Field Type <span className="text-red-500">*</span>
                                                        </label>
                                                        <select {...register("fieldType")} className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                            <option value="text">Text</option>
                                                        </select>
                                                        {errors.fieldType && <p className="text-red-500 text-sm">{errors.fieldType.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Description <span className="text-xs text-gray-500">(optional)</span>
                                                        </label>
                                                        <textarea
                                                            {...register("description")}
                                                            className="w-full h-18 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            rows={2}
                                                            placeholder="Optional description"
                                                        />
                                                        {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
                                                    </div>
                                                </>
                                            )}

                                            {isZoho && (
                                                <>
                                                    {/* Zoho fields */}
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Field Label <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            {...register("field_label")}
                                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="Custom Text Field"
                                                        />
                                                        {errors.field_label && <p className="text-red-500 text-sm">{errors.field_label.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            API Name <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            {...register("api_name")}
                                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="Custom_Text_Field__c"
                                                        />
                                                        {errors.api_name && <p className="text-red-500 text-sm">{errors.api_name.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Data Type <span className="text-red-500">*</span>
                                                        </label>
                                                        <select {...register("data_type")} className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                            <option value="text">Text</option>
                                                        </select>
                                                        {errors.data_type && <p className="text-red-500 text-sm">{errors.data_type.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Length <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="number"
                                                            {...register("length", { valueAsNumber: true })}
                                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="Between 10 and 250"
                                                        />
                                                        {errors.length && <p className="text-red-500 text-sm">{errors.length.message}</p>}
                                                    </div>
                                                </>
                                            )}

                                            {isSalesforce && (
                                                <>
                                                    {/* Salesforce fields */}
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Label <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            {...register("label")}
                                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="e.g. Custom Field"
                                                        />
                                                        {errors.label && <p className="text-red-500 text-sm">{errors.label.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Key <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            {...register("name")}
                                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="e.g. custom_field_key"
                                                        />
                                                        {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Length <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="number"
                                                            {...register("length", { valueAsNumber: true })}
                                                            className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="e.g. 100"
                                                        />
                                                        {errors.length && <p className="text-red-500 text-sm">{errors.length.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Type <span className="text-red-500">*</span>
                                                        </label>
                                                        <select {...register("type")} className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                            <option value="text">Text</option>
                                                            {/* <option value="number">Number</option>
                                                            <option value="boolean">Boolean</option> */}
                                                        </select>
                                                        {errors.type && <p className="text-red-500 text-sm">{errors.type.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Field Type <span className="text-red-500">*</span>
                                                        </label>
                                                        <select {...register("fieldType")} className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                            <option value="string">String</option>
                                                            {/* <option value="number">Number</option>
                                                            <option value="boolean">Boolean</option> */}
                                                        </select>
                                                        {errors.fieldType && <p className="text-red-500 text-sm">{errors.fieldType.message}</p>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                                            Description <span className="text-xs text-gray-500">(optional)</span>
                                                        </label>
                                                        <textarea
                                                            {...register("description")}
                                                            className="w-full h-18 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            rows={2}
                                                            placeholder="Optional description"
                                                        />
                                                        {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
                                                    </div>
                                                </>
                                            )}

                                            <div className="flex justify-center">
                                                <button
                                                    type="submit"
                                                    disabled={addLoading}
                                                    className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none w-full max-w-73">
                                                    {addLoading ? "Adding..." : "Add Option"}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                )}
                            </>
                        )}

                        {!showAddFieldForm && (
                            <div className="block mb-6">
                                {fields.length > 0 ? (
                                    fields.map(({ key, label, value, ansType }) => {
                                        const selectedValues = Object.values(mapping).filter((v) => v);
                                        // const typeOptions = options.filter((opt) => opt.fieldType === ansType);
                                        const typeOptions = options.filter((opt) => opt.fieldType === ansType);
                                        const fieldOptions = typeOptions.filter(
                                            (opt) => opt.value === mapping[key] || !selectedValues.includes(opt.value)
                                        );
                                        return (
                                            <div key={key} className="flex flex-col sm:flex-row gap-3 items-start py-3.5 border-b border-gray-200 dark:border-gray-700">
                                                <div className="inline-flex flex-wrap w-full sm:w-[60%]">
                                                    <span className="inline-flex flex-col text-gray-700 dark:text-white text-sm font-semibold pt-3">
                                                        {label}
                                                        {value && (
                                                            <span className="text-gray-500 dark:text-gray-300 font-normal break-all">
                                                                {` (Eg: ${value})`}
                                                            </span>
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="inline-flex w-full sm:w-[40%]">
                                                    <select
                                                        onChange={(e) => handleSelect(key, e.target.value)}
                                                        value={mapping[key] || ""}
                                                        className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                                        <option value="">Select Field</option>
                                                        {fieldOptions.map((opt) => (
                                                            <option key={opt.value} value={opt.value}>
                                                                {opt.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="text-center text-gray-600 dark:text-gray-300 py-4">No example fields available to map.</p>
                                )}
                            </div>
                        )}
                    </>
                )}

                {!showAddFieldForm && (
                    <>
                        {errorMsg && <div className="text-red-500 text-sm text-center mb-2">{errorMsg}</div>}
                        <div className="flex justify-center">
                            <button
                                type="button"
                                className="w-full max-w-73 py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] transition"
                                onClick={handleSubmitClick}
                                disabled={isLoading || fields.length === 0}>
                                Submit
                            </button>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default MapCrmModal1;
