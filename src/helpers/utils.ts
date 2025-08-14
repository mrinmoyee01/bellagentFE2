/**
     * Build a user-friendly filename from an S3-style URL.
     * Heuristic:
     *  - Decode URL
     *  - If the actual file name looks like an opaque id (timestamps/uuids),
     *    use the parent folder name + extension as the display name.
     *  - Otherwise use the file name itself.
     */
export const getUserFriendlyName = (link?: string) => {
    if (!link) return "";
    const safeDecode = (s: string) => {
        try { return decodeURIComponent(s); } catch { return s; }
    };
    const cleaned = (link.split("?")[0] || "").split("#")[0] || "";
    let path = cleaned;
    try {
        const u = new URL(cleaned);
        path = u.pathname || cleaned;
    } catch {
        // not a full URL, keep cleaned as-is
    }
    const segments = path.split("/").filter(Boolean).map(safeDecode);
    if (!segments.length) return "";
    const file = segments[segments.length - 1] || "";
    const parent = segments.length > 1 ? segments[segments.length - 2] : "";
    const extMatch = file.match(/(\.[A-Za-z0-9]+)$/);
    const ext = extMatch ? extMatch[1] : "";
    const fileBase = file.replace(/\.[^/.]+$/, "");

    const opaqueByDigits = /^\d{8,}([_-]\d+)*$/.test(fileBase);
    const opaqueByHexish = /^[0-9a-fA-F-]{16,}$/.test(fileBase);
    const isOpaque = opaqueByDigits || opaqueByHexish;

    if (isOpaque && parent) {
        return `${parent}${ext}`;
    }
    return file || parent || "";
};
