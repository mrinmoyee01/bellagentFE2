import { useEffect, useState } from "react";
import { X } from "lucide-react";
// import { color } from "framer-motion";

const menuItems = [
    { id: "dashboard", label: "Dashboard" },
    { id: "projects", label: "Projects" },
    { id: "reports", label: "Reports" },
    { id: "settings", label: "Settings" },
];

type Props = {
    onClose: () => void;
    onSave: (roleData: {
        id?: number;
        name: string;
        slug?: string;
        description?: string;
        permissions: any;
    }) => void;
    role?: {
        id?: number;
        name: string;
        slug?: string;
        description?: string;
        permissions?: any;
    };
};

const CreateOrUpdateRoleModal = ({ onClose, onSave, role }: Props) => {
    const [roleName, setRoleName] = useState(role?.name || "");
    const [description, setDescription] = useState(role?.description || "");
    const [permissions, setPermissions] = useState<Record<string, { view: boolean; edit: boolean }>>({});
    const [roleNameError, setRoleNameError] = useState("");

    useEffect(() => {
        if (role?.permissions) {
            setPermissions(role.permissions);
        }
    }, [role]);

    const handleAccessChange = (menuId: string, access: "view" | "edit") => {
        setPermissions((prev) => {
            // const current = prev[menuId] || { view: false, edit: false };
            return {
                ...prev,
                [menuId]: {
                    view: true,
                    edit: access === "edit",
                },
            };
        });
    };

    const handleCheckboxToggle = (menuId: string) => {
        setPermissions((prev) => {
            if (prev[menuId]) {
                const copy = { ...prev };
                delete copy[menuId];
                return copy;
            } else {
                return { ...prev, [menuId]: { view: true, edit: false } };
            }
        });
    };

    const validateAndSave = () => {
        let hasError = false;
        if (!roleName.trim()) {
            setRoleNameError("Please enter a role name before saving.");
            hasError = true;
        } else {
            setRoleNameError("");
        }

        if (hasError) return;

        const payload = {
            id: role?.id,
            name: roleName.trim(),
            slug: roleName.toLowerCase().replace(/\s+/g, "-"),
            description: description || "Role created via UI",
            permissions,
        };

        onSave(payload);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center px-4">
            <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-xl w-full max-w-lg p-6 relative max-h-[80vh] overflow-y-auto border border-gray-200 dark:border-neutral-700">
                {/* Close button */}
                <button className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer" onClick={onClose}>
                    <X size={20} />
                </button>

                <h2 className="text-xl font-semibold mb-4">{role?.id ? "Update Role" : "Create Role"}</h2>

                {/* Form Fields */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Role Name <span style={{ color: "red" }}>*</span></label>
                        <input
                            type="text"
                            value={roleName}
                            onChange={(e) => {
                                setRoleName(e.target.value);
                                setRoleNameError("");
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm ${roleNameError ? "border-red-500" : "border-gray-300 dark:border-neutral-700"
                                } bg-white dark:bg-neutral-800`}
                        />
                        {roleNameError && <p className="text-red-500 text-xs mt-1">{roleNameError}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <textarea
                            rows={2}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3 py-2 border rounded-md text-sm border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800"
                        />
                    </div>

                    {/* Permission Table */}
                    <div className="space-y-3">
                        {menuItems.map((item) => (
                            <div key={item.id} className="border p-3 rounded-md dark:border-neutral-700">
                                <div className="flex justify-between items-center">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            className="cursor-pointer"
                                            checked={!!permissions[item.id]}
                                            onChange={() => handleCheckboxToggle(item.id)}
                                        />
                                        <span>{item.label}</span>
                                    </label>
                                    {permissions[item.id] && (
                                        <select
                                            value={
                                                permissions[item.id]?.edit
                                                    ? "edit"
                                                    : permissions[item.id]?.view
                                                        ? "view"
                                                        : ""
                                            }
                                            onChange={(e) =>
                                                handleAccessChange(item.id, e.target.value as "view" | "edit")
                                            }
                                            className="border px-2 py-1 text-sm rounded dark:bg-neutral-800 dark:border-neutral-600"
                                        >
                                            <option value="">Select Access</option>
                                            <option value="view">View Only</option>
                                            <option value="edit">Edit Access</option>
                                        </select>
                                    )}
                                </div>

                                {permissions[item.id] && (
                                    <div className="mt-2 ml-6 text-sm text-gray-500 dark:text-gray-400">
                                        <label className="flex items-center gap-2">
                                            <input type="checkbox" checked={true} disabled /> View
                                        </label>
                                        <label className="flex items-center gap-2">
                                            <input type="checkbox" checked={permissions[item.id].edit} disabled /> Edit
                                        </label>
                                    </div>
                                )}
                            </div>
                        ))}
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
                        {role?.id ? "Update Role" : "Save Role"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateOrUpdateRoleModal;
