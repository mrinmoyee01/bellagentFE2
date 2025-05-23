import { createContext, useMemo, useState, type ReactNode } from "react";

const ImageCacheContext = createContext<Set<string> | null>(null);

export const ImageCacheProvider = ({ children }: { children: ReactNode }) => {
    const [cache] = useState<Set<string>>(() => new Set());
    const value = useMemo(() => cache, [cache]);

    return <ImageCacheContext.Provider value={value}>{children}</ImageCacheContext.Provider>;
};
