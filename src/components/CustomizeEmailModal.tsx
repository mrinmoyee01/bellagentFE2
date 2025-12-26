import { useEffect, useMemo, useState } from "react";
import {
	Box,
	Dialog,
	DialogContent,
	DialogTitle,
	FormControl,
	MenuItem,
	Select,
	type SelectChangeEvent,
	Typography,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import ImageIcon from "@mui/icons-material/Image";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { toast } from "react-toastify";

import RichTextEditor from "@/components/ui/RichTextEditor";
import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";

type ThemeOption = {
	id: string;
	label: string;
	accent: string;
	panelBg: string;
	text: string;
	subText: string;
	border: string;
	dark?: boolean;
};

export type EmailAppearancePayload = {
	theme: string;
	logoUrl: string | null;
	bannerUrl: string | null;
	footerHtml: string;
};

type CustomizeEmailModalProps = {
	open: boolean;
	onClose: () => void;
	onSubmit: (payload: EmailAppearancePayload) => Promise<void> | void;
	initialData?: Partial<EmailAppearancePayload>;
};

type ImageUploadFieldProps = {
	id: string;
	label: string;
	previewUrl?: string | null;
	onFileChange: (file: File | null) => void;
	error?: string;
	disabled?: boolean;
	accent: string;
	background: string;
	dark?: boolean;
};

const THEME_OPTIONS: ThemeOption[] = [
	{
		id: "default",
		label: "Purple (Default)",
		accent: "#e8e3ff",
		panelBg: "#f9fafb",
		text: "#1f2937",
		subText: "#4b5563",
		border: "#e5e7eb",
	},
	{
		id: "yellow",
		label: "Yellow",
		accent: "#ffeec2",
		panelBg: "#fffcf3",
		text: "#1f2937",
		subText: "#4b5563",
		border: "#f3e8a6",
	},
	{
		id: "green",
		label: "Green",
		accent: "#d8f6e7",
		panelBg: "#f7fffa",
		text: "#0f172a",
		subText: "#1f2937",
		border: "#bdebd2",
	},
	{
		id: "blue",
		label: "Blue",
		accent: "#e0f1ff",
		panelBg: "#f5fbff",
		text: "#0f172a",
		subText: "#1f2937",
		border: "#cce7ff",
	},
	{
		id: "pink",
		label: "Pink",
		accent: "#fde4f2",
		panelBg: "#fff7fb",
		text: "#111827",
		subText: "#374151",
		border: "#f3c9e4",
	},
	{
		id: "dark",
		label: "Dark mode",
		accent: "#1f2937",
		panelBg: "#0d121b",
		text: "#f8fafc",
		subText: "#cbd5e1",
		border: "#334155",
		dark: true,
	},
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const DEFAULT_FOOTER_HTML = '<p style="margin:0;font-weight:600;">Footer Section</p>';

const sanitizeHtml = (html: string) => {
	const parser = new DOMParser();
	const doc = parser.parseFromString(html, "text/html");
	doc.querySelectorAll("script,style").forEach((node) => node.remove());
	return doc.body.innerHTML;
};

const ImageUploadField = ({
	id,
	label,
	onFileChange,
	previewUrl,
	error,
	disabled,
	accent,
	background,
	dark,
}: ImageUploadFieldProps) => {
	const textColor = dark ? "#f8fafc" : "#111827";
	return (
		<div className="flex flex-col gap-2">
			<label htmlFor={id} className="sr-only">
				{label}
			</label>
			<button
				type="button"
				className="w-full rounded-md border"
				style={{
					borderColor: dark ? "#334155" : "#e5e7eb",
					backgroundColor: background,
					overflow: "hidden",
				}}
				onClick={() => {
					if (disabled) return;
					const input = document.getElementById(id) as HTMLInputElement | null;
					input?.click();
				}}
				aria-label={label}
			>
				<div className="flex items-center justify-center py-8 px-4">
					{previewUrl ? (
						<img
							src={previewUrl}
							alt={label}
							className="max-h-40 object-contain"
							style={{ maxWidth: "100%" }}
						/>
					) : (
						<div className="flex flex-col items-center gap-2 text-center" style={{ color: textColor }}>
							<Box
								sx={{
									width: 64,
									height: 64,
									borderRadius: "12px",
									backgroundColor: accent,
									display: "grid",
									placeItems: "center",
									color: textColor,
									border: `1px dashed ${dark ? "#475569" : "#cbd5e1"}`,
								}}
							>
								<ImageIcon fontSize="large" />
							</Box>
							<span className="font-semibold">{label}</span>
							<span className="text-sm text-gray-500">{dark ? "PNG, JPG" : "PNG or JPG"}</span>
						</div>
					)}
				</div>
			</button>
			<input
				id={id}
				type="file"
				accept="image/*"
				onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
				className="hidden"
				disabled={disabled}
			/>
			{error ? (
				<div className="flex items-center gap-1 text-sm text-red-600">
					<WarningAmberIcon fontSize="small" /> {error}
				</div>
			) : null}
		</div>
	);
};

const ThemeSwatch = ({ theme }: { theme: ThemeOption }) => (
	<div className="flex items-center gap-3">
		<span
			style={{
				display: "inline-block",
				width: 18,
				height: 18,
				borderRadius: "50%",
				background: theme.accent,
				border: theme.dark ? "1px solid #1f2937" : undefined,
			}}
		/>
		<span>{theme.label}</span>
	</div>
);

export default function CustomizeEmailModal({ open, onClose, onSubmit, initialData }: CustomizeEmailModalProps) {
	const [selectedTheme, setSelectedTheme] = useState<string>(initialData?.theme || "default");
	const [logoFile, setLogoFile] = useState<File | null>(null);
	const [bannerFile, setBannerFile] = useState<File | null>(null);
	const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(initialData?.logoUrl ?? null);
	const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string | null>(initialData?.bannerUrl ?? null);
	const [footerHtml, setFooterHtml] = useState<string>(initialData?.footerHtml || DEFAULT_FOOTER_HTML);
	const [saving, setSaving] = useState(false);
	const [logoError, setLogoError] = useState<string>("");
	const [bannerError, setBannerError] = useState<string>("");
	const [uploadError, setUploadError] = useState<string>("");
	const [logoRemoteUrl, setLogoRemoteUrl] = useState<string | null>(initialData?.logoUrl ?? null);
	const [bannerRemoteUrl, setBannerRemoteUrl] = useState<string | null>(initialData?.bannerUrl ?? null);

	const [getUploadUrl] = useGetPresignedS3UrlMutation();

	useEffect(() => {
		if (!open) {
			return;
		}
		// Reset on reopen with latest initial data
		setSelectedTheme(initialData?.theme || "default");
		setLogoPreviewUrl(initialData?.logoUrl ?? null);
		setBannerPreviewUrl(initialData?.bannerUrl ?? null);
		setFooterHtml(initialData?.footerHtml || DEFAULT_FOOTER_HTML);
		setLogoFile(null);
		setBannerFile(null);
		setLogoRemoteUrl(initialData?.logoUrl ?? null);
		setBannerRemoteUrl(initialData?.bannerUrl ?? null);
		setLogoError("");
		setBannerError("");
		setUploadError("");
	}, [open, initialData]);

	useEffect(() => {
		return () => {
			if (logoPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(logoPreviewUrl);
			if (bannerPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(bannerPreviewUrl);
		};
	}, [logoPreviewUrl, bannerPreviewUrl]);

	const theme = useMemo(
		() => THEME_OPTIONS.find((item) => item.id === selectedTheme) ?? THEME_OPTIONS[0],
		[selectedTheme]
	);
	const isDark = !!theme.dark;

	const handleThemeChange = (event: SelectChangeEvent<string>) => {
		setSelectedTheme(event.target.value as string);
	};

	const validateAndSetFile = (file: File | null, setter: (f: File | null) => void, setError: (m: string) => void) => {
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			setError("Please choose an image file.");
			return;
		}
		if (file.size > MAX_IMAGE_SIZE) {
			setError("Image must be under 5MB.");
			return;
		}
		setError("");
		setter(file);
		const previewUrl = URL.createObjectURL(file);
		if (setter === setLogoFile) {
			if (logoPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(logoPreviewUrl);
			setLogoPreviewUrl(previewUrl);
		} else {
			if (bannerPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(bannerPreviewUrl);
			setBannerPreviewUrl(previewUrl);
		}
	};

	const uploadToS3 = async (file: File): Promise<string> => {
		const fileNameWithoutExt = file.name.replace(/\.[^.]+$/, "");
		const ext = file.name.split(".").pop() || "png";
		const {
			data: { presignedUrl, publicUrl },
		} = await getUploadUrl({
			filename_frontend: fileNameWithoutExt,
			extension: ext,
		}).unwrap();

		const putRes = await fetch(presignedUrl, {
			method: "PUT",
			headers: { "Content-Type": file.type },
			body: file,
		});
		if (!putRes.ok) {
			throw new Error("Upload failed");
		}
		return publicUrl;
	};

	const handleUseDefault = () => {
		if (logoPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(logoPreviewUrl);
		if (bannerPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(bannerPreviewUrl);
		setSelectedTheme("default");
		setLogoFile(null);
		setBannerFile(null);
		setLogoPreviewUrl(null);
		setBannerPreviewUrl(null);
		setFooterHtml(DEFAULT_FOOTER_HTML);
		setLogoRemoteUrl(null);
		setBannerRemoteUrl(null);
		setLogoError("");
		setBannerError("");
		setUploadError("");
	};

	const handleSave = async () => {
		setSaving(true);
		setUploadError("");
		try {
			let finalLogoUrl = logoRemoteUrl;
			let finalBannerUrl = bannerRemoteUrl;

			if (logoFile) {
				finalLogoUrl = await uploadToS3(logoFile);
				setLogoRemoteUrl(finalLogoUrl);
			}
			if (bannerFile) {
				finalBannerUrl = await uploadToS3(bannerFile);
				setBannerRemoteUrl(finalBannerUrl);
			}

			const payload: EmailAppearancePayload = {
				theme: selectedTheme,
				logoUrl: finalLogoUrl ?? null,
				bannerUrl: finalBannerUrl ?? null,
				footerHtml: sanitizeHtml(footerHtml || DEFAULT_FOOTER_HTML),
			};

			await onSubmit(payload);
			onClose();
		} catch (err) {
			const message = err instanceof Error ? err.message : "Failed to save theme.";
			setUploadError(message);
			toast.error(message);
		} finally {
			setSaving(false);
		}
	};

	const previewTextColor = isDark ? "#f8fafc" : theme.text;
	const previewSubTextColor = isDark ? "#cbd5e1" : theme.subText;

	return (
		<Dialog
			open={open}
			onClose={onClose}
			aria-labelledby="customize-email-modal-title"
			PaperProps={{ sx: { width: "100%", maxWidth: "1040px", borderRadius: "12px" } }}
		>
			<DialogTitle id="customize-email-modal-title">Customize Email Appearance</DialogTitle>
			<DialogContent sx={{ pb: 3 }}>
				<Typography sx={{ color: "text.secondary", mb: 2 }}>
					Choose a theme to match your brand. Pick from preset colors or switch to dark mode and preview how
					your Email will look in real time.
				</Typography>

				<FormControl fullWidth sx={{ mb: 3 }}>
					<Select
						value={selectedTheme}
						onChange={handleThemeChange}
						displayEmpty
						renderValue={(value) => {
							const option = THEME_OPTIONS.find((item) => item.id === value) ?? THEME_OPTIONS[0];
							return option.id === "default" ? "Default theme" : option.label;
						}}
						MenuProps={{ PaperProps: { sx: { maxHeight: 360 } } }}
					>
						{THEME_OPTIONS.map((option) => (
							<MenuItem key={option.id} value={option.id}>
								<ThemeSwatch theme={option} />
								{selectedTheme === option.id && (
									<CheckIcon fontSize="small" sx={{ ml: "auto" }} color="primary" />
								)}
							</MenuItem>
						))}
					</Select>
				</FormControl>

				<div
					className="rounded-xl border"
					style={{
						borderColor: theme.border,
						backgroundColor: theme.panelBg,
					}}
				>
					<div className="p-6">
						<div className="flex flex-col gap-4">
							<ImageUploadField
								id="company-logo-upload"
								label="Company Logo"
								previewUrl={logoPreviewUrl}
								onFileChange={(file) => validateAndSetFile(file, setLogoFile, setLogoError)}
								error={logoError}
								disabled={saving}
								accent={theme.accent}
								background={theme.accent}
								dark={isDark}
							/>

							<ImageUploadField
								id="banner-upload"
								label="Banner / main image"
								previewUrl={bannerPreviewUrl}
								onFileChange={(file) => validateAndSetFile(file, setBannerFile, setBannerError)}
								error={bannerError}
								disabled={saving}
								accent={theme.border}
								background={isDark ? "#1f2937" : "#e5e7eb"}
								dark={isDark}
							/>

							<div className="text-center mt-4">
								<h3 className="text-xl font-semibold mb-3" style={{ color: previewTextColor }}>
									Introduce Your Concept
								</h3>
								<div className="space-y-2 font-semibold" style={{ color: previewTextColor }}>
									<p>What’s your role at your organization?</p>
									<p>How many people are on your team?</p>
									<p>Do you have a budget set aside for this project?</p>
								</div>
							</div>

							<div
								className="rounded-md p-5 text-center"
								style={{
									backgroundColor: theme.accent,
									color: previewTextColor,
								}}
							>
								<div
									style={{
										color: previewTextColor,
										fontWeight: 600,
									}}
									dangerouslySetInnerHTML={{
										__html: footerHtml?.trim() ? sanitizeHtml(footerHtml) : DEFAULT_FOOTER_HTML,
									}}
								/>
							</div>
						</div>
					</div>
				</div>

				<div className="mt-6">
					<Typography variant="subtitle1" sx={{ mb: 1, color: previewSubTextColor }}>
						Footer content
					</Typography>
					<RichTextEditor value={footerHtml} onChange={setFooterHtml} minHeight={180} />
				</div>

				{uploadError ? (
					<div className="mt-3 flex items-center gap-2 text-sm text-red-600">
						<WarningAmberIcon fontSize="small" /> {uploadError}
					</div>
				) : null}

				<div className="flex flex-wrap justify-end gap-3 mt-4">
					<button
						type="button"
						className="site-btn border-btn gray v2"
						onClick={handleUseDefault}
						disabled={saving}
					>
						Use default
					</button>
					<button type="button" className="site-btn" onClick={handleSave} disabled={saving}>
						{saving ? "Saving..." : "Save theme"}
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
