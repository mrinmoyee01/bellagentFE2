import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useLazyGetRoleQuery } from "@/store/api/rolePermissionApi";

// ...types

type PermissionItem = {
    uiName: string;
    slug: string;
    permissions: Array<{
        id: string;
        slug: string;
        name: string;
        description: string;
        is_mutable: boolean;
        created_at: string;
    }>;
};

type Props = {
    onClose: () => void;
    onSave: (roleData: {
        id?: number;
        name: string;
        slug?: string;
        description?: string;
        permission_ids: string[];
    }) => void;
    role?: {
        id?: number;
        name: string;
        slug?: string;
        description?: string;
        permissions?: Array<{
            id: string;
            slug: string;
        }>;
        groupedPermissions?: PermissionItem[];
    };
    availablePermissions: PermissionItem[];
};

const CreateOrUpdateRoleModal = ({ onClose, onSave, role, availablePermissions }: Props) => {
    const [getRole, { isLoading }] = useLazyGetRoleQuery();
    const [roleName, setRoleName] = useState(role?.name || "");
    const [description, setDescription] = useState(role?.description || "");
    const [selectedPermissionMap, setSelectedPermissionMap] = useState<Record<string, string>>({});
    const [roleNameError, setRoleNameError] = useState("");
    const [permissionError, setPermissionError] = useState("");

    useEffect(() => {
        const fetchRoleDetails = async () => {
            if (role?.id) {
                try {
                    const roleData = await getRole(String(role.id)).unwrap();
                    const map: Record<string, string> = {};
                    const grouped = role?.groupedPermissions ?? availablePermissions;

                    grouped.forEach((group) => {
                        const found = group.permissions.find((perm) =>
                            roleData.permissions?.some((p: any) => p.id === perm.id)
                        );
                        if (found) {
                            map[group.slug] = found.id;
                        }
                    });
                    setSelectedPermissionMap(map);
                    setRoleName(roleData.name || "");
                    setDescription(roleData.description || "");
                } catch (err) {
                    console.error("Failed to fetch role details", err);
                }
            }
        };

        fetchRoleDetails();
    }, [role?.id]);

    const handleCheckboxToggle = (groupSlug: string, perms: PermissionItem["permissions"]) => {
        setSelectedPermissionMap((prev) => {
            const copy = { ...prev };
            if (copy[groupSlug]) {
                delete copy[groupSlug];
            } else {
                const viewPerm = perms.find((p) => p.slug.endsWith("_view"));
                if (viewPerm) {
                    copy[groupSlug] = viewPerm.id;
                }
            }

            if (Object.values(copy).length > 0) {
                setPermissionError("");
            }

            return copy;
        });
    };

    const handleAccessChange = (groupSlug: string, perms: PermissionItem["permissions"], access: "view" | "edit") => {
        const viewPerm = perms.find((p) => p.slug.endsWith("_view"));
        const editPerm = perms.find((p) => p.slug.endsWith("_edit"));

        setSelectedPermissionMap((prev) => {
            const copy = { ...prev };

            if (access === "edit" && editPerm) {
                copy[groupSlug] = editPerm.id;
            } else if (viewPerm) {
                copy[groupSlug] = viewPerm.id;
            }

            if (Object.values(copy).length > 0) {
                setPermissionError("");
            }

            return copy;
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

        if (Object.values(selectedPermissionMap).length === 0) {
            setPermissionError("Please select at least one permission before saving.");
            hasError = true;
        } else {
            setPermissionError("");
        }

        if (hasError) return;

        const payload = {
            id: role?.id,
            name: roleName.trim(),
            slug: role?.id ? undefined : roleName.toLowerCase().replace(/\s+/g, "-"),
            description: description || "",
            permission_ids: Object.values(selectedPermissionMap),
        };

        onSave(payload);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center px-4">
            <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-xl w-full max-w-lg p-6 relative max-h-[80vh] overflow-y-auto border border-gray-200 dark:border-neutral-700">
                {isLoading && (
                    <div className="absolute inset-0 bg-white/70 dark:bg-neutral-900/70 flex items-center justify-center z-50">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
                    </div>
                )}

                <button className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer" onClick={onClose}>
                    <X size={20} />
                </button>

                <h2 className="text-xl font-semibold mb-4">{role?.id ? "Update Role" : "Create Role"}</h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Role Name <span style={{ color: "red" }}>*</span>
                        </label>
                        <input
                            type="text"
                            value={roleName}
                            onChange={(e) => {
                                setRoleName(e.target.value);
                                setRoleNameError("");
                            }}
                            className={`w-full px-3 py-2 border rounded-md text-sm ${roleNameError ? "border-red-500" : "border-gray-300 dark:border-neutral-700"} bg-white dark:bg-neutral-800`}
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

                    <div className="space-y-3">
                        {availablePermissions.map((item) => {
                            const isChecked = !!selectedPermissionMap[item.slug];
                            const perms = item.permissions;
                            const currentSelectedId = selectedPermissionMap[item.slug];
                            const currentAccess = perms.find((p) => p.id === currentSelectedId)?.slug.endsWith("_edit") ? "edit" : "view";

                            return (
                                <div key={item.slug} className="border p-3 rounded-md dark:border-neutral-700">
                                    <div className="flex justify-between items-center">
                                        <label className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                className="cursor-pointer"
                                                checked={isChecked}
                                                onChange={() => handleCheckboxToggle(item.slug, perms)}
                                            />
                                            <span>{item.uiName}</span>
                                        </label>
                                        {isChecked && (
                                            <select
                                                value={currentAccess}
                                                onChange={(e) => handleAccessChange(item.slug, perms, e.target.value as "view" | "edit")}
                                                className="border px-2 py-1 text-sm rounded dark:bg-neutral-800 dark:border-neutral-600"
                                            >
                                                <option value="view">View Only</option>
                                                <option value="edit">Edit Access</option>
                                            </select>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        {permissionError && <p className="text-red-500 text-xs mt-1">{permissionError}</p>}
                    </div>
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
                        {role?.id ? "Update Role" : "Save Role"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateOrUpdateRoleModal;