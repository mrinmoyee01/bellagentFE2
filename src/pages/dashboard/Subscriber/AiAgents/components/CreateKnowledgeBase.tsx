import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState, type FC } from "react";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";
import { supportedFileTypes } from "@/types/aiAgentTypes";

interface ModalResponse {
    link: string;
    prompt: string;
}

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (resp: ModalResponse) => void;
    initialData?: { link: string; prompt: string };
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const getExtension = (fileName: string) => {
    return fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 1).toLowerCase();
};

const uploadSchema = z.object({
    file: z
        .any()
        .refine((files: FileList) => files?.length === 1, "File is required")
        .refine((files: FileList) => {
            const file = files[0];
            if (!file) return false;
            const extension = getExtension(file.name);
            return supportedFileTypes.includes(extension as any);
        }, `Supported file types are: ${supportedFileTypes.join(", ")}`)
        .refine((files: FileList) => {
            const file = files[0];
            return file && file.size <= MAX_FILE_SIZE;
        }, "Max file size is 5MB"),
    prompt: z.string(),
    // autoClean: z.boolean(),
    // type: z.enum(['Person Profile', 'Business Profile']),
});
type FormValues = z.infer<typeof uploadSchema>;

const CreateKnowledgeBase: FC<ModalProps> = ({ open, onClose, onSubmit, initialData }) => {
    const [getPresignedUrl] = useGetPresignedS3UrlMutation();
    const [uploading, setUploading] = useState(false);
    const isEdit = location.pathname.includes("/edit");

    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(uploadSchema),
        mode: "onSubmit",
        defaultValues: {
            prompt: initialData?.prompt ?? "",
        },
    });


    /**
     * Build a user-friendly filename from an S3-style URL.
     * Heuristic:
     *  - Decode URL
     *  - If the actual file name looks like an opaque id (timestamps/uuids),
     *    use the parent folder name + extension as the display name.
     *  - Otherwise use the file name itself.
     */
    const getUserFriendlyName = (link?: string) => {
        if (!link) return "";
        const safeDecode = (s: string) => {
            try { return decodeURIComponent(s); } catch { return s; }
        };
        // Strip query/hash
        const cleaned = (link.split("?")[0] || "").split("#")[0] || "";
        let path = cleaned;
        try {
            const u = new URL(cleaned);
            path = u.pathname || cleaned;
        } catch {
            // not a full URL, keep cleaned as-is
        }
        const segments = path.split("/").filter(Boolean).map(safeDecode);
        if (!segments.length) return "";
        const file = segments[segments.length - 1] || "";
        const parent = segments.length > 1 ? segments[segments.length - 2] : "";
        const extMatch = file.match(/(\.[A-Za-z0-9]+)$/);
        const ext = extMatch ? extMatch[1] : "";
        const fileBase = file.replace(/\.[^/.]+$/, "");

        // Opaque if: long digits with optional -/_ parts OR long hex/uuidy string
        const opaqueByDigits = /^\d{8,}([_-]\d+)*$/.test(fileBase);
        const opaqueByHexish = /^[0-9a-fA-F-]{16,}$/.test(fileBase);
        const isOpaque = opaqueByDigits || opaqueByHexish;

        // Prefer a readable parent if file looks opaque and parent exists
        if (isOpaque && parent) {
            return `${parent}${ext}`;
        }
        return file || parent || "";
    };


    // Show current/previous file name when the modal opens or on edit/refresh
    const existingFileName = useMemo(() => getUserFriendlyName(initialData?.link), [initialData?.link]);

    // If user selects a new file, prefer that name; otherwise show existing file name
    const watchedFiles = watch("file") as unknown as FileList | undefined;
    const selectedFileName = watchedFiles?.[0]?.name || "";
    const displayedFileName = selectedFileName || existingFileName;

    // When opening/reopening the modal or when initialData changes, reset form,
    // and clear the file field so we can display the persisted (existing) name.
    useEffect(() => {
        if (open) {
            reset({
                prompt: initialData?.prompt ?? "",
                // react-hook-form can't hold a FileList as default; keep it empty to rely on existingFileName
                // @ts-expect-error: we intentionally clear the uncontrolled file input
                file: undefined,
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, initialData?.prompt, initialData?.link]);


    const onFormSubmit = handleSubmit(async (data) => {
        setUploading(true);
        try {
            // extract the selected file
            const file = data.file[0];
            if (file) {
                const filename = file.name.replace(/\.[^.]+$/, "");
                const ext = file.name.split(".").pop()!;

                // 4a. get presigned URL
                const res = await getPresignedUrl({ filename_frontend: filename, extension: ext }).unwrap();
                const { presignedUrl, publicUrl } = res.data;

                // 4b. upload to S3 via PUT
                await fetch(presignedUrl, {
                    method: "PUT",
                    headers: { "Content-Type": file.type },
                    body: file,
                });

                const response: ModalResponse = {
                    link: publicUrl,
                    prompt: data.prompt,
                };

                onSubmit(response);
            }
        } catch (err) {
            console.error("Upload error", err);
        } finally {
            setUploading(false);
        }
    });

    useEffect(() => {
        reset({ prompt: initialData?.prompt ?? "" });
    }, [initialData, reset]);


    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: "100%",
                    maxWidth: "598px",
                    borderRadius: "10px",
                },
            }}
        >
            <DialogTitle>Create Knowlwdge Base</DialogTitle>
            <DialogContent>
                <form onSubmit={onFormSubmit} noValidate>
                    <div className="mb-4">
                        <label
                            htmlFor=""
                            className="flex justify-center items-center min-h-32 rounded rounded-[10px] overflow-hidden cursor-pointer border-2 border-brand-600 border-dashed relative w-full transition duration-300"
                        >
                            <input
                                type="file"
                                // accept=".xls,.xlsx"
                                accept={supportedFileTypes.join(",")}
                                {...register("file")}
                                disabled={isSubmitting || uploading || isEdit}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="flex flex-col items-center">
                                <span className="inline-flex justify-center items-center w-11.5 h-11.5 flex items-center justify-center pointer-events-none bg-brand-600 rounded-full">
                                    <img src="/images/icons/upload-file-icon.svg" alt="" className="w-6 h-auto" />
                                </span>
                                <span className="text-sm text-gray-600 dark:text-gray-200 font-semibold mt-3">Upload Document</span>
                                <span className="text-[9px] text-gray-500 dark:text-gray-200 font-normal mt-1">(Maximum up to 5MB)</span>
                            </div>
                        </label>
                        {errors?.file && typeof errors.file.message === "string" && (
                            <p className="text-red-500 text-sm mt-1">{errors?.file?.message}</p>
                        )}
                        {displayedFileName && (
                            <p className="text-gray-700 dark:text-gray-200 text-xs mt-1.5">
                                {" "}
                                Selected file: <strong>{displayedFileName}</strong>{" "}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Instruction</label>
                    </div>
                    <div className="mb-4">
                        <textarea
                            placeholder="Type..."
                            className="w-full h-54 px-4 py-2 pr-10 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-500 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                            {...register("prompt")}
                            disabled={isSubmitting || uploading || isEdit}
                        ></textarea>
                        {errors.prompt && <p className="text-red-500 text-sm mt-1">{errors.prompt.message}</p>}
                    </div>
                    <div className="flex gap-4 items-center">
                        <div className="w-1/2">
                            <button
                                type="button"
                                className="text-gray-600 dark:text-gray-200 hover:text-[var(--error-500)] text-sm font-semibold cursor-pointer"
                                onClick={onClose}
                                disabled={isSubmitting || uploading}
                            >
                                Cancel
                            </button>
                        </div>
                        <div className="w-1/2">
                            <button
                                type="submit"
                                className="w-full max-w-73 py-2 px-4 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] font-medium transition duration-300 cursor-pointer outline-none"
                                disabled={isSubmitting || uploading || isEdit}
                            >
                                {uploading ? "Processing…" : "Next"}
                            </button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default CreateKnowledgeBase;
