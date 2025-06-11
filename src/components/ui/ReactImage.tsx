import {
    type CSSProperties,
    type ImgHTMLAttributes,
    type JSX,
    useEffect,
    useState
} from "react";
import { AssetsConfig } from "@/configs/assetsConfig.ts";
import { useImageCache } from "@/contexts/ImageCacheContext.tsx";
import { cn } from "@/libs/utils";

interface iImageProps extends ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    alt?: string;
    width?: number | string;
    height?: number | string;
    containerClassName?: string;
    className?: string;
    placeholder?: "blur" | "skeleton" | "none";
    fallbackSrc?: string;
    aspectRatio?: string;
    invertColor?: boolean;
    style?: CSSProperties;
}

export const ReactImage = ({
                               src,
                               alt = AssetsConfig.icons.fallbackImage.alt,
                               width,
                               height,
                               className = "",
                               containerClassName = "",
                               placeholder = "none",
                               fallbackSrc = AssetsConfig.icons.fallbackImage.src,
                               aspectRatio,
                               invertColor = false,
                               style = {},
                               ...props
                           }: iImageProps): JSX.Element => {
    const imageCache = useImageCache();

    const [imageSrc, setImageSrc] = useState<string>(src);
    const [isLoading, setIsLoading] = useState<boolean>(!imageCache.has(src));
    const [hasError, setHasError] = useState<boolean>(false);

    const mergedStyle: CSSProperties = {
        transition: "opacity 0.5s ease-in-out, transform 0.3s ease-in-out",
        opacity: isLoading ? 0 : 1,
        transform: isLoading ? "scale(1.05)" : "scale(1)",
        ...style,
    };

    if (invertColor) {
        mergedStyle.filter = mergedStyle.filter ? `${mergedStyle.filter} invert(1)` : "invert(1)";
    }

    useEffect(() => {
        if (imageCache.has(src)) {
            setImageSrc(src);
            setIsLoading(false);
            setHasError(false);
            return;
        }

        setIsLoading(true);
        setHasError(false);

        const img = new Image();
        img.src = src;
        img.onload = () => {
            imageCache.add(src);
            setImageSrc(src);
            setIsLoading(false);
        };
        img.onerror = () => {
            const fallbackImg = new Image();
            fallbackImg.src = fallbackSrc;
            fallbackImg.onload = () => {
                imageCache.add(fallbackSrc);
                setImageSrc(fallbackSrc);
                setIsLoading(false);
                setHasError(true);
            };
            fallbackImg.onerror = () => {
                imageCache.add(AssetsConfig.icons.fallbackImage.src);
                setImageSrc(AssetsConfig.icons.fallbackImage.src);
                setIsLoading(false);
                setHasError(true);
            };
        };
    }, [src, fallbackSrc, imageCache]);

    return (
        <div
            className={cn(
                'relative overflow-hidden flex items-center justify-start w-full h-full',
                aspectRatio && `aspect-[${aspectRatio}]`,
                containerClassName
            )}
            style={{ width, height }}
        >
            {isLoading && placeholder !== "none" && (
                <div
                    className={`absolute inset-0 flex items-start justify-center ${
                        placeholder === "blur" ? "bg-gray-300 animate-pulse" : "bg-gray-200"
                    }`}
                ></div>
            )}

            <img
                src={imageSrc}
                alt={alt}
                className={`transition-opacity duration-500 ease-in-out ${className}`}
                style={mergedStyle}
                {...props}
            />
        </div>
    );
};
