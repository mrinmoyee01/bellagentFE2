import { useSelector, useDispatch } from "react-redux";
import type {RootState} from "@/store/store";
import { logout } from "@/store/slices/authSlice";
import { Link, useNavigate } from "react-router-dom";

const Header = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = async () => {
        dispatch(logout());
        navigate("/auth/login");
    };

    return (
        <header className="w-full bg-white dark:bg-black px-6 py-4 flex justify-between items-center border-b dark:border-gray-700">
            <Link to="/" className="text-xl font-bold text-blue-600 dark:text-blue-400">
                Bellagent
            </Link>

            <nav className="space-x-4">
                {isAuthenticated ? (
                    <>
                        <span className="text-gray-700 dark:text-gray-300">Hi, {user?.email}</span>
                        <button onClick={handleLogout} className="text-red-500 hover:underline">
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/auth/login" className="text-blue-500 hover:underline">Login</Link>
                        <Link to="/auth/register" className="text-blue-500 hover:underline">Sign up</Link>
                    </>
                )}
            </nav>
        </header>
    );
};

export default Header;
