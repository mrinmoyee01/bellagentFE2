import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { FC } from "react";

interface ModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (resp: { link: string; prompt: string }) => void;
}

// Strict URL validation regex
const strictUrlRegex = new RegExp(
	[
		"^",
		"(?:",
		"(?:(?:https?:\\/\\/|ftp:\\/\\/)",
		"(?:localhost|\\d{1,3}(?:\\.\\d{1,3}){3}|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,})",
		"(?::\\d+)?",
		"(?:[/?#][^\\s]*)?",
		")",
		"|",
		"(?:localhost(?::\\d+)?|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,})",
		"(?:[/?#][^\\s]*)?",
		")",
		"$",
	].join(""),
	"i"
);

function isValidUrlStrict(input: string): boolean {
	return strictUrlRegex.test(input.trim());
}

const pasteSchema = z.object({
	link: z.string().min(1, "Link is required").refine(isValidUrlStrict, "Enter a valid URL"),
	prompt: z.string(),
});

type FormValues = z.infer<typeof pasteSchema>;

const DEFAULT_PROMPT = ``;

export const PasteLinkModal: FC<ModalProps> = ({ open, onClose, onSubmit }) => {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<FormValues>({
		resolver: zodResolver(pasteSchema),
		defaultValues: {
			link: "",
			prompt: DEFAULT_PROMPT,
		},
	});

	const onFormSubmit = handleSubmit((data) => {
		onSubmit({
			link: data.link,
			prompt: data.prompt,
		});
	});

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
			<DialogTitle className="!text-center">Paste a Link</DialogTitle>
			<DialogContent>
				<form onSubmit={onFormSubmit} noValidate>
					{/* LINK INPUT */}
					<div className="mb-4">
						<label className="block text-sm text-gray-700 mb-1">Paste URL here</label>
						<input {...register("link")} type="text" placeholder="Paste URL here" className="field" />
						{errors.link && <p className="text-red-500 text-sm mt-1">{errors.link.message}</p>}
					</div>

					{/* PROMPT INPUT */}
					<div className="mb-4">
						<label className="block text-sm text-gray-700 mb-1">Instructon</label>
						<textarea
							{...register("prompt")}
							placeholder="Enter a description..."
							className="field"
						></textarea>
					</div>

					<div className="flex gap-4 items-center justify-end">
						<button className="site-btn border-btn gray v2 md" onClick={onClose}>
							Cancel
						</button>

						<button className="site-btn md" type="submit">
							Submit
						</button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};
