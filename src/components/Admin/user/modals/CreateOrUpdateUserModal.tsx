import { useEffect, useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";

import { useLazyGetUserQuery } from "@/store/api/userApi";

type Props = {
    onClose: () => void;
    onSave: (userData: {
        id?: string;
        fullName: string;
        email: string;
        phone?: string;
        password?: string;
        role: string;
        isActive: boolean;
    }) => void;
    user?: {
        id?: string;
        fullName: string;
        email: string;
        phone?: string;
        role: any;
        isActive?: boolean;
    };
    roles: any[];
    viewOnly?: boolean;
    isLoading: boolean;
};

const CreateOrUpdateUserModal = ({ onClose, onSave, user, roles, viewOnly = false, isLoading }: Props) => {
    const [getUser, { isLoading: isGetting }] = useLazyGetUserQuery();
    const [fullName, setFullName] = useState(user?.fullName || "");
    const [email, setEmail] = useState(user?.email || "");
    const [phone, setPhone] = useState(user?.phone || "");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [selectedRoleId, setSelectedRoleId] = useState(user?.role?.id || "");
    const [isActive, setIsActive] = useState(user?.isActive !== false ? true : false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    console.log(isLoading)

    const [errors, setErrors] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "",
        api: "",
    });

    useEffect(() => {
        const fetchUserDetails = async () => {
            if (user?.id) {
                try {
                    const userData = await getUser(user.id).unwrap() as any;
                    setFullName(userData?.user_metadata?.fullName || userData?.user_metadata?.fullName || "");
                    setEmail(userData?.user_metadata?.email || userData?.email || "");
                    setPhone(userData?.user_metadata?.phone || "");
                    const matchedRole = roles.find(role => role.id === (userData.app_roles?.[0] || userData.role?.id));
                    setSelectedRoleId(matchedRole?.id || "");
                    setIsActive(userData?.user_metadata?.isActive !== false ? true : false);
                } catch (error) {
                    console.error("Failed to fetch user details", error);
                }
            }
        };

        fetchUserDetails();
    }, [user?.id, getUser, roles]);

    const validateAndSave = async () => {
        const isNew = !user?.id;
        const newErrors = {
            fullName: !fullName.trim() ? "Full name is required." : "",
            email: isNew ? (
                !email.trim()
                    ? "Email is required."
                    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
                        ? "Invalid email format."
                        : ""
            ) : "",
            password: "",
            confirmPassword: "",
            role: !selectedRoleId ? "Role is required." : "",
            api: "",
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

        const selectedRole = roles.find(role => role.id === selectedRoleId);
        const roleValue = isNew ? selectedRole?.slug : selectedRoleId;
        
        try {
            await onSave({
                id: user?.id,
                fullName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim() || undefined,
                password: isNew ? password : undefined,
                role: roleValue,
                isActive: isActive,
            });
            onClose();
        } catch (error: any) {
            setErrors(prev => ({
                ...prev,
                api: error.message || "An error occurred while saving user"
            }));
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex flex-col items-center justify-center p-4">
            <div className="relative bg-white dark:bg-neutral-900 max-w-lg w-full rounded-[10px] shadow-xl p-6 border border-gray-200 dark:border-neutral-700 flex flex-col max-h-full">
                {isGetting && (
                    <div className="absolute inset-0 bg-white/70 dark:bg-neutral-900/70 flex items-center justify-center z-50">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
                    </div>
                )}
                <div className="block">
                    <button className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer outline-none" onClick={onClose}>
                        <X size={20} />
                    </button>

                    <h2 className="text-[18px] font-semibold mb-6 text-center">
                        {viewOnly ? "View User" : (user?.id ? "Update User" : "Add New User")}
                    </h2>
                </div>
                <div className="flex flex-col flex-1 overflow-y-auto -mr-2 pr-2">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Full Name <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => {
                                    setFullName(e.target.value);
                                    setErrors((prev) => ({ ...prev, fullName: "", api: "" }));
                                }}
                                disabled={viewOnly}
                                className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 min-h-11 outline-[var(--brand-500)] ${errors.fullName ? "border-red-500" : "border-gray-300 dark:border-neutral-700"} ${viewOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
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
                                    setErrors((prev) => ({ ...prev, email: "", api: "" }));
                                }}
                                disabled={viewOnly || !!user?.id}
                                className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 min-h-11 outline-[var(--brand-500)] ${errors.email ? "border-red-500" : "border-gray-300 dark:border-neutral-700"} ${(viewOnly || !!user?.id) ? 'opacity-60 cursor-not-allowed' : ''}`}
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
                                disabled={viewOnly || !!user?.id}
                                className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 border-gray-300 dark:border-neutral-700 min-h-11 outline-[var(--brand-500)] ${(viewOnly || !!user?.id) ? 'opacity-60 cursor-not-allowed' : ''}`}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Role <span className="text-red-500">*</span></label>
                            <select
                                value={selectedRoleId}
                                onChange={(e) => {
                                    setSelectedRoleId(e.target.value);
                                    setErrors((prev) => ({ ...prev, role: "", api: "" }));
                                }}
                                disabled={viewOnly}
                                className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 min-h-11 outline-[var(--brand-500)] ${errors.role ? "border-red-500" : "border-gray-300 dark:border-neutral-700"} ${viewOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
                            >
                                <option value="">Select Role</option>
                                {roles.map((role) => (
                                    <option key={role.id} value={role.id}>{role.name}</option>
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
                                                setErrors((prev) => ({ ...prev, password: "", api: "" }));
                                            }}
                                            className={`w-full px-3 py-2 pr-10 border rounded-md text-sm bg-white dark:bg-neutral-800 min-h-11 outline-[var(--brand-500)] ${errors.password ? "border-red-500" : "border-gray-300 dark:border-neutral-700"}`}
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
                                                setErrors((prev) => ({ ...prev, confirmPassword: "", api: "" }));
                                            }}
                                            className={`w-full px-3 py-2 pr-10 border rounded-md text-sm bg-white dark:bg-neutral-800 min-h-11 outline-[var(--brand-500)] ${errors.confirmPassword ? "border-red-500" : "border-gray-300 dark:border-neutral-700"}`}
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

                        <div>
                            <label className="flex items-center gap-3">
                                <span className="text-sm font-medium">Status</span>
                                <div className="relative inline-block w-12 h-6">
                                    <input
                                        type="checkbox"
                                        checked={isActive}
                                        onChange={(e) => setIsActive(e.target.checked)}
                                        disabled={viewOnly}
                                        className="sr-only peer"
                                    />
                                    <div className={`w-12 h-6 bg-gray-300 dark:bg-gray-600 rounded-full peer transition-colors cursor-pointer ${isActive ? 'bg-green-500' : 'bg-gray-300'} ${viewOnly ? 'opacity-60 cursor-not-allowed' : ''}`}></div>
                                    <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${isActive ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                </div>
                                <span className={`text-sm ${isActive ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                                    {isActive ? 'Active' : 'Inactive'}
                                </span>
                            </label>
                        </div>
                    </div>
                    {errors.api && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3 mt-4">
                            <p className="text-red-600 dark:text-red-400 text-sm font-medium">{errors.api}</p>
                        </div>
                    )}
                </div>
                {!viewOnly && (
                    <div className="flex gap-4 justify-center items-center mt-6">
                        <button
                            className="py-2 px-4 min-h-11 min-w-50 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition duration-300 cursor-pointer outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={validateAndSave}
                            disabled={isLoading}
                        >
                            {user?.id ? "Update User" : "Save User"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CreateOrUpdateUserModal;
