import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, type FC } from "react";

import { CustomTextArea } from "@/components";

const linkSchema = z.object({
    link: z.string().url("Please enter a valid URL (e.g. https://…)"),
    note: z.string().min(1, "Note is required"),
});
type LinkForm = z.infer<typeof linkSchema>;

export interface QualifiedDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: LinkForm) => void;
    initialData?: LinkForm | null;
}

export const QualifiedDialog: FC<QualifiedDialogProps> = ({ onClose, onSubmit, open, initialData }) => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<LinkForm>({
        resolver: zodResolver(linkSchema),
        mode: "onChange",
        defaultValues: initialData || { link: "", note: "" },
    });

    const submit = (data: LinkForm) => {
        onSubmit(data);
        onClose();
    };

    useEffect(() => {
        if (open && initialData) {
            reset(initialData);
        }
    }, [open, initialData, reset]);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: "100%",
                    maxWidth: "506px",
                    borderRadius: "10px",
                },
            }}>
            <DialogTitle>Qualified lead conversion</DialogTitle>
            <DialogContent>
                <form onSubmit={handleSubmit(submit)} noValidate>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-700 dark:text-white font-medium mb-1">Link</label>
                        <div>
                            <input
                                {...register("link")}
                                type="text"
                                placeholder="https://calendly/dummylink.com"
                                className="w-full h-11 px-4 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-white dark:bg-[var(--dark-background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        {errors.link?.message && <p className="text-red-500 text-sm mt-1">{errors.link?.message}</p>}
                    </div>
                    <div className="mb-4">
                        <CustomTextArea label="Note" errMsg={errors.note?.message} {...register("note")} />
                    </div>
                    <button
                        type="submit"
                        // disabled={!isValid}
                        className="w-full py-2 min-h-11 bg-brand-600 hover:bg-brand-400 text-white font-semibold rounded-[8px] font-medium transition cursor-pointer outline-none">
                        Submit
                    </button>
                </form>
            </DialogContent>
        </Dialog>
    );
};
