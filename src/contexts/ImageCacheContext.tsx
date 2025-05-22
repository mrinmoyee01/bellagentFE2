import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

const ImageCacheContext = createContext<Set<string> | null>(null);

export const useImageCache = (): Set<string> => {
    const context = useContext(ImageCacheContext);
    if (!context) {
        throw new Error("useImageCache must be used within ImageCacheProvider");
    }
    return context;
};

export const ImageCacheProvider = ({ children }: { children: ReactNode }) => {
    const [cache] = useState<Set<string>>(() => new Set());
    const value = useMemo(() => cache, [cache]);

    return <ImageCacheContext.Provider value={value}>{children}</ImageCacheContext.Provider>;
};
