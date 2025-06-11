import { useDispatch } from "react-redux";
import { logout } from "@/store/slices/authSlice";
import { useNavigate } from "react-router-dom";
import type {ReactNode} from "react";
import {ThemeSwitcher2} from "@/components/ThemeSwitcher2.tsx";

export const DashboardLayout = ({ children }: { children: ReactNode }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate("/auth/login");
    };

    return (
        <>
            <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
                <h1 className="text-lg font-semibold text-gray-800 dark:text-white">Dashboard</h1>
                <ThemeSwitcher2/>
                <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-sm font-medium rounded-md bg-red-600 text-white hover:bg-red-700 transition"
                >
                    Logout
                </button>
            </header>

            <main>{children}</main>

            <footer className="p-4 text-center text-gray-500 text-sm border-t border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
                Dashboard - Footer
            </footer>
        </>
    );
};
