import React, { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, Tooltip } from "@mui/material";
import { useForm, Controller, type Resolver, type SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { useGetIndustriesQuery } from "@/store/api/masterDataApi";
import { useGetIndustryDefaultsByIndustryQuery } from "@/store/api/industryDefaultsApi";
import { getUserFriendlyName } from "@/helpers/utils";

// --- helpers for upload normalization ---
const asFirstFile = (files: unknown): File | undefined => {
    if (!files) return undefined;
    if (files instanceof FileList) return files[0] ?? undefined;
    if (Array.isArray(files)) return files.find((f): f is File => f instanceof File);
    const maybe0 = (files as any)[0];
    return maybe0 instanceof File ? maybe0 : undefined;
};
// --- schema ---
const configureAnalyzerSchema = z.object({
    industry: z.string().nonempty("Industry is required"),
    icpQuestions: z.string().nonempty("At least one ICP question is required"),
    icpCriteria: z.string().nonempty("ICP criteria must not be empty"),
    positiveScenarios: z.string().nonempty("Positive scenarios must not be empty"),
    qualificationStatus: z.string().nonempty("Qualification Status must not be empty"),
    negativeScenarios: z.string().nonempty("Negative scenarios must not be empty"),
    knowledgeSource: z.string().nonempty("Knowledge source must not be empty"),
    knowledgeSourceFile: z.string().optional(),
    confidenceThreshold: z.preprocess((val) => {
        if (typeof val === "string") return parseFloat(val);
        return val;
    }, z.number({ invalid_type_error: "Confidence must be a number" }).min(0, "Min is 0").max(100, "Max is 100")),
    upload: z
        .any()
        .optional()
        // normalize to [File] | undefined
        .transform((v) => {
            const f = asFirstFile(v);
            return f ? [f] : undefined;
        })
        .refine((arr) => {
            if (!arr || arr.length === 0) return true;
            const name = arr[0]?.name;
            if (!name) return true; // treat as "no file"
            const ext = name.split(".").pop()?.toLowerCase();
            return ["pdf", "xls", "xlsx", "csv", "doc", "docx", "txt"].includes(ext || "");
        }, "Only PDF, XLS, XLSX, CSV, DOC, DOCX, TXT files are allowed")
        .refine((arr) => {
            if (!arr || arr.length === 0) return true;
            const size = arr[0]?.size;
            if (typeof size !== "number") return true;
            return size <= 5 * 1024 * 1024;
        }, "Max file size is 5MB"),
});
// type FormValues = z.infer<typeof configureAnalyzerSchema>;
type FormValues = Omit<z.infer<typeof configureAnalyzerSchema>, "upload"> & {
    upload?: File[];
};
const resolver: Resolver<FormValues> = zodResolver(configureAnalyzerSchema) as any;
// const resolver = zodResolver(configureAnalyzerSchema) as Resolver<FormValues>;

// --- props ---
export interface ConfigureAnalyzerDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (prompt: string, formData: FormValues) => void | Promise<void>;
    initialData?: FormValues; // allow extra field for URL
}

// --- static text ---
const firstLine =
    "You are a Sales Expert tasked with qualifying inbound sales leads based on the selected industry, Ideal Customer Profile (ICP), positive and negative scenarios, and an additional knowledge source provided to assist with conversation management. Your goal is to engage with the lead, ask 6-8 qualifying questions, and evaluate whether they are a good fit for your product or service.";
const knowledgeSrcTxt =
    "This additional knowledge source will assist with handling the conversation. This knowledge can include product details, industry-specific insights, customer pain points, or any other relevant data that will help Agent to answer any queries raised by the customer.";
const instruction1 = `• First, match the lead's conversation with the Ideal Customer Profile (ICP) criteria — this is the top priority and deciding factor for qualifying the lead.`;
const instruction2 = `• Then, evaluate whether the lead fits any of the positive or negative scenarios based on the conversation.`;
const instruction3 = `• Use both ICP criteria and Positive Negative scenario signals to assign a confidence score from 0 to 100.`;
const instruction4_1 = `• If the confidence score is`;
const instruction4_2 = `or higher, mark the lead as qualified else mark the lead as unqualified.`;
const instruction5 = `• Only Qualified lead will be updated in the CRM.`;

const postConversionEvaluation1_1 = `Provide a qualification status`;
const postConversionEvaluation1_2 = `based on the lead's responses and your evaluation.`;
const postConversionEvaluation2 = `Share the confidence score (0-100) and provide a brief summary explaining the reasoning behind your qualification decision.`;

const ConfigureAnalyzerDialog: React.FC<ConfigureAnalyzerDialogProps> = ({ open, onClose, onSubmit, initialData }) => {
    // local submit spinner (separate from RHF state)
    const [isSubmitting, setIsSubmitting] = useState(false);

    // industries
    const { data: industries = [] } = useGetIndustriesQuery();
    const isEdit = location.pathname.includes("/edit");

    // form
    const { control, handleSubmit, watch, setValue, reset, trigger, formState: { isValid, isSubmitting: formSubmitting }, } =
        useForm<FormValues>({
            resolver,
            mode: "onChange",
            defaultValues: {
                industry: "",
                icpQuestions: "",
                icpCriteria: "",
                positiveScenarios: "",
                negativeScenarios: "",
                knowledgeSource: knowledgeSrcTxt,
                upload: undefined as any,
                confidenceThreshold: 85,
                qualificationStatus: "qualified/unqualified",
            },
        });

    const uploadedFile = watch("upload")?.[0] as File | undefined;
    const selectedIndustryId = watch("industry");

    // defaults for a selected industry
    const { data: defaults, isError: errorDefaults } = useGetIndustryDefaultsByIndustryQuery(selectedIndustryId, {
        skip: !selectedIndustryId,
    });

    useEffect(() => {
        if (!!initialData && isEdit && initialData.industry === selectedIndustryId) return;

        if (!selectedIndustryId || errorDefaults) {
            setValue("icpQuestions", "", { shouldDirty: true, shouldValidate: true });
            setValue("icpCriteria", "", { shouldDirty: true, shouldValidate: true });
            setValue("positiveScenarios", "", { shouldDirty: true, shouldValidate: true });
            setValue("negativeScenarios", "", { shouldDirty: true, shouldValidate: true });
            // trigger relevant fields so isValid recalculates
            trigger(["industry", "icpQuestions", "icpCriteria", "positiveScenarios", "negativeScenarios", "knowledgeSource", "qualificationStatus", "confidenceThreshold"]);
            return;
        }

        if (defaults) {
            setValue("icpQuestions", (defaults.icpQuestions ?? []).join("\n"), { shouldDirty: true, shouldValidate: true });
            setValue("icpCriteria", (defaults.icpProfile ?? []).join("\n"), { shouldDirty: true, shouldValidate: true });
            setValue("positiveScenarios", (defaults.positiveScenarios ?? []).join("\n"), { shouldDirty: true, shouldValidate: true });
            setValue("negativeScenarios", (defaults.negativeScenarios ?? []).join("\n"), { shouldDirty: true, shouldValidate: true });
            trigger(["icpQuestions", "icpCriteria", "positiveScenarios", "negativeScenarios"]);
        }
    }, [selectedIndustryId, defaults, errorDefaults, isEdit, initialData]);


    // when dialog opens with initialData, reset + clear upload
    useEffect(() => {
        if (initialData && open) {
            reset(initialData);
            setValue("upload", undefined as any, { shouldValidate: false, shouldDirty: false });
        }
    }, [initialData, open, reset,]);


    // existing file name from API url
    const existingFileName = useMemo(
        () => getUserFriendlyName((initialData as any)?.knowledgeSourceFile),
        [initialData]
    );

    const displayedFileName = uploadedFile?.name || existingFileName;

    // submit
    const onFormSubmit: SubmitHandler<FormValues> = async (formData) => {
        setIsSubmitting(true);
        try {
            const industryName = industries.find((ind: any) => ind.id === formData.industry)?.name || formData.industry;

            const prompt = `${firstLine}

Industry: 
${industryName}


ICP Questions:
${formData.icpQuestions}


Ideal Customer Profile (ICP): ${formData.icpCriteria}
Positive Scenarios: 
${formData.positiveScenarios}


Negative Scenarios: 
${formData.negativeScenarios}


Knowledge Source: 
${formData.knowledgeSource}


Instructions:
${instruction1}
${instruction2}
${instruction3}
${instruction4_1}  ${formData.confidenceThreshold} ${instruction4_2}
${instruction5}


Post-Conversation Evaluation:
${postConversionEvaluation1_1} ${formData.qualificationStatus} ${postConversionEvaluation1_2}
${postConversionEvaluation2}
`;

            // await onSubmit(prompt, formData);
            const payload: FormValues = { ...formData };
            if (!payload.upload || payload.upload.length === 0) {
                delete (payload as any).upload;
            }
            await onSubmit(prompt, payload);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} PaperProps={{ sx: { width: "100%", maxWidth: 720, borderRadius: 2 } }}>
            <DialogContent>
                <>
                    <div className="flex justify-center pb-4 mb-4 border-b border-gray-300 dark:border-[#BABABA]">
                        <h2 className="text-center text-brand-700 dark:text-text-brand-600 text-[20px] leading-[26px] font-bold">
                            Instruct your Agent
                        </h2>
                    </div>

                    <label htmlFor="prompt" className="block text-sm text-gray-700 dark:text-white font-medium mb-2 mr-3">
                        Prompt:
                    </label>

                    <form onSubmit={handleSubmit(onFormSubmit)} className="border border-gray-300 dark:border-[#BABABA] rounded-md p-4">
                        <div className="max-h-[calc(100vh-320px)] overflow-auto pr-4 -mr-4">
                            {/* Prompt description */}
                            <div className="text-dark dark:text-white text-[15px] leading-[24px] font-semibold mb-8">
                                {firstLine}
                            </div>

                            {/* Industry */}
                            <div className="flex items-center mb-4">
                                <label htmlFor="industry" className="block text-sm text-gray-700 dark:text-white font-medium mb-2 mr-3">
                                    Industry:
                                </label>
                                <Controller
                                    name="industry"
                                    control={control}
                                    render={({ field }) => (
                                        <select
                                            {...field}
                                            disabled={!!isEdit}
                                            id="industry"
                                            className={
                                                "h-8 px-1.5 py-1.5 text-[14px] border rounded-md " +
                                                (isEdit
                                                    ? "bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                                                    : "border-gray-300 dark:border-[#BABABA] bg-white dark:bg-gray-800") +
                                                " text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            }
                                        >
                                            <option value="">Select</option>
                                            {industries.map((ind: any) => (
                                                <option key={ind.id} value={ind.id}>
                                                    {ind.name}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                />
                            </div>

                            {/* ICP Questions */}
                            <div className="flex flex-col mb-4">
                                <label htmlFor="icpQuestions" className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                    ICP Questions:
                                </label>
                                <Controller
                                    name="icpQuestions"
                                    control={control}
                                    render={({ field }) => (
                                        <textarea
                                            {...field}
                                            id="icpQuestions"
                                            rows={3}
                                            placeholder="Question"
                                            className="w-full max-w-full h-30 px-1.5 py-1.5 text-[14px] border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                        />
                                    )}
                                />
                            </div>

                            {/* ICP Criteria */}
                            <div className="flex flex-col mb-4">
                                <label htmlFor="icpCriteria" className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                    Ideal Customer Profile (ICP):
                                </label>
                                <Controller
                                    name="icpCriteria"
                                    control={control}
                                    render={({ field }) => (
                                        <textarea
                                            {...field}
                                            id="icpCriteria"
                                            rows={2}
                                            className="w-full max-w-full h-15 px-1.5 py-1.5 text-[14px] border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                        />
                                    )}
                                />
                            </div>

                            {/* Positive Scenarios */}
                            <div className="flex flex-col mb-4">
                                <label htmlFor="positiveScenarios" className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                    Positive Scenarios:
                                </label>
                                <Controller
                                    name="positiveScenarios"
                                    control={control}
                                    render={({ field }) => (
                                        <textarea
                                            {...field}
                                            id="positiveScenarios"
                                            rows={2}
                                            className="w-full max-w-full h-15 px-1.5 py-1.5 text-[14px] border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                        />
                                    )}
                                />
                            </div>

                            {/* Negative Scenarios */}
                            <div className="flex flex-col mb-4">
                                <label htmlFor="negativeScenarios" className="block text-sm text-gray-700 dark:text-white font-medium mb-2">
                                    Negative Scenarios:
                                </label>
                                <Controller
                                    name="negativeScenarios"
                                    control={control}
                                    render={({ field }) => (
                                        <textarea
                                            {...field}
                                            id="negativeScenarios"
                                            rows={2}
                                            className="w-full max-w-full h-15 px-1.5 py-1.5 text-[14px] border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                        />
                                    )}
                                />
                            </div>

                            {/* Knowledge Source upload */}
                            <div className="flex flex-wrap items-center mb-4">
                                <label htmlFor="upload" className="block text-sm text-gray-700 dark:text-white font-medium mb-2 mr-3">
                                    Knowledge Source:
                                </label>
                                <Controller
                                    name="upload"
                                    control={control}
                                    render={({ field }) =>
                                        !displayedFileName ? (
                                            <>
                                                <Tooltip title="Upload your file" placement="top" arrow>
                                                    <label className="inline-flex gap-1.25 relative overflow-hidden mb-2 text-brand-600 text-sm font-semibold">
                                                        <input
                                                            type="file"
                                                            id="upload"
                                                            accept=".pdf,xls,xlsx,csv,doc,docx,txt"
                                                            onChange={(e) => field.onChange(e.target.files)}
                                                            className="absolute cursor-pointer bottom-0 right-0 w-100 h-100 opacity-0"
                                                        />
                                                        <img src="/images/icons/border-plus-icon.svg" alt="" className="w-5 h-auto" />
                                                    </label>
                                                </Tooltip>
                                                {existingFileName && (
                                                    <span className="inline-flex items-center text-gray-700 dark:text-gray-200 text-sm font-medium mb-2 ml-2">
                                                        <span className="truncate max-w-[22rem]">{existingFileName}</span>
                                                    </span>
                                                )}
                                            </>
                                        ) : (
                                            <span className="inline-flex items-center text-brand-600 dark:text-[var(--brand-400)] text-sm font-medium mb-2">
                                                <span className="truncate max-w-[calc(100%-26px)]">{displayedFileName}</span>
                                                {uploadedFile && (
                                                    <button
                                                        type="button"
                                                        onClick={() => field.onChange(undefined)}
                                                        className="inline-flex justify-center items-center cursor-pointer dark:bg-gray-700 hover:bg-[var(--error-100)]/50 p-1.5 rounded-full ml-1"
                                                    >
                                                        <img src="/images/icons/delete-icon-2.svg" alt="" className="w-4 h-auto" />
                                                    </button>
                                                )}
                                            </span>
                                        )
                                    }
                                />
                            </div>

                            {/* Knowledge Source */}
                            <div className="mb-4 p-4 bg-gray-200/60 dark:bg-gray-600 rounded-[8px]">
                                <h4 className="text-dark dark:text-white text-[18px] leading-[26px] font-semibold">Knowledge Source:</h4>
                                <p className="text-dark dark:text-white text-[14px] leading-[21px] mt-1"> {knowledgeSrcTxt} </p>
                            </div>

                            {/* Instructions block */}
                            <div className="mb-4 p-4 bg-gray-200/60 dark:bg-gray-600 rounded-[8px]">
                                <h4 className="text-dark dark:text-white text-[18px] leading-[26px] font-semibold">Instructions:</h4>
                                <p className="text-dark dark:text-white text-[14px] leading-[21px] mt-1"> {instruction1} </p>
                                <p className="text-dark dark:text-white text-[14px] leading-[21px] mt-1"> {instruction2} </p>
                                <p className="text-dark dark:text-white text-[14px] leading-[21px] mt-1"> {instruction3} </p>
                                <div className="text-dark dark:text-white text-[14px] leading-[21px] mt-1">
                                    {instruction4_1}
                                    <Controller
                                        name="confidenceThreshold"
                                        control={control}
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                type="number"
                                                min={0}
                                                max={100}
                                                step={1}
                                                className="w-15 h-8 px-1.5 py-1.5 text-[14px] border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => field.onChange(e.target.valueAsNumber)}
                                                value={field.value}
                                            />
                                        )}
                                    />
                                    {instruction4_2}
                                </div>
                                <p className="text-dark dark:text-white text-[14px] leading-[21px] mt-1"> {instruction5} </p>
                            </div>

                            {/* Post-Conversation Evaluation */}
                            <div className="mb-4 p-4 bg-gray-200/60 dark:bg-gray-600 rounded-[8px]">
                                <h4 className="text-dark dark:text-white text-[18px] leading-[26px] font-semibold">Post-Conversation Evaluation:</h4>
                                <p className="text-dark dark:text-white text-[14px] leading-[21px] mt-1">
                                    {postConversionEvaluation1_1}
                                    <Controller
                                        name="qualificationStatus"
                                        control={control}
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                id="qualificationStatus"
                                                className="w-15 h-8 px-1.5 py-1.5 text-[14px] border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                style={{ width: "10rem" }}
                                            />
                                        )}
                                    />
                                    {postConversionEvaluation1_2}
                                </p>
                                <p className="text-dark dark:text-white text-[14px] leading-[21px] mt-1"> {postConversionEvaluation2} </p>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="flex items-center justify-center mt-10">
                            <button
                                type="submit"
                                disabled={isSubmitting || !isValid || formSubmitting}
                                className="inline-flex items-center justify-center py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none min-w-25 sm:min-w-50"
                            >
                                {isSubmitting ? "Saving..." : "Save"}
                            </button>
                        </div>
                    </form>
                </>
            </DialogContent>
        </Dialog>
    );
};

export default ConfigureAnalyzerDialog;
