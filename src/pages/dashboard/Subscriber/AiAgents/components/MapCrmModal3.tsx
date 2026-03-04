import React, { useCallback, useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent, Select, MenuItem } from "@mui/material";
import { useForm, type SubmitHandler, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { CirclePlus } from "lucide-react";

import SectionLazyLoader from "@/components/SectionLazyLoader.tsx";

// Zod schema for HubSpot field creation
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
	data_type: z.enum(["text", "integer", "email", "phone", "bigint", "double"], {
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
		.min(5, "Min length is 5")
		.max(255, "Max length is 255")
		.optional(),
});

// Zod schema for Pipedrive custom field creation (same shape as HubSpot UI)
const pipedriveSchema = z.object({
	name: z.string().nonempty("Key is required"),
	label: z.string().nonempty("Label is required"),
	type: z.enum(["string", "number", "boolean", "Numerical"], {
		errorMap: () => ({ message: "Type is required" }),
	}),
	fieldType: z.enum(["text", "number", "boolean", "double"], {
		errorMap: () => ({ message: "Field type is required" }),
	}),
	description: z.string().optional(), // optional; not sent to API payload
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

type FieldTypeChoice = "text" | "integer" | "decimal";

interface FieldTypeOptionVisual {
	value: FieldTypeChoice;
	label: string;
	description: string;
}

const FIELD_TYPE_OPTIONS: Record<FieldTypeChoice, FieldTypeOptionVisual> = {
	text: {
		value: "text",
		label: "Text",
		description: "Names, titles, and other free-form content.",
	},
	integer: {
		value: "integer",
		label: "Number (Whole)",
		description: "IDs, counts, or any whole-number data.",
	},
	decimal: {
		value: "decimal",
		label: "Number (Decimal)",
		description: "Scores, revenue, or values with decimal points.",
	},
};

interface FieldTypeSelectorProps {
	value: FieldTypeChoice;
	onChange: (value: FieldTypeChoice) => void;
	options: FieldTypeChoice[];
}

const FieldTypeSelector: React.FC<FieldTypeSelectorProps> = ({ value, onChange, options }) => {
	const columnsClass =
		options.length >= 3 ? "sm:grid-cols-3" : options.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-1";

	return (
		<div className={`grid gap-3 ${columnsClass}`}>
			{options.map((option) => {
				const optionMeta = FIELD_TYPE_OPTIONS[option];
				const isActive = value === option;
				return (
					<button
						type="button"
						key={option}
						onClick={() => onChange(option)}
						className={`text-left px-4 py-3 rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 ${
							isActive
								? "border-brand-500 focus-visible:ring-brand-200 bg-brand-50 dark:bg-[var(--brand-800)]/30"
								: "border-gray-200 dark:border-gray-700 hover:border-brand-300 focus-visible:ring-gray-200 cursor-pointer"
						}`}
						aria-pressed={isActive}
					>
						<span className="block font-semibold text-gray-900 dark:text-white">{optionMeta.label}</span>
						<span className="mt-1 text-sm text-gray-600 dark:text-gray-300">{optionMeta.description}</span>
					</button>
				);
			})}
		</div>
	);
};

type HubspotFormValues = z.infer<typeof hubspotSchema>;
type ZohoFormValues = z.infer<typeof zohoSchema>;
type SalesForceFormValues = z.infer<typeof salesforceSchema>;
type PipedriveFormValues = z.infer<typeof pipedriveSchema>;

interface CrmFieldDef {
	type: "string" | "number" | "boolean" | string;
	title?: string;
	[key: string]: any;
}
type CrmPropsMap = Record<string, CrmFieldDef>;

interface HeaderItem {
	key: string;
	type: string;
	value: string | number;
}

interface AiFieldItem {
	key: string;
	value: string | number | null;
	type: string;
}

interface MapCrmModalProps {
	open: boolean;
	selectedCRM: string;
	data: AiFieldItem[]; // Changed to accept raw API results
	onClose: () => void;
	// onSubmit: (syncDataSet: Record<string, string>) => void;
	onSubmit: (payload: { mapping: Record<string, string>; module: string }) => void;
	selectionType: string;
	customerToken?: string;
	headers?: string[] | HeaderItem[];
}

const MapCrmModal3: React.FC<MapCrmModalProps> = ({
	open,
	onClose,
	onSubmit,
	data,
	selectedCRM,
	selectionType,
	customerToken,
	// headers,
}) => {
	const [mapping, setMapping] = useState<Record<string, string>>({});
	const [showAddFieldForm, setShowAddFieldForm] = useState(false);
	const [errorMsg, setErrorMsg] = useState<string>("");
	const [fieldsInCrm, setFieldsInCrm] = useState<{ key: string; title: string; type: string }[]>([]);
	const [isLoading, setIsLoading] = useState<boolean>(true);
	const [saveLoading, setSaveLoading] = useState(false);
	const [crmModule, setCrmModule] = useState<string>("");

	// State for new-option form
	const [addLoading, setAddLoading] = useState<boolean>(false);
	const [fieldSelection, setFieldSelection] = useState<FieldTypeChoice>("text");
	const isHubspot = selectedCRM === "hubspot";
	const isZoho = selectedCRM === "zoho-crm";
	const isSalesforce = selectedCRM === "salesforce";
	const isPipedrive = selectedCRM === "pipedrive";

	const availableFieldTypes = React.useMemo<FieldTypeChoice[]>(() => {
		if (isZoho) return ["text", "integer", "decimal"];
		if (isPipedrive) return ["text", "decimal"];
		if (isSalesforce) return ["text", "integer"];
		return ["text"];
	}, [isZoho, isPipedrive, isSalesforce]);
	const canSelectFieldType = availableFieldTypes.length > 1;
	const isNumberFieldSelected = fieldSelection !== "text";
	const isIntegerFieldSelected = fieldSelection === "integer";
	const isDecimalFieldSelected = fieldSelection === "decimal";
	const isZohoNumberField = isZoho && isNumberFieldSelected;
	const isSalesforceNumberField = isSalesforce && isNumberFieldSelected;

	// choose the appropriate schema based on CRM
	const schema = isHubspot
		? hubspotSchema
		: isZoho
			? zohoSchema
			: isSalesforce
				? salesforceSchema
				: isPipedrive
					? pipedriveSchema
					: hubspotSchema;

	const {
		register,
		handleSubmit,
		formState: { errors },
		reset,
		setValue,
		watch,
		control,
	} = useForm<HubspotFormValues & ZohoFormValues & SalesForceFormValues & PipedriveFormValues>({
		resolver: zodResolver(schema as any),
		defaultValues: {
			type: "string" as any,
			// fieldType: (isHubspot || isSalesforce ? "text" : "string") as any,
			fieldType: (isHubspot || isPipedrive ? "text" : "string") as any,
			data_type: "text" as any,
			length: 50,
		},
	});

	// Watch label changes and auto-generate key/api_name
	const labelValue = watch("label");
	const fieldLabelValue = watch("field_label");
	const typeValue = watch("type");
	const fieldTypeValue = watch("fieldType");
	const zohoDataTypeValue = watch("data_type");

	useEffect(() => {
		if (labelValue && (isHubspot || isSalesforce || isPipedrive)) {
			const slugifiedKey = slugify(labelValue);
			setValue("name", slugifiedKey);
		}
	}, [labelValue, isHubspot, isSalesforce, isPipedrive, setValue]);

	useEffect(() => {
		if (fieldLabelValue && isZoho) {
			const slugifiedKey = slugify(fieldLabelValue) + "__c";
			setValue("api_name", slugifiedKey);
		}
	}, [fieldLabelValue, isZoho, setValue]);

	useEffect(() => {
		if (!availableFieldTypes.includes(fieldSelection)) {
			setFieldSelection(availableFieldTypes[0]);
		}
	}, [availableFieldTypes, fieldSelection]);

	useEffect(() => {
		if (isSalesforce) {
			const sfType = isNumberFieldSelected ? "number" : "text"; // number | text | boolean
			const sfFieldType = isNumberFieldSelected ? "number" : "string";
			(setValue as any)("type", sfType, { shouldValidate: false, shouldDirty: false });
			(setValue as any)("fieldType", sfFieldType, { shouldValidate: false, shouldDirty: false });
			if (isNumberFieldSelected) {
				(setValue as any)("length", undefined, { shouldValidate: false, shouldDirty: false });
			}
		}
	}, [isSalesforce, isNumberFieldSelected, setValue]);

	useEffect(() => {
		if (isPipedrive) {
			// (setValue as any)("type", isNumberFieldSelected ? "Numerical" : "string", {
			// 	shouldValidate: false,
			// 	shouldDirty: false,
			// });
			// (setValue as any)("fieldType", isNumberFieldSelected ? "double" : "text", {
			// 	shouldValidate: false,
			// 	shouldDirty: false,
			// });
			if (fieldSelection === "text") {
				(setValue as any)("type", "string", { shouldValidate: true });
				(setValue as any)("fieldType", "text", { shouldValidate: true });
			}

			if (fieldSelection === "decimal") {
				(setValue as any)("type", "Numerical", { shouldValidate: true });
				(setValue as any)("fieldType", "double", { shouldValidate: true });
			}
		} else if (isHubspot) {
			(setValue as any)("type", isNumberFieldSelected ? "number" : "string", {
				shouldValidate: false,
				shouldDirty: false,
			});
			(setValue as any)("fieldType", isNumberFieldSelected ? "number" : "text", {
				shouldValidate: false,
				shouldDirty: false,
			});
		}

		if (isZoho) {
			const zohoType = isIntegerFieldSelected ? "bigint" : isDecimalFieldSelected ? "double" : "text";
			(setValue as any)("data_type", zohoType, { shouldValidate: false, shouldDirty: false });
			if (isNumberFieldSelected) {
				(setValue as any)("length", 15, { shouldValidate: false, shouldDirty: false });
			}
		}
	}, [
		isPipedrive,
		isHubspot,
		isZoho,
		fieldSelection,
		isNumberFieldSelected,
		isIntegerFieldSelected,
		isDecimalFieldSelected,
		setValue,
	]);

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
				.filter(([, def]) =>
					["string", "number", "boolean"].includes(def.type) && isSalesforce
						? true
						: Object.keys(def).length === 2
				)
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
			const actionName =
				selectionType === "Business Profile" ? "create-crm--companies-fields" : "create-crm-fields";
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
			} else if (isPipedrive) {
				const groupName = selectionType === "Business Profile" ? "companyinformation" : "contactinformation";
				// const pipedriveType = isNumberFieldSelected ? "Numerical" : "string";
				// const pipedriveFieldType = isNumberFieldSelected ? "double" : "text";
				// The form values are already set correctly by useEffect, but verify:
				body = {
					name: formData.name,
					label: formData.label,
					type: formData.type, // Numerical or string
					field_type: formData.fieldType, // double or text
					groupName,
					group_name: groupName,
					hidden: false,
					description: formData.description || "",
				};
			} else if (isZoho) {
				// Zoho expects fields array
				const zohoDataType = isIntegerFieldSelected
					? "bigint"
					: isDecimalFieldSelected
						? "double"
						: formData.data_type;
				const zohoLength = isNumberFieldSelected ? 15 : formData.length;
				body = {
					fields: [
						{
							api_name: formData.api_name,
							data_type: zohoDataType,
							length: zohoLength,
							field_label: formData.field_label,
							created_source: "ext",
						},
					],
				};
			} else if (isSalesforce) {
				const objectType = selectionType === "Business Profile" ? "Account" : "Contact";
				url = `https://api.integration.app/connections/${selectedCRM}/actions/create-custom-fields-fieldpermissions/run`;
				const isNumberField = isNumberFieldSelected;
				body = {
					name: formData.name,
					label: formData.label,
					groupName: "Custom Fields",
					type: objectType,
					description: formData.description || "",
					fieldType: isNumberField ? "Number" : "Text",
					length: isNumberField ? undefined : String(formData.length || 50),
					precision: isNumberField ? 18 : undefined,
					scale: isNumberField ? 0 : undefined,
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
			setFieldSelection(availableFieldTypes[0]);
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

	const aiFields = React.useMemo(() => {
		if (!Array.isArray(data)) return [];

		const map = new Map<string, AiFieldItem>();

		data.forEach((item) => {
			if (!item?.key) return;

			if (!map.has(item.key)) {
				map.set(item.key, {
					key: item.key,
					value: item.value ?? "",
					type: item.type ?? "string",
				});
			}
		});

		return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
	}, [data]);

	// incoming example fields to map
	// Use headers if available, otherwise try to extract from keys of the first item
	// const fields = React.useMemo(() => {
	// 	if (headers && headers.length > 0) {
	// 		// Check if it's the new object structure
	// 		if (typeof headers[0] !== "string") {
	// 			const headerItems = headers as HeaderItem[];
	// 			return headerItems.map((h) => ({
	// 				key: h.key,
	// 				label: h.key,
	// 				ansType: h.type,
	// 				value: h.value,
	// 			}));
	// 		}
	// 		// Backward compatibility for string array
	// 		const headerStrings = headers as string[];
	// 		const firstRow = data?.[0] || {};
	// 		return headerStrings.map((key) => ({
	// 			key,
	// 			label: key,
	// 			ansType: "string", // Forced to string as requested
	// 			value: firstRow[key] || "",
	// 		}));
	// 	}

	// 	const resultKeys = Object.keys(data?.[0] || {});
	// 	const firstRow = data?.[0] || {};
	// 	return resultKeys.map((key) => ({
	// 		key,
	// 		label: key,
	// 		ansType: "string", // Forced to string as requested
	// 		value: firstRow[key] || "",
	// 	}));
	// }, [headers, data]);

	const handleSelect = (fieldKey: string, value: string) => {
		setErrorMsg("");
		setMapping((prev) => ({ ...prev, [fieldKey]: value }));
	};

	const handleSubmitClick = async () => {
		if (!Object.values(mapping).some((v) => v)) {
			return setErrorMsg("Minimum 1 field mapping is required");
		}

		try {
			setSaveLoading(true); // start loader
			const filtered = Object.fromEntries(Object.entries(mapping).filter(([, v]) => v));
			// await onSubmit(filtered);
			await onSubmit({
				mapping: filtered,
				module: crmModule,
			});
		} finally {
			setSaveLoading(false); // stop loader
		}
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>
				{/* Automate CRM */}
				Sync to CRM
			</DialogTitle>
			<DialogContent>
				<span>
					Decide where each lead detail should go. Match the qualifier’s data such as name, score, email,
					phone, and summary to your database fields.
				</span>
				{isLoading ? (
					<div className="min-h-[400px] flex items-center justify-center">
						<SectionLazyLoader />
					</div>
				) : (
					<>
						{(isHubspot || isZoho || isSalesforce || isPipedrive) && (
							<>
								{showAddFieldForm && (
									<div className="border border-[#E9EAEB] dark:border-gray-600 rounded-[10px] mt-4 p-4">
										<div className="flex items-center justify-between mb-4">
											<h3 className="text-lg font-semibold text-gray-900 dark:text-white">
												Add Option
											</h3>
											<button
												type="button"
												className="site-btn sm"
												onClick={() => setShowAddFieldForm((prev) => !prev)}
											>
												{/* {showAddFieldForm ? "Back" : "Add field option(s)"} */}
												Back
											</button>
										</div>
										<form onSubmit={handleSubmit(handleAddOption)} className="space-y-4">
											{(isHubspot || isPipedrive) && (
												<>
													<input
														type="hidden"
														readOnly
														aria-hidden="true"
														{...register("type")}
														value={typeValue || ""}
													/>
													<input
														type="hidden"
														readOnly
														aria-hidden="true"
														{...register("fieldType")}
														value={fieldTypeValue || ""}
													/>
												</>
											)}
											{isSalesforce && (
												<>
													<input
														type="hidden"
														readOnly
														aria-hidden="true"
														{...register("type")}
														value={typeValue || ""}
													/>
													<input
														type="hidden"
														readOnly
														aria-hidden="true"
														{...register("fieldType")}
														value={fieldTypeValue || ""}
													/>
												</>
											)}
											{isZoho && (
												<input
													type="hidden"
													readOnly
													aria-hidden="true"
													{...register("data_type")}
													value={zohoDataTypeValue || ""}
												/>
											)}
											{canSelectFieldType && (
												<div>
													<label className="field-label">Field type</label>
													<FieldTypeSelector
														value={fieldSelection}
														onChange={(next) => setFieldSelection(next)}
														options={availableFieldTypes}
													/>
													{isZoho && (
														<p className="text-xs text-gray-500 dark:text-gray-300 mt-2">
															Zoho data type:&nbsp;
															<span className="font-semibold uppercase text-gray-700 dark:text-white">
																{zohoDataTypeValue}
															</span>
														</p>
													)}
													{isPipedrive && (
														<p className="text-xs text-gray-500 dark:text-gray-300 mt-2">
															Pipedrive will create a{" "}
															<span className="font-semibold">
																{isNumberFieldSelected ? "numerical" : "text"}
															</span>{" "}
															field inside{" "}
															{selectionType === "Business Profile"
																? "company"
																: "contact"}{" "}
															records.
														</p>
													)}
													{isSalesforce && (
														<p className="text-xs text-gray-500 dark:text-gray-300 mt-2">
															Salesforce numeric fields use precision 18 and scale 0 for
															compatibility with mappings.
														</p>
													)}
												</div>
											)}
											{(isHubspot || isPipedrive) && (
												<>
													{/* HubSpot fields */}
													<div>
														<label className="field-label required">Label</label>
														<input
															{...register("label")}
															className="field"
															placeholder="e.g. Custom Field"
														/>
														{errors.label && (
															<span className="field-error">{errors.label.message}</span>
														)}
													</div>
													<div>
														<label className="field-label required">Key</label>
														<input
															{...register("name")}
															className="field"
															placeholder="e.g. custom_field_key"
														/>
														{errors.name && (
															<span className="field-error">{errors.name.message}</span>
														)}
													</div>
													<div>
														<label className="field-label required">Type</label>
														<Controller
															control={control}
															name="type"
															render={({ field }) => (
																<Select
																	{...field}
																	size="small"
																	className="field"
																	displayEmpty
																>
																	{isPipedrive && fieldSelection === "text" && (
																		<MenuItem value="string">String</MenuItem>
																	)}

																	{isPipedrive && fieldSelection === "decimal" && (
																		<MenuItem value="Numerical">Numerical</MenuItem>
																	)}
																</Select>
															)}
														/>
														{errors.type && (
															<span className="field-error">{errors.type.message}</span>
														)}
													</div>
													<div>
														<label className="field-label required">Field Type</label>
														<Controller
															control={control}
															name="fieldType"
															render={({ field }) => (
																<Select
																	{...field}
																	size="small"
																	className="field"
																	displayEmpty
																>
																	{isPipedrive && fieldSelection === "text" && (
																		<MenuItem value="text">Text</MenuItem>
																	)}

																	{isPipedrive && fieldSelection === "decimal" && (
																		<MenuItem value="double">Double</MenuItem>
																	)}
																</Select>
															)}
														/>
														{errors.fieldType && (
															<span className="field-error">
																{errors.fieldType.message}
															</span>
														)}
													</div>
													<div>
														<label className="field-label">
															Description{" "}
															<span className="text-xs text-gray-500 dark:text-gray-300">
																(optional)
															</span>
														</label>
														<textarea
															{...register("description")}
															className="field"
															rows={2}
															placeholder="Optional description"
														/>
														{errors.description && (
															<span className="field-error">
																{errors.description.message}
															</span>
														)}
													</div>
												</>
											)}

											{isZoho && (
												<>
													{/* Zoho fields */}
													<div>
														<label className="field-label required">Field Label</label>
														<input
															{...register("field_label")}
															className="field"
															placeholder="Custom Text Field"
														/>
														{errors.field_label && (
															<span className="field-error">
																{errors.field_label.message}
															</span>
														)}
													</div>
													<div>
														<label className="field-label required">API Name</label>
														<input
															{...register("api_name")}
															className="field"
															placeholder="Custom_Text_Field__c"
														/>
														{errors.api_name && (
															<span className="field-error">
																{errors.api_name.message}
															</span>
														)}
													</div>
													<div>
														<label className="field-label">
															Length (text fields){" "}
															{!isSalesforceNumberField && (
																<span className="text-red-500">*</span>
															)}
														</label>
														<input
															type="number"
															{...register("length", { valueAsNumber: true })}
															readOnly={isZohoNumberField}
															className={`field ${
																isZohoNumberField
																	? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed"
																	: ""
															}`}
															placeholder="Between 10 and 250"
														/>
														{errors.length && (
															<span className="field-error">{errors.length.message}</span>
														)}
														{isZohoNumberField && (
															<p className="text-xs text-gray-500 dark:text-gray-300 mt-1">
																Zoho numeric fields are fixed to 15 digits for
																integration safety.
															</p>
														)}
													</div>
												</>
											)}

											{isSalesforce && (
												<>
													{/* Salesforce fields */}
													<div>
														<label className="field-label required">Label</label>
														<input
															{...register("label")}
															className="field"
															placeholder="e.g. Custom Field"
														/>
														{errors.label && (
															<span className="field-error">{errors.label.message}</span>
														)}
													</div>
													<div>
														<label className="field-label required">Key</label>
														<input
															{...register("name")}
															className="field"
															placeholder="e.g. custom_field_key"
														/>
														{errors.name && (
															<span className="field-error">{errors.name.message}</span>
														)}
													</div>
													<div>
														<label className="field-label required">Length</label>
														<input
															type="number"
															{...register("length", { valueAsNumber: true })}
															disabled={isSalesforceNumberField}
															className={`field ${
																isSalesforceNumberField
																	? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed"
																	: ""
															}`}
															placeholder="e.g. 100"
														/>
														{errors.length && (
															<span className="field-error">{errors.length.message}</span>
														)}
													</div>
													<div>
														<label className="field-label">
															Description{" "}
															<span className="text-xs text-gray-500 dark:text-gray-300">
																(optional)
															</span>
														</label>
														<textarea
															{...register("description")}
															className="field"
															rows={2}
															placeholder="Optional description"
														/>
														{errors.description && (
															<span className="field-error">
																{errors.description.message}
															</span>
														)}
													</div>
												</>
											)}

											<div className="flex flex-wrap justify-center">
												<button
													type="submit"
													disabled={addLoading}
													className="site-btn w-full max-w-50"
												>
													{addLoading ? "Adding..." : "Add Option"}
												</button>
											</div>
										</form>
									</div>
								)}
							</>
						)}

						{/* {!showAddFieldForm && (
							<div className="block mb-6">
								{fields.length > 0 ? (
									fields.map(({ key, label, value, ansType }) => {
										const selectedValues = Object.values(mapping).filter((v) => v);
										// Filter CRM options based on ansType (which is strictly "string")
										// const typeOptions = options.filter((opt) => opt.fieldType === ansType);
										const typeOptions = options.filter((opt) => {
											// if Pipedrive allow both (string + number)
											if (isPipedrive) {
												return opt.fieldType === ansType || opt.fieldType === "number";
											}

											// for others CRM same behaviour
											return opt.fieldType === ansType;
										});
										const fieldOptions = typeOptions.filter(
											(opt) => opt.value === mapping[key] || !selectedValues.includes(opt.value)
										);
										return (
											<div
												key={key}
												className="flex flex-col sm:flex-row gap-3 items-start py-3.5 border-b border-gray-200 dark:border-gray-700"
											>
												<div className="inline-flex flex-wrap w-full sm:w-[60%]">
													<span className="inline-flex flex-col text-gray-700 dark:text-white text-sm font-semibold">
														{label}
														{value !== null && value !== undefined && value !== "" && (
															<span className="text-gray-500 dark:text-gray-300 font-normal break-all">
																{` (Eg: ${value})`}
															</span>
														)}
													</span>
												</div>
												<div className="inline-flex w-full sm:w-[40%]">
													<Select
														onChange={(e) => handleSelect(key, e.target.value)}
														value={mapping[key] || ""}
														size="small"
														displayEmpty
														className="field"
													>
														<MenuItem value="">Select Field</MenuItem>
														{fieldOptions.map((opt) => (
															<MenuItem key={opt.value} value={opt.value}>
																{opt.label}
															</MenuItem>
														))}
													</Select>
												</div>
											</div>
										);
									})
								) : (
									<p className="text-center text-gray-600 dark:text-gray-300 py-4">
										No example fields available to map.
									</p>
								)}
							</div>
						)} */}

						{!showAddFieldForm && (
							<div className="n-border-box !items-start !text-left">
								<div className="block w-full">
									<div className="flex flex-col sm:flex-row gap-1.5 sm:gap-4 items-start py-2 mb-3.5">
										{/* LEFT SIDE */}
										<div className="inline-flex flex-wrap w-full sm:w-1/2">
											<span className="inline-flex flex-col text-gray-700 dark:text-white text-sm font-medium sm:pt-3">
												Select CRM Module
											</span>
										</div>

										{/* RIGHT SIDE */}
										<div className="inline-flex w-full sm:w-1/2">
											<Select
												value={crmModule}
												onChange={(e) => setCrmModule(e.target.value)}
												size="small"
												displayEmpty
												className="field c-select"
												MenuProps={{
													PaperProps: {
														style: {
															maxHeight: 200,
														},
													},
												}}
											>
												<MenuItem value="" className="c-select-option">
													Select a CRM Module
												</MenuItem>
												<MenuItem value="contact" className="c-select-option">
													Contact
													{/* <svg
														xmlns="http://www.w3.org/2000/svg"
														fill="none"
														viewBox="0 0 24 24"
														strokeWidth={2.5}
														stroke="currentColor"
														className="tick"
													>
														<path
															strokeLinecap="round"
															strokeLinejoin="round"
															d="M5 13l4 4L19 7"
														/>
													</svg> */}
												</MenuItem>
												<MenuItem value="company" className="c-select-option">
													Company
												</MenuItem>
												{/* <MenuItem className="c-select-option !sticky bottom-0 z-1 !bg-white dark:!bg-gray-900 !p-0 !border-t !border-t-[#E9EAEB] dark:!border-t-gray-600">
													<span
														className="flex items-center gap-2 text-[var(--brand-600)] dark:text-[var(--brand-500)] text-[16px] leading-[24px] font-normal px-3 py-2.5 w-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300"
														// onClick={() => setShowAddFieldForm((prev) => !prev)}
													>
														<CirclePlus
															size={20}
															className="text-gray-400 dark:text-gray-500"
														/>{" "}
														Create New Field
													</span>
												</MenuItem> */}
											</Select>
										</div>
									</div>

									<div className="hidden sm:flex flex-col sm:flex-row gap-1.5 sm:gap-4 items-start pb-3">
										<div className="inline-flex flex-wrap w-full sm:w-1/2">
											<span className="text-[16px] md:text-[18px] lg:text-[20px] leading-[22px] md:leading-[24px] lg:leading-[26px] text-gray-900 dark:text-white font-semibold">
												Incoming data
											</span>
										</div>
										<div className="inline-flex flex-wrap w-full sm:w-1/2">
											<span className="text-[16px] md:text-[18px] lg:text-[20px] leading-[22px] md:leading-[24px] lg:leading-[26px] text-gray-900 dark:text-white font-semibold">
												Select where to store
											</span>
										</div>
									</div>
									{aiFields.length > 0 ? (
										aiFields.map(({ key, value, type }) => {
											const selectedValues = Object.values(mapping).filter(Boolean);

											const fieldOptions = options.filter((opt) => {
												// allow current selection
												if (opt.value === mapping[key]) return true;

												// prevent duplicate
												if (selectedValues.includes(opt.value)) return false;

												// strict type match
												return opt.fieldType === type;
											});

											return (
												<div
													key={key}
													className="flex flex-col sm:flex-row gap-1.5 sm:gap-4 items-start py-2"
												>
													{/* LEFT SIDE */}
													<div className="inline-flex flex-wrap w-full sm:w-1/2">
														<span className="inline-flex flex-col text-gray-700 dark:text-white text-sm font-medium sm:pt-3">
															{key}
														</span>

														{value && (
															<span className="block w-full text-sm text-gray-500 break-all mt-1">
																Eg: {value}
															</span>
														)}

														<span className="block w-full text-xs text-gray-400 mt-1">
															Type: {type}
														</span>
													</div>

													{/* RIGHT SIDE */}
													<div className="inline-flex w-full sm:w-1/2">
														<Select
															value={mapping[key] || ""}
															onChange={(e) => handleSelect(key, e.target.value)}
															size="small"
															displayEmpty
															className="field c-select"
															MenuProps={{
																PaperProps: {
																	style: {
																		maxHeight: 200,
																	},
																},
															}}
														>
															<MenuItem value="" className="c-select-option">
																Select Field
															</MenuItem>
															{fieldOptions.map((opt) => (
																<MenuItem
																	key={opt.value}
																	value={opt.value}
																	className="c-select-option"
																>
																	{opt.label}
																	<svg
																		xmlns="http://www.w3.org/2000/svg"
																		fill="none"
																		viewBox="0 0 24 24"
																		strokeWidth={2.5}
																		stroke="currentColor"
																		className="tick"
																	>
																		<path
																			strokeLinecap="round"
																			strokeLinejoin="round"
																			d="M5 13l4 4L19 7"
																		/>
																	</svg>
																</MenuItem>
															))}
															<MenuItem className="c-select-option !sticky bottom-0 z-1 !bg-white dark:!bg-gray-900 !p-0 !border-t !border-t-[#E9EAEB] dark:!border-t-gray-600">
																<span
																	className="flex items-center gap-2 text-[var(--brand-600)] dark:text-[var(--brand-500)] text-[16px] leading-[24px] font-normal px-3 py-2.5 w-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300"
																	onClick={() => setShowAddFieldForm((prev) => !prev)}
																>
																	<CirclePlus
																		size={20}
																		className="text-gray-400 dark:text-gray-500"
																	/>{" "}
																	Create New Field
																</span>
															</MenuItem>
														</Select>
													</div>
												</div>
											);
										})
									) : (
										<p className="text-center text-gray-600 dark:text-gray-300 py-4">
											No example fields available to map.
										</p>
									)}
								</div>
							</div>
						)}
					</>
				)}

				{!showAddFieldForm && (
					<>
						{errorMsg && <div className="text-red-500 text-sm text-center mb-2">{errorMsg}</div>}
						<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end mt-4">
							<button className="site-btn border-btn gray v2" onClick={onClose}>
								Cancel
							</button>
							<button
								type="button"
								className="site-btn"
								onClick={handleSubmitClick}
								disabled={isLoading || aiFields.length === 0 || saveLoading}
							>
								{saveLoading ? "Saving..." : "Apply Filter"}
							</button>
						</div>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default MapCrmModal3;
