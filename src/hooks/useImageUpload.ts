import { useState, useCallback } from "react";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";

interface UseImageUploadOptions {
	maxSizeInMB?: number;
	onSuccess?: (imageUrl: string) => void;
	onError?: (error: string) => void;
}

interface UseImageUploadReturn {
	uploadImage: (file: File, filename?: string) => Promise<string | null>;
	isUploading: boolean;
	error: string | null;
	clearError: () => void;
}

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const ACCEPTED_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "gif"];

export const useImageUpload = (options: UseImageUploadOptions = {}): UseImageUploadReturn => {
	const { maxSizeInMB = 5, onSuccess, onError } = options;

	const [getPresignedUrl] = useGetPresignedS3UrlMutation();
	const [isUploading, setIsUploading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const getFileExtension = (fileName: string): string => {
		if (!fileName) return "";

		// Extract the basename in case a path was provided
		const parts = fileName.split(/[/\\]/); // handles forward/back slashes
		const baseName = parts[parts.length - 1];

		const lastDot = baseName.lastIndexOf(".");
		// If no dot found (-1) OR dot is first char (0) -> treat as no extension
		if (lastDot <= 0) return "";

		// slice after last dot, ensure lowercase, and strip any accidental leading dots
		return baseName
			.slice(lastDot + 1)
			.toLowerCase()
			.replace(/^\.+/, "");
	};

	const validateFile = (file: File): string | null => {
		// Check file type
		if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
			return `Please select a valid image file. Supported formats: ${ACCEPTED_EXTENSIONS.join(", ")}`;
		}

		// Check file size
		const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
		if (file.size > maxSizeInBytes) {
			return `File size must be less than ${maxSizeInMB}MB. Current size: ${(file.size / 1024 / 1024).toFixed(2)}MB`;
		}

		// Check extension
		const extension = getFileExtension(file.name);
		if (!ACCEPTED_EXTENSIONS.includes(extension)) {
			return `Invalid file extension. Supported extensions: ${ACCEPTED_EXTENSIONS.join(", ")}`;
		}

		return null;
	};

	const uploadImage = useCallback(
		async (file: File, customFilename?: string): Promise<string | null> => {
			// Clear previous error
			setError(null);

			// Validate file
			const validationError = validateFile(file);
			if (validationError) {
				setError(validationError);
				onError?.(validationError);
				return null;
			}

			setIsUploading(true);

			try {
				// Extract filename and extension
				const filename = customFilename || file.name.replace(/\.[^.]+$/, "");
				const extension = getFileExtension(file.name);

				// Get presigned URL
				const response = await getPresignedUrl({
					filename_frontend: filename,
					extension,
				}).unwrap();

				const { presignedUrl, publicUrl } = response.data;

				// Upload to S3
				const uploadResponse = await fetch(presignedUrl, {
					method: "PUT",
					headers: {
						"Content-Type": file.type,
					},
					body: file,
				});

				if (!uploadResponse.ok) {
					throw new Error(`Upload failed: ${uploadResponse.statusText}`);
				}

				onSuccess?.(publicUrl);
				return publicUrl;
			} catch (error) {
				console.error("Image upload error:", error);
				const errorMessage = error instanceof Error ? error.message : "Failed to upload image";
				setError(errorMessage);
				onError?.(errorMessage);
				return null;
			} finally {
				setIsUploading(false);
			}
		},
		[getPresignedUrl, maxSizeInMB, onSuccess, onError]
	);

	const clearError = useCallback(() => {
		setError(null);
	}, []);

	return {
		uploadImage,
		isUploading,
		error,
		clearError,
	};
};

export default useImageUpload;
