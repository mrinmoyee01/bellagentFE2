import React, { useState, useRef, type FC } from "react";
import { Upload, X, Loader2 } from "lucide-react";

import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";

interface ImageUploadProps {
  onUploadComplete: (imageUrl: string) => void;
  onUploadError?: (error: string) => void;
  currentImageUrl?: string;
  className?: string;
  maxSizeInMB?: number;
  accept?: string;
  disabled?: boolean;
  placeholder?: string;
}

const MAX_FILE_SIZE_MB = 5;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const ACCEPTED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

const ImageUpload: FC<ImageUploadProps> = ({
  onUploadComplete,
  onUploadError,
  currentImageUrl,
  className = "",
  maxSizeInMB = MAX_FILE_SIZE_MB,
  accept = "image/*",
  disabled = false,
  placeholder = "Click to upload image or drag and drop"
}) => {
  const [getPresignedUrl] = useGetPresignedS3UrlMutation();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getFileExtension = (fileName: string): string => {
    return fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 1).toLowerCase();
  };

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      return `Please select a valid image file. Supported formats: ${ACCEPTED_EXTENSIONS.join(', ')}`;
    }

    // Check file size
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      return `File size must be less than ${maxSizeInMB}MB. Current size: ${(file.size / 1024 / 1024).toFixed(2)}MB`;
    }

    // Check extension
    const extension = getFileExtension(file.name);
    if (!ACCEPTED_EXTENSIONS.includes(extension)) {
      return `Invalid file extension. Supported extensions: ${ACCEPTED_EXTENSIONS.join(', ')}`;
    }

    return null;
  };

  const uploadFile = async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      onUploadError?.(validationError);
      return;
    }

    setIsUploading(true);
    
    try {
      // Create preview
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);

      // Extract filename without extension and get extension
      const filename = file.name.replace(/\.[^.]+$/, "");
      const extension = getFileExtension(file.name);

      // Get presigned URL
      const response = await getPresignedUrl({ 
        filename_frontend: filename, 
        extension 
      }).unwrap();
      
      const { presignedUrl, publicUrl } = response.data;

      // Upload to S3
      const uploadResponse = await fetch(presignedUrl, {
        method: "PUT",
        headers: { 
          "Content-Type": file.type 
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.statusText}`);
      }

      // Clean up preview object URL
      URL.revokeObjectURL(previewUrl);
      
      // Update preview with actual URL
      setPreview(publicUrl);
      onUploadComplete(publicUrl);

    } catch (error) {
      console.error("Image upload error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to upload image";
      onUploadError?.(errorMessage);
      setPreview(currentImageUrl || null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    uploadFile(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(event.target.files);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    
    if (disabled || isUploading) return;
    
    const files = event.dataTransfer.files;
    handleFileSelect(files);
  };

  const handleDrag = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.type === "dragenter" || event.type === "dragover") {
      setDragActive(true);
    } else if (event.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleClick = () => {
    if (disabled || isUploading) return;
    fileInputRef.current?.click();
  };

  const handleRemove = (event: React.MouseEvent) => {
    event.stopPropagation();
    setPreview(null);
    onUploadComplete("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 transition-all duration-200 cursor-pointer
          ${dragActive 
            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          }
          ${disabled || isUploading 
            ? 'opacity-50 cursor-not-allowed' 
            : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
          }
          ${preview ? 'border-solid' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="sr-only"
          disabled={disabled || isUploading}
        />

        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-48 object-cover rounded-md"
            />
            {!disabled && !isUploading && (
              <button
                type="button"
                onClick={handleRemove}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
              >
                <X size={16} />
              </button>
            )}
            {isUploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-md">
                <div className="flex flex-col items-center text-white">
                  <Loader2 className="animate-spin" size={24} />
                  <span className="text-sm mt-2">Uploading...</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <div className="flex flex-col items-center">
              {isUploading ? (
                <>
                  <Loader2 className="animate-spin text-brand-500" size={32} />
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Uploading image...
                  </p>
                </>
              ) : (
                <>
                  <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-full mb-3">
                    <Upload className="text-gray-500 dark:text-gray-400" size={24} />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    {placeholder}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    Max size: {maxSizeInMB}MB • Formats: {ACCEPTED_EXTENSIONS.join(', ')}
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;