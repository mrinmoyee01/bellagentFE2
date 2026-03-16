import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon, AlertCircle } from "lucide-react";
import {
	Box,
	//   Button,
	Typography,
	Paper,
	Alert,
	CircularProgress,
	IconButton,
} from "@mui/material";

import { resizeImage, getImageDimensions } from "@/utils/imageUtils";

interface ImageUploaderProps {
	label: string;
	value: string;
	onChange: (url: string, errorMsg?: string) => void;
	helperText?: string;
	error?: string;
	maxSizeMB?: number;
	acceptedFormats?: string[];
	disabled?: boolean;
	autoResize?: boolean;
	maxWidth?: number;
	maxHeight?: number;
	quality?: number;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
	label,
	value,
	onChange,
	helperText,
	error,
	maxSizeMB = 5,
	acceptedFormats = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"],
	disabled = false,
	autoResize = true,
	maxWidth = 1200,
	maxHeight = 800,
	quality = 0.8,
}) => {
	const [isUploading, setIsUploading] = useState(false);
	const [uploadError, setUploadError] = useState<string>("");
	const fileInputRef = useRef<HTMLInputElement>(null);

	/** ✅ File validation (size + format check) */
	const validateFile = (file: File): string | null => {
		// Check file type
		if (!acceptedFormats.includes(file.type)) {
			return `Only ${acceptedFormats.map((f) => f.split("/")[1].toUpperCase()).join(", ")} formats are allowed`;
		}

		// Check file size
		const fileSizeMB = file.size / (1024 * 1024);
		if (fileSizeMB > maxSizeMB) {
			return `File size must be less than ${maxSizeMB} MB (current: ${fileSizeMB.toFixed(1)} MB)`;
		}

		return null;
	};

	/** ✅ Handle file selection */
	const handleFileSelect = async (file: File) => {
		const validationError = validateFile(file);
		if (validationError) {
			setUploadError(validationError);
			onChange("", validationError);
			return;
		}

		setIsUploading(true);
		setUploadError("");

		try {
			let result: string;

			const isSvgLessThan1MB = file.type === "image/svg+xml" && file.size < 1024 * 1024;

			if (autoResize && !isSvgLessThan1MB) {
				await getImageDimensions(file);

				// Resize and compress the image
				result = await resizeImage(file, {
					maxWidth,
					maxHeight,
					quality,
					format: file.type.includes("png") ? "png" : "jpeg",
				});
			} else {
				// Convert file to base64
				const reader = new FileReader();
				result = await new Promise((resolve, reject) => {
					reader.onload = () => resolve(reader.result as string);
					reader.onerror = () => reject(new Error("Failed to read file"));
					reader.readAsDataURL(file);
				});
			}

			onChange(result); // ✅ send back valid image
			setIsUploading(false);
		} catch (err) {
			console.error("Image processing error:", err);
			setUploadError("Failed to process the selected image");
			onChange("", "Failed to process the selected image");
			setIsUploading(false);
		}
	};

	/** ✅ Drag & Drop */
	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		if (disabled || isUploading) return;

		const files = Array.from(e.dataTransfer.files);
		if (files.length > 0) {
			handleFileSelect(files[0]);
		}
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
	};

	/** ✅ Input change */
	const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		if (files && files.length > 0) {
			handleFileSelect(files[0]);
		}
	};

	const handleRemoveImage = () => {
		onChange("");
		setUploadError("");
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const formatLabelMap: Record<string, string> = {
		"image/jpeg": "JPEG",
		"image/jpg": "JPG",
		"image/png": "PNG",
		"image/webp": "WEBP",
		"image/svg+xml": "SVG",
	};

	const displayError = error || uploadError;

	return (
		<div>
			<Typography variant="subtitle2" fontWeight={600} sx={{ color: "var(--foreground)", mb: 1 }}>
				{label}
			</Typography>

			{/* Upload Area */}
			{!value ? (
				<Paper
					elevation={0}
					onDrop={handleDrop}
					onDragOver={handleDragOver}
					sx={{
						border: displayError ? "2px dashed #DC2626" : "2px dashed var(--gray-300)",
						borderRadius: "8px",
						p: 3,
						textAlign: "center",
						cursor: disabled || isUploading ? "not-allowed" : "pointer",
						backgroundColor: disabled ? "var(--gray-50)" : "transparent",
						transition: "all 0.2s ease-in-out",
					}}
					className="hover:!bg-gray-100 dark:hover:!bg-gray-800/60"
					onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
				>
					<input
						ref={fileInputRef}
						type="file"
						accept={acceptedFormats.join(",")}
						onChange={handleFileInputChange}
						style={{ display: "none" }}
						disabled={disabled || isUploading}
					/>

					{isUploading ? (
						<Box>
							<CircularProgress size={24} sx={{ color: "var(--brand-600)", mb: 2 }} />
							<Typography variant="body2" className="!text-gray-600 dark:!text-gray-200">
								Uploading image...
							</Typography>
						</Box>
					) : (
						<Box>
							<Upload className="w-8 h-8 text-[var(--gray-400)] mx-auto mb-2" />
							<Typography variant="body1" fontWeight={500} className="!text-gray-600 dark:!text-gray-200">
								Drop an image here or click to browse
							</Typography>
							<Typography variant="caption" sx={{ color: "var(--gray-500)" }}>
								{acceptedFormats.map((format) => formatLabelMap[format] ?? format).join(", ")} up to{" "}
								{maxSizeMB}MB
							</Typography>
						</Box>
					)}
				</Paper>
			) : (
				/* Image Preview */
				<Paper
					elevation={0}
					sx={{
						border: "1px solid var(--gray-200)",
						borderRadius: "8px",
						p: 2,
						position: "relative",
					}}
				>
					<Box sx={{ position: "relative", display: "inline-block", width: "100%" }}>
						<img
							src={value}
							alt="Preview"
							style={{
								width: "100%",
								maxHeight: "200px",
								objectFit: "cover",
								borderRadius: "6px",
							}}
							onError={(e) => {
								const target = e.target as HTMLImageElement;
								target.style.display = "none";
							}}
						/>
						<IconButton
							onClick={handleRemoveImage}
							sx={{
								position: "absolute",
								top: 8,
								right: 8,
								backgroundColor: "rgba(255, 255, 255, 0.9)",
								"&:hover": { backgroundColor: "rgba(255, 255, 255, 1)" },
								width: 32,
								height: 32,
							}}
							disabled={disabled}
						>
							<X className="w-4 h-4 text-gray-600" />
						</IconButton>
					</Box>

					<Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1 }}>
						<ImageIcon className="w-4 h-4 text-[var(--gray-500)]" />
						<Typography variant="body2" sx={{ color: "var(--gray-600)", flexGrow: 1 }}>
							Image uploaded successfully
						</Typography>
						{/* <Button
              size="small"
              onClick={() => fileInputRef.current?.click()}
              sx={{
                color: "var(--brand-600)",
                textTransform: "none",
                fontSize: "0.75rem",
              }}
              disabled={disabled || isUploading}
            >
              Change
            </Button> */}
					</Box>
				</Paper>
			)}

			{/* Helper Text */}
			{helperText && !displayError && (
				<Typography variant="caption" sx={{ color: "var(--gray-500)", mt: 1, display: "block" }}>
					{helperText}
				</Typography>
			)}

			{/* Error Display */}
			{displayError && (
				<Alert
					severity="error"
					icon={<AlertCircle className="w-4 h-4" />}
					sx={{
						mt: 1,
						backgroundColor: "rgba(239, 68, 68, 0.1)",
						color: "#DC2626",
						border: "1px solid rgba(239, 68, 68, 0.2)",
						borderRadius: "6px",
						"& .MuiAlert-icon": { color: "#DC2626" },
					}}
				>
					{displayError}
				</Alert>
			)}
		</div>
	);
};

export default ImageUploader;
