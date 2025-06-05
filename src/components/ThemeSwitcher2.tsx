import { Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme.tsx";
import { useEffect } from "react";

const ICON_SIZE = 14;

interface ThemeSwitcherProps {
  className?: string;
  dropdownClassName?: string;
}

export const ThemeSwitcher2 = ({
  className = "",
  dropdownClassName = "",
}: ThemeSwitcherProps) => {
  const { theme, setTheme } = useTheme();

  // Syncs theme with the system when "system" mode is selected
  useEffect(() => {
    const updateTheme = () => {
      if (theme === "system") {
        const prefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;
        document.documentElement.classList.toggle("dark", prefersDark);
      } else {
        document.documentElement.classList.toggle("dark", theme === "dark");
      }
    };

    updateTheme();

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      mediaQuery.addEventListener("change", updateTheme);
      return () => mediaQuery.removeEventListener("change", updateTheme);
    }
  }, [theme]);

  return (
    <>
      <div className="flex items-center gap-0.5 rounded-full p-1 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700">
        <button
            onClick={() => setTheme("system")}
            className={`flex items-center justify-center w-[24px] h-[24px] rounded-full cursor-pointer transition-colors duration-200
    ${theme === "system"
                ? "bg-gray-200 dark:bg-gray-700"
                : "hover:bg-gray-200 dark:hover:bg-gray-700"}`}
        >
          <Laptop size={ICON_SIZE} className="text-gray-700 dark:text-gray-200"/>
        </button>
        <button
            onClick={() => setTheme("light")}
            className={`flex items-center justify-center w-[24px] h-[24px] rounded-full cursor-pointer transition-colors duration-200
    ${theme === "light"
                ? "bg-gray-200 dark:bg-gray-700"
                : "hover:bg-gray-200 dark:hover:bg-gray-700"}`}
        >
          <Sun size={ICON_SIZE} className="text-gray-700 dark:text-gray-200"/>
        </button>
        <button
            onClick={() => setTheme("dark")}
            className={`flex items-center justify-center w-[24px] h-[24px] rounded-full cursor-pointer transition-colors duration-200
    ${theme === "dark"
                ? "bg-gray-200 dark:bg-gray-700"
                : "hover:bg-gray-200 dark:hover:bg-gray-700"}`}
        >
          <Moon size={ICON_SIZE} className="text-gray-700 dark:text-gray-200"/>
        </button>
      </div>
    </>
  );
};
