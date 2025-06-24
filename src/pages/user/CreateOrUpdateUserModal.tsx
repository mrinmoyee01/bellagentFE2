import { useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";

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

    const validateAndSave = () => {
        const isNew = !user?.id;
        const newErrors = {
            fullName: !fullName.trim() ? "Full name is required." : "",
            email: !email.trim()
                ? "Email is required."
                : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
                    ? "Invalid email format."
                    : "",
            password: isNew && !password ? "Password is required." : "",
            confirmPassword: isNew && !confirmPassword ? "Confirm password is required." : "",
            role: !selectedRoleSlug ? "Role is required." : "",
        };

        if (isNew && password && confirmPassword && password !== confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match.";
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
            role: selectedRoleSlug,
        });

        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center px-4">
            <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-xl w-full max-w-lg p-6 relative max-h-[80vh] overflow-y-auto border border-gray-200 dark:border-neutral-700">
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
                            <div>
                                <label className="block text-sm font-medium mb-1">Password <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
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

                            <div>
                                <label className="block text-sm font-medium mb-1">Confirm Password <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            setConfirmPassword(e.target.value);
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
