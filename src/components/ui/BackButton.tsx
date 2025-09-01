import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

type Props = {
    className?: string;
    label?: string;
};


export default function BackButton({ className = "", label = "Back", }: Props) {
    const navigate = useNavigate();
    return (
        <div style={{ width: '100%' }}>
            <button
                type="button"
                onClick={() => navigate(-1)}
                className={
                    [
                        // Layout
                        "inline-flex items-center gap-2 px-3 h-9 rounded-md border",
                        // Light / dark neutral surface with subtle hover
                        "border-gray-300 dark:border-gray-700 bg-white/60 dark:bg-gray-900/60",
                        "hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors",
                        // Text & focus ring respect brand if available
                        "text-gray-800 dark:text-gray-100 focus:outline-none focus-visible:ring-2",
                        "focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        className,
                    ].join(" ")
                }
                aria-label={label}
            >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                <span className="text-sm font-medium">{label}</span>
            </button >
        </div>
    );
}
