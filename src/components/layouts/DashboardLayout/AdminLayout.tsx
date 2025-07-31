import { type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Bell, LogOut } from "lucide-react";
import adminMenuList from "@/configs/menuConfig";
import type { RootState } from "@/store/store";
import { logout } from "@/store/slices/authSlice";

interface AdminLayoutProps {
    children: ReactNode;
    title?: string;
    showLogout?: boolean;
}

const AdminLayout = ({ children, title = "Admin Panel", showLogout = false }: AdminLayoutProps) => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const user = useSelector((state: RootState) => state.auth.user);

    const handleLogout = () => {
        dispatch(logout());
    };

    return (
        <div className="flex min-h-screen bg-background">
            {/* Sidebar */}
            <aside className="w-60 bg-card border-r border-border flex flex-col">
                {/* Sidebar Header */}
                <div className="h-16 flex items-center px-6 border-b border-border">
                    <h6 className="text-lg font-semibold text-foreground">{title}</h6>
                </div>

                {/* Navigation Menu */}
                <nav className="flex-1 py-4">
                    <ul className="space-y-1 px-3">
                        {adminMenuList.map(({ text, icon, to }) => (
                            <li key={text}>
                                <button
                                    onClick={() => navigate(to)}
                                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                                        location.pathname === to
                                            ? "bg-primary text-primary-foreground"
                                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                    }`}
                                >
                                    <span className="w-5 h-5 flex items-center justify-center">
                                        {icon}
                                    </span>
                                    <span className="font-medium">{text}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Conditional Logout Section */}
                {showLogout && (
                    <>
                        <div className="border-t border-border">
                            <div className="p-3">
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span className="font-medium">Log Out</span>
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col">
                {/* Top App Bar */}
                <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6 sticky top-0 z-10">
                    <button className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                            <span className="text-xs font-medium text-primary-foreground">
                                {user?.email?.charAt(0).toUpperCase() || 'U'}
                            </span>
                        </div>
                        <span className="text-sm font-medium text-foreground hidden sm:block">
                            {user?.email || 'User'}
                        </span>
                    </button>
                    
                    <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                        <Bell className="w-5 h-5 text-muted-foreground" />
                    </button>
                </header>

                {/* Content Area */}
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;