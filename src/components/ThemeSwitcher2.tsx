import { Laptop, Moon, Sun } from "lucide-react";
import { useEffect } from "react";

import { useTheme } from "@/hooks/useTheme.tsx";
import {cn} from "@/libs/utils.ts";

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
      <div
          className={cn(
              "flex items-center gap-0.5 rounded-full p-1 bg-gray-100 dark:bg-[var(--background)] border border-gray-300 dark:border-[#C0C0C0]",
              className
          )}>
        <button
            onClick={() => setTheme("system")}
            className={cn(
                "flex items-center justify-center w-[20px] h-[20px] rounded-full cursor-pointer transition-colors duration-200 outline-none",
                theme === "system"
                    ? "bg-gray-200 dark:bg-white [&>svg]:text-gray-700 dark:[&>svg]:text-[var(--background)]"
                    : "hover:bg-gray-200 dark:hover:bg-white hover:[&>svg]:text-gray-700 hover:dark:[&>svg]:text-[var(--background)]",
                dropdownClassName
            )}
        >
          <Laptop size={ICON_SIZE} className="text-gray-700 dark:text-white"/>
        </button>
        <button
            onClick={() => setTheme("light")}
            className={cn(
                "flex items-center justify-center w-[20px] h-[20px] rounded-full cursor-pointer transition-colors duration-200 outline-none",
                theme === "light"
                    ? "bg-gray-200 dark:bg-white [&>svg]:text-gray-700 dark:[&>svg]:text-[var(--background)]"
                    : "hover:bg-gray-200 dark:hover:bg-white hover:[&>svg]:text-gray-700 hover:dark:[&>svg]:text-[var(--background)]",
                dropdownClassName
            )}
        >
          <Sun size={ICON_SIZE} className="text-gray-700 dark:text-white"/>
        </button>
        <button
            onClick={() => setTheme("dark")}
            className={`flex items-center justify-center w-[20px] h-[20px] rounded-full cursor-pointer transition-colors duration-200 outline-none
    ${theme === "dark"
                ? "bg-gray-200 dark:bg-white [&>svg]:text-gray-700 dark:[&>svg]:text-[var(--background)]"
                : "hover:bg-gray-200 dark:hover:bg-white hover:[&>svg]:text-gray-700 hover:dark:[&>svg]:text-[var(--background)]"}`}
        >
          <Moon size={ICON_SIZE} className="text-gray-700 dark:text-white"/>
        </button>
      </div>
    </>
  );
};
