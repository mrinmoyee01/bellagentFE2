import { useState } from "react";
import { X } from "lucide-react";

type Props = {
    onClose: () => void;
    onSave: (userData: {
        id?: number;
        firstName: string;
        lastName: string;
        email: string;
        roleId: number;
    }) => void;
    user?: {
        id?: number;
        firstName: string;
        lastName: string;
        email: string;
        roleId: number;
    };
    roles: { id: number; name: string }[];
};

const CreateOrUpdateUserModal = ({ onClose, onSave, user, roles }: Props) => {
    const [firstName, setFirstName] = useState(user?.firstName || "");
    const [lastName, setLastName] = useState(user?.lastName || "");
    const [email, setEmail] = useState(user?.email || "");
    const [roleId, setRoleId] = useState(user?.roleId || 0);

    const [errors, setErrors] = useState({
        firstName: "",
        lastName: "",
        email: "",
        roleId: "",
    });

    const validateAndSave = () => {
        const newErrors = {
            firstName: !firstName.trim() ? "First name is required." : "",
            lastName: !lastName.trim() ? "Last name is required." : "",
            email: !email.trim() ? "Email is required." : "",
            roleId: !roleId ? "Role is required." : "",
        };

        setErrors(newErrors);

        const hasError = Object.values(newErrors).some(Boolean);
        if (hasError) return;

        onSave({
            id: user?.id,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            roleId,
        });

        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center px-4">
            <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-xl w-full max-w-lg p-6 relative max-h-[80vh] overflow-y-auto border border-gray-200 dark:border-neutral-700">
                {/* Close button */}
                <button className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer" onClick={onClose}>
                    <X size={20} />
                </button>

                <h2 className="text-xl font-semibold mb-4">{user?.id ? "Update User" : "Add New User"}</h2>

                {/* Form Fields */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            First Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={firstName}
                            onChange={(e) => {
                                setFirstName(e.target.value);
                                setErrors(prev => ({ ...prev, firstName: "" }));
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.firstName ? "border-red-500" : "border-gray-300 dark:border-neutral-700"
                                }`}
                        />
                        {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Last Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={lastName}
                            onChange={(e) => {
                                setLastName(e.target.value);
                                setErrors(prev => ({ ...prev, lastName: "" }));
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.lastName ? "border-red-500" : "border-gray-300 dark:border-neutral-700"
                                }`}
                        />
                        {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setErrors(prev => ({ ...prev, email: "" }));
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.email ? "border-red-500" : "border-gray-300 dark:border-neutral-700"
                                }`}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Role <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={roleId}
                            onChange={(e) => {
                                setRoleId(Number(e.target.value));
                                setErrors(prev => ({ ...prev, roleId: "" }));
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 ${errors.roleId ? "border-red-500" : "border-gray-300 dark:border-neutral-700"
                                }`}
                        >
                            <option value="">Select Role</option>
                            {roles.map((role) => (
                                <option key={role.id} value={role.id}>
                                    {role.name}
                                </option>
                            ))}
                        </select>
                        {errors.roleId && <p className="text-red-500 text-xs mt-1">{errors.roleId}</p>}
                    </div>
                </div>

                {/* Footer Buttons */}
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
