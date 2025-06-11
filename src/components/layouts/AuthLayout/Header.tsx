import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/store/store";
import { logout } from "@/store/slices/authSlice";
import { Link, useNavigate } from "react-router-dom";
import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2.tsx";
import { pagePaths } from "@/configs/pagePaths";

export const Header = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate("/auth/login");
    };

    return (
        <header className="w-full bg-white dark:bg-neutral-900 shadow-sm border-b border-gray-200 dark:border-neutral-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Brand Logo / Title */}
                    <Link
                        to="/"
                        className="text-2xl font-bold tracking-tight text-blue-600 dark:text-blue-400 hover:opacity-90 transition"
                    >
                        Bellagent
                    </Link>

                    {/* Nav Actions */}
                    <nav className="flex items-center space-x-4">
                        <ThemeSwitcher2/>
                        {isAuthenticated ? (
                            <>
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    Hi, <span className="font-medium">{user?.email}</span>
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="text-sm font-medium text-red-500 hover:text-red-600 transition hover:underline"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <ThemeSwitcher2 />
                                <Link
                                    to={pagePaths.auth.login}
                                    className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
                                >
                                    Login
                                </Link>
                                <Link
                                    to={pagePaths.auth.register}
                                    className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition px-4 py-1.5 rounded-md shadow"
                                >
                                    Sign up
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </div>
        </header>
    );
};
