import { useEffect, useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { useLazyGetUserQuery } from "@/store/api/userApi";

type Props = {
    onClose: () => void;
    onSave: (userData: {
        id?: number;
        fullName: string;
        email: string;
        phone?: string;
        password?: string;
        role: string;
    }) => void;
    user?: {
        id?: number;
        fullName: string;
        email: string;
        phone?: string;
        role: any;
    };
    roles: any[];
};

const CreateOrUpdateUserModal = ({ onClose, onSave, user, roles }: Props) => {
    const [getUser, { isLoading }] = useLazyGetUserQuery();
    const [fullName, setFullName] = useState(user?.fullName || "");
    const [email, setEmail] = useState(user?.email || "");
    const [phone, setPhone] = useState(user?.phone || "");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [selectedRoleSlug, setSelectedRoleSlug] = useState(user?.role?.slug || "");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);


    const [errors, setErrors] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "",
    });

    useEffect(() => {
        const fetchUserDetails = async () => {
            if (user?.id) {
                try {
                    const userData: any = await getUser(String(user.id)).unwrap();
                    setFullName(userData?.user_metadata?.fullName || "");
                    setEmail(userData.email || "");
                    setPhone(userData?.user_metadata?.phone || "");
                    const matchedRole = roles.find(role => role.id === userData.app_roles?.[0]);
                    setSelectedRoleSlug(matchedRole?.slug || "");
                } catch (error) {
                    console.error("Failed to fetch user details", error);
                }
            }
        };

        fetchUserDetails();
    }, [user?.id]);

    const validateAndSave = () => {
        const isNew = !user?.id;
        const newErrors = {
            fullName: !fullName.trim() ? "Full name is required." : "",
            email: !email.trim()
                ? "Email is required."
                : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
                    ? "Invalid email format."
                    : "",
            password: "",
            confirmPassword: "",
            role: !selectedRoleSlug ? "Role is required." : "",
        };

        if (isNew) {
            if (!password) {
                newErrors.password = "Password is required.";
            } else if (password.length < 8) {
                newErrors.password = "Password must be at least 8 characters.";
            } else if (!/[A-Z]/.test(password)) {
                newErrors.password = "Password must contain at least one uppercase letter.";
            } else if (!/[0-9]/.test(password)) {
                newErrors.password = "Password must contain at least one number.";
            }

            if (!confirmPassword) {
                newErrors.confirmPassword = "Confirm password is required.";
            } else if (confirmPassword !== password) {
                newErrors.confirmPassword = "Passwords do not match.";
            }
        }

        setErrors(newErrors);

        const hasError = Object.values(newErrors).some(Boolean);
        if (hasError) return;

        onSave({
            id: user?.id,
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim() || undefined,
            password: isNew ? password : undefined,
            role: isNew
                ? selectedRoleSlug
                : (roles.find((role) => role.slug === selectedRoleSlug)?.id || ''),
        });

        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center px-4">
            <div className="relative bg-white dark:bg-neutral-900 max-w-lg w-full max-h-[80vh] overflow-y-auto rounded-lg shadow-xl p-6 border border-gray-200 dark:border-neutral-700">
                {isLoading && (
                    <div className="absolute inset-0 bg-white/70 dark:bg-neutral-900/70 flex items-center justify-center z-50">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
                    </div>
                )}

                <button className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer" onClick={onClose}>
                    <X size={20} />
                </button>

                <h2 className="text-xl font-semibold mb-4">{user?.id ? "Update User" : "Add New User"}</h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Full Name <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => {
                                setFullName(e.target.value);
                                setErrors((prev) => ({ ...prev, fullName: "" }));
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.fullName ? "border-red-500" : "border-gray-300 dark:border-neutral-700"}`}
                        />
                        {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Email <span className="text-red-500">*</span></label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setErrors((prev) => ({ ...prev, email: "" }));
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.email ? "border-red-500" : "border-gray-300 dark:border-neutral-700"}`}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Phone</label>
                        <input
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={phone}
                            onChange={(e) => {
                                const numericValue = e.target.value.replace(/\D/g, "");
                                setPhone(numericValue);
                            }}
                            className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 border-gray-300 dark:border-neutral-700"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Role <span className="text-red-500">*</span></label>
                        <select
                            value={selectedRoleSlug}
                            onChange={(e) => {
                                setSelectedRoleSlug(e.target.value);
                                setErrors((prev) => ({ ...prev, role: "" }));
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.role ? "border-red-500" : "border-gray-300 dark:border-neutral-700"}`}
                        >
                            <option value="">Select Role</option>
                            {roles.map((role) => (
                                <option key={role.slug} value={role.slug}>{role.name}</option>
                            ))}
                        </select>
                        {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
                    </div>

                    {!user?.id && (
                        <>
                            {/* Password Field */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            setPassword(value);
                                            setErrors((prev) => ({ ...prev, password: "" }));
                                        }}
                                        className={`w-full px-3 py-2 pr-10 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.password ? "border-red-500" : "border-gray-300 dark:border-neutral-700"}`}
                                    />
                                    <span
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute top-2.5 right-3 cursor-pointer text-gray-500"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </span>
                                </div>
                                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                            </div>

                            {/* Confirm Password Field */}
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Confirm Password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            setConfirmPassword(value);
                                            setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                                        }}
                                        className={`w-full px-3 py-2 pr-10 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.confirmPassword ? "border-red-500" : "border-gray-300 dark:border-neutral-700"}`}
                                    />
                                    <span
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute top-2.5 right-3 cursor-pointer text-gray-500"
                                    >
                                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </span>
                                </div>
                                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                            </div>
                        </>
                    )}
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button
                        className="px-4 py-2 text-sm rounded-md bg-gray-200 hover:bg-gray-300 dark:bg-neutral-700 dark:text-white cursor-pointer"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        className="px-4 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                        onClick={validateAndSave}
                    >
                        {user?.id ? "Update User" : "Save User"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateOrUpdateUserModal;
