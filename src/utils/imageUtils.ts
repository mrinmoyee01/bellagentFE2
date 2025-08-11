/**
 * Utility functions for image handling and optimization
 */

export interface ImageResizeOptions {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
}

/**
 * Resize and compress an image file
 */
export const resizeImage = (
    file: File, 
    options: ImageResizeOptions = {}
): Promise<string> => {
    return new Promise((resolve, reject) => {
        const {
            maxWidth = 1200,
            maxHeight = 800,
            quality = 0.8,
            format = 'jpeg'
        } = options;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            // Calculate new dimensions
            let { width, height } = img;
            
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            
            if (height > maxHeight) {
                width = (width * maxHeight) / height;
                height = maxHeight;
            }

            // Set canvas dimensions
            canvas.width = width;
            canvas.height = height;

            // Draw and compress
            if (ctx) {
                ctx.drawImage(img, 0, 0, width, height);
                const dataUrl = canvas.toDataURL(`image/${format}`, quality);
                resolve(dataUrl);
            } else {
                reject(new Error('Could not get canvas context'));
            }
        };

        img.onerror = () => reject(new Error('Could not load image'));
        img.src = URL.createObjectURL(file);
    });
};

/**
 * Get image dimensions from a file
 */
export const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        
        img.onload = () => {
            resolve({ width: img.width, height: img.height });
            URL.revokeObjectURL(img.src);
        };
        
        img.onerror = () => {
            reject(new Error('Could not load image'));
            URL.revokeObjectURL(img.src);
        };
        
        img.src = URL.createObjectURL(file);
    });
};

/**
 * Convert file size to human readable format
 */
export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Check if a string is a valid data URL (base64 image)
 */
export const isDataUrl = (str: string): boolean => {
    return str.startsWith('data:image/');
};

/**
 * Check if a string is a valid HTTP(S) URL
 */
export const isHttpUrl = (str: string): boolean => {
    try {
        const url = new URL(str);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
};

/**
 * Get file extension from MIME type
 */
export const getExtensionFromMimeType = (mimeType: string): string => {
    const mimeToExt: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/gif': 'gif'
    };
    
    return mimeToExt[mimeType] || 'unknown';
};