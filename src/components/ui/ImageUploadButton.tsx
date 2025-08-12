import React, { useRef, type FC } from "react";
import { Upload, Loader2 } from "lucide-react";

import { useImageUpload } from "@/hooks/useImageUpload";

interface ImageUploadButtonProps {
  onUploadComplete: (imageUrl: string) => void;
  onUploadError?: (error: string) => void;
  className?: string;
  maxSizeInMB?: number;
  accept?: string;
  disabled?: boolean;
  children?: React.ReactNode;
  variant?: "primary" | "secondary" | "outline";
}

const ImageUploadButton: FC<ImageUploadButtonProps> = ({
  onUploadComplete,
  onUploadError,
  className = "",
  maxSizeInMB = 5,
  accept = "image/*",
  disabled = false,
  children,
  variant = "primary"
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { uploadImage, isUploading, error } = useImageUpload({
    maxSizeInMB,
    onSuccess: onUploadComplete,
    onError: onUploadError
  });

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    await uploadImage(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(event.target.files);
  };

  const handleClick = () => {
    if (disabled || isUploading) return;
    fileInputRef.current?.click();
  };

  const getButtonStyles = () => {
    const baseStyles = "inline-flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
    
    switch (variant) {
      case "primary":
        return `${baseStyles} bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500`;
      case "secondary":
        return `${baseStyles} bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500`;
      case "outline":
        return `${baseStyles} border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 focus:ring-gray-500`;
      default:
        return `${baseStyles} bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500`;
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="sr-only"
        disabled={disabled || isUploading}
      />
      
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isUploading}
        className={`${getButtonStyles()} ${className}`}
      >
        {isUploading ? (
          <Loader2 className="animate-spin" size={16} />
        ) : (
          <Upload size={16} />
        )}
        {children || (isUploading ? "Uploading..." : "Upload Image")}
      </button>
      
      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
    </>
  );
};

export default ImageUploadButton;