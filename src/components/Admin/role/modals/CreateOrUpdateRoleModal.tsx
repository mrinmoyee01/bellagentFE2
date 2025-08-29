import { useEffect, useMemo, useState, } from "react";
import { X, Info } from "lucide-react";
import { Checkbox, FormControlLabel, Tooltip } from "@mui/material";

import { useLazyGetRoleQuery } from "@/store/api/rolePermissionApi";
import type { iPermissions } from "@/types/rolePermissionDataTypes";
import { usePermissions } from "@/hooks/usePermissions";

type PermissionGroup = {
    category: string;
    viewPermission?: iPermissions;
    managePermission?: iPermissions;
};

type Props = {
    onClose: () => void;
    onSave: (roleData: {
        id?: number;
        name?: string;
        slug?: string;
        description?: string;
        permission_ids: string[];
    }) => void;
    role?: {
        id?: number;
        name: string;
        slug?: string;
        description?: string;
        permissions?: iPermissions[];
        is_mutable?: boolean;
    };
    availablePermissions: iPermissions[];
    viewOnly?: boolean;
};

const CreateOrUpdateRoleModal = ({ onClose, onSave, role, availablePermissions, viewOnly = false }: Props) => {
    const [getRole, { isLoading }] = useLazyGetRoleQuery();
    const [roleName, setRoleName] = useState(role?.name || "");
    const [description, setDescription] = useState(role?.description || "");
    const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
    const [roleNameError, setRoleNameError] = useState("");
    const [permissionError, setPermissionError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Only allow granting permissions the current user already has
    const { hasManagePermission, hasViewPermission } = usePermissions();

    // Filter the full permission list down to only what the current user can grant
    const grantablePermissions = useMemo(() => {
        const canGrant = (p: iPermissions) => {
            const base = p.slug.replace(/^(view|manage)-/, "");
            if (p.slug.startsWith("manage-")) return hasManagePermission(base);
            if (p.slug.startsWith("view-")) return (
                hasViewPermission(base) || hasManagePermission(base)
            );
            return false;
        };
        return availablePermissions.filter(canGrant);
    }, [availablePermissions, hasManagePermission, hasViewPermission]);

    // Group permissions by category
    const groupedPermissions = grantablePermissions.reduce<PermissionGroup[]>((acc, permission) => {
        const baseCategory = permission.slug.replace(/^(view|manage)-/, '');
        const action = permission.slug.startsWith('view-') ? 'view' : 'manage';

        let group = acc.find(g => g.category === baseCategory);
        if (!group) {
            group = { category: baseCategory };
            acc.push(group);
        }

        if (action === 'view') {
            group.viewPermission = permission;
        } else {
            group.managePermission = permission;
        }

        return acc;
    }, []).sort((a, b) => a.category.localeCompare(b.category));

    useEffect(() => {
        const initializePermissions = async () => {
            if (role?.id) {
                try {
                    const roleData = await getRole(String(role.id)).unwrap();
                    const permissionIds = new Set<string>(roleData.permissions?.map((p: iPermissions) => p.id) || []);
                    setSelectedPermissions(permissionIds);
                    setRoleName(roleData.name || "");
                    setDescription(roleData.description || "");
                    // Update the role object with is_mutable from API response
                    if (role && roleData.is_mutable !== undefined) {
                        role.is_mutable = roleData.is_mutable;
                    }
                } catch (err) {
                    console.error("Failed to fetch role details", err);
                }
            } else if (role?.permissions) {
                // Handle existing role data passed as prop
                const permissionIds = new Set<string>(role.permissions.map(p => p.id));
                setSelectedPermissions(permissionIds);
            }
        };

        initializePermissions();
    }, [role?.id, role?.permissions, getRole]);

    const togglePermission = (permissionId: string) => {
        const permission = availablePermissions.find(p => p.id === permissionId);
        if (!permission) return;

        setSelectedPermissions(prev => {
            const newSet = new Set(prev);
            const isCurrentlySelected = newSet.has(permissionId);

            if (isCurrentlySelected) {
                // If trying to uncheck a permission
                if (permission.slug.startsWith('view-')) {
                    // Check if there's a corresponding manage permission that's selected
                    const baseCategory = permission.slug.replace(/^view-/, '');
                    const managePermission = availablePermissions.find(p => p.slug === `manage-${baseCategory}`);

                    // Don't allow unchecking view if manage is selected
                    if (managePermission && newSet.has(managePermission.id)) {
                        return prev; // Don't change anything
                    }
                }

                newSet.delete(permissionId);

                // After removing a permission, check if this was the last child permission
                // and remove parent selection if no children remain
                const baseCategory = permission.slug.replace(/^(view|manage)-/, '');
                const viewPermission = availablePermissions.find(p => p.slug === `view-${baseCategory}`);
                const managePermission = availablePermissions.find(p => p.slug === `manage-${baseCategory}`);

                const stillHasView = viewPermission && newSet.has(viewPermission.id);
                const stillHasManage = managePermission && newSet.has(managePermission.id);

                // If no child permissions remain for this category, the parent is automatically deselected
                if (!stillHasView && !stillHasManage) {
                    // Parent is automatically deselected when no children remain
                }

            } else {
                // If trying to check a permission
                if (permission.slug.startsWith('manage-')) {
                    // When selecting manage, also select corresponding view
                    const baseCategory = permission.slug.replace(/^manage-/, '');
                    const viewPermission = availablePermissions.find(p => p.slug === `view-${baseCategory}`);

                    if (viewPermission) {
                        newSet.add(viewPermission.id);
                    }
                }

                newSet.add(permissionId);
            }

            if (newSet.size > 0) {
                setPermissionError("");
            }

            return newSet;
        });
    };

    const handleGroupToggle = (group: PermissionGroup) => {
        const hasViewSelected = group.viewPermission && selectedPermissions.has(group.viewPermission.id);
        const hasManageSelected = group.managePermission && selectedPermissions.has(group.managePermission.id);
        const hasAnySelected = hasViewSelected || hasManageSelected;

        setSelectedPermissions(prev => {
            const newSet = new Set(prev);

            if (hasAnySelected) {
                // Remove all permissions for this group when parent is deselected
                if (group.viewPermission) newSet.delete(group.viewPermission.id);
                if (group.managePermission) newSet.delete(group.managePermission.id);
            } else {
                // Add view permission (auto-selected and will be disabled when parent is selected)
                if (group.viewPermission) newSet.add(group.viewPermission.id);
            }

            if (newSet.size > 0) {
                setPermissionError("");
            }

            return newSet;
        });
    };

    // Helper function to check if view permission should be disabled
    const isViewPermissionDisabled = (viewPermissionId: string) => {
        if (viewOnly) return true;

        const viewPermission = availablePermissions.find(p => p.id === viewPermissionId);
        if (!viewPermission || !viewPermission.slug.startsWith('view-')) return false;

        const base = viewPermission.slug.replace(/^view-/, '');
        const managePermission = availablePermissions.find(p => p.slug === `manage-${base}`);

        return !!(managePermission && selectedPermissions.has(managePermission.id));
    };



    const getCategoryDisplayName = (category: string) => {
        return category
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const validateAndSave = async () => {
        let hasError = false;

        // Validate role name (skip validation for immutable roles during updates)
        if (!(role?.id && role?.is_mutable === false)) {
            if (!roleName.trim()) {
                setRoleNameError("Please enter a role name before saving.");
                hasError = true;
            } else if (roleName.trim().length < 2) {
                setRoleNameError("Role name must be at least 2 characters long.");
                hasError = true;
            } else {
                setRoleNameError("");
            }
        }

        // Validate permissions
        if (selectedPermissions.size === 0) {
            setPermissionError("Please select at least one permission before saving.");
            hasError = true;
        } else {
            setPermissionError("");
        }

        if (hasError) return;

        const payload = {
            id: role?.id,
            name: (role?.id && role?.is_mutable === false) ? undefined : roleName.trim(),
            slug: role?.id ? undefined : roleName.toLowerCase().replace(/\s+/g, "-"),
            description: (role?.id && role?.is_mutable === false) ? undefined : description.trim() || "",
            permission_ids: Array.from(selectedPermissions),
        };

        try {
            setSubmitting(true);
            onClose(); // close only on success
            await Promise.resolve(onSave(payload));
        } catch (e: any) {
            console.log(e)
            // keep modal open and show error message
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex flex-col items-center justify-center p-4">
            <div className="relative bg-white dark:bg-neutral-900 max-w-2xl w-full rounded-lg shadow-xl border border-gray-200 dark:border-neutral-700 flex flex-col max-h-[90vh]">
                {isLoading && (
                    <div className="absolute inset-0 bg-white/70 dark:bg-neutral-900/70 flex items-center justify-center z-50">
                        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
                    </div>
                )}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-neutral-700">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {viewOnly ? "View Role" : (role?.id ? "Update Role" : "Create Role")}
                    </h2>
                    <button
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 cursor-pointer outline-none transition-colors"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Role Name <span style={{ color: "red" }}>*</span>
                                {role?.is_mutable === false && (
                                    <span className="ml-2 text-xs text-orange-600 dark:text-orange-400 font-normal">
                                        (System Role - Cannot be modified)
                                    </span>
                                )}
                            </label>
                            <input
                                type="text"
                                value={roleName}
                                onChange={(e) => {
                                    setRoleName(e.target.value);
                                    setRoleNameError("");
                                }}
                                disabled={viewOnly || role?.is_mutable === false}
                                className={`w-full px-3 py-2 border rounded-md text-sm min-h-11 outline-[var(--brand-500)] ${roleNameError ? "border-red-500" : "border-gray-300 dark:border-neutral-700"} bg-white dark:bg-neutral-800 ${(viewOnly || role?.is_mutable === false) ? 'opacity-60 cursor-not-allowed' : ''}`}
                            />
                            {roleNameError && <p className="text-red-500 text-xs mt-1">{roleNameError}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Description
                                {role?.is_mutable === false && (
                                    <span className="ml-2 text-xs text-orange-600 dark:text-orange-400 font-normal">
                                        (Cannot be modified)
                                    </span>
                                )}
                            </label>
                            <textarea
                                rows={2}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                disabled={viewOnly || role?.is_mutable === false}
                                className={`w-full px-3 py-2 border rounded-md text-sm border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 min-h-28 outline-[var(--brand-500)] resize-none ${(viewOnly || role?.is_mutable === false) ? 'opacity-60 cursor-not-allowed' : ''}`}
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="mb-4">
                                <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
                                    Permissions <span className="text-red-500">*</span>
                                </h3>
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                    Select the permissions this role should have access to.
                                </div>
                            </div>

                            {groupedPermissions.map((group) => {
                                // Keep parent in sync with children (always boolean)
                                const hasViewSelected = !!(group.viewPermission && selectedPermissions.has(group.viewPermission.id));
                                const hasManageSelected = !!(group.managePermission && selectedPermissions.has(group.managePermission.id));
                                const hasAnySelected = hasViewSelected || hasManageSelected;

                                return (
                                    <div key={group.category} className="border rounded-lg border-gray-300 dark:border-neutral-700 p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            size="small"
                                                            checked={hasAnySelected}
                                                            onChange={() => handleGroupToggle(group)}
                                                            indeterminate={hasViewSelected !== hasManageSelected && (hasViewSelected || hasManageSelected)}
                                                            disabled={viewOnly}
                                                            className="circle-check"
                                                        />
                                                    }
                                                    label={
                                                        <span className="text-black dark:text-white text-sm font-medium">
                                                            {getCategoryDisplayName(group.category)}
                                                        </span>
                                                    }
                                                    className="checkbox-formlabel !items-center [&>.MuiCheckbox-root]:!top-0.25"
                                                />
                                                {(group.viewPermission?.description || group.managePermission?.description) && (
                                                    <Tooltip title={group.viewPermission?.description || group.managePermission?.description || ""}>
                                                        <Info size={14} className="text-gray-400 cursor-help" />
                                                    </Tooltip>
                                                )}
                                            </div>
                                        </div>

                                        {hasAnySelected && (
                                            <div className="ml-6 space-y-2 border-l-2 border-gray-200 dark:border-neutral-600 pl-4">
                                                {group.viewPermission && (
                                                    <FormControlLabel
                                                        control={
                                                            <Checkbox
                                                                size="small"
                                                                checked={selectedPermissions.has(group.viewPermission.id)}
                                                                onChange={() => togglePermission(group.viewPermission!.id)}
                                                                disabled={isViewPermissionDisabled(group.viewPermission.id)}
                                                                className="circle-check"
                                                            />
                                                        }
                                                        label={
                                                            <div className="text-xs">
                                                                <div className={`text-gray-700 dark:text-gray-300 ${isViewPermissionDisabled(group.viewPermission.id) ? 'opacity-60' : ''}`}>
                                                                    {group.viewPermission.name}
                                                                    {isViewPermissionDisabled(group.viewPermission.id) && (
                                                                        <span className="text-gray-500 text-[10px] ml-1">(required)</span>
                                                                    )}
                                                                </div>
                                                                <div className={`text-gray-500 text-[11px] ${isViewPermissionDisabled(group.viewPermission.id) ? 'opacity-60' : ''}`}>
                                                                    {group.viewPermission.description}
                                                                </div>
                                                            </div>
                                                        }
                                                        className="checkbox-formlabel !items-start [&>.MuiCheckbox-root]:!top-0"
                                                    />
                                                )}
                                                {group.managePermission && (
                                                    <FormControlLabel
                                                        control={
                                                            <Checkbox
                                                                size="small"
                                                                checked={selectedPermissions.has(group.managePermission.id)}
                                                                onChange={() => togglePermission(group.managePermission!.id)}
                                                                disabled={viewOnly}
                                                                className="circle-check"
                                                            />
                                                        }
                                                        label={
                                                            <div className="text-xs">
                                                                <div className="text-gray-700 dark:text-gray-300">{group.managePermission.name}</div>
                                                                <div className="text-gray-500 text-[11px]">{group.managePermission.description}</div>
                                                            </div>
                                                        }
                                                        className="checkbox-formlabel !items-start [&>.MuiCheckbox-root]:!top-0"
                                                    />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            {permissionError && <p className="text-red-500 text-xs mt-2">{permissionError}</p>}

                            {/* <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <div className="text-xs text-blue-700 dark:text-blue-300">
                                    <strong>Selected Permissions:</strong> {selectedPermissions.size} 
                                    {selectedPermissions.size > 0 && (
                                        <span className="ml-2">
                                            ({Array.from(selectedPermissions).map(id => 
                                                availablePermissions.find(p => p.id === id)?.name
                                            ).filter(Boolean).join(", ")})
                                        </span>
                                    )}
                                </div>
                            </div> */}
                        </div>
                    </div>
                </div>
                <div className="flex gap-3 justify-end items-center p-6 border-t border-gray-200 dark:border-neutral-700">
                    <button
                        type="button"
                        className="px-4 py-2 text-sm rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-neutral-700 dark:hover:bg-neutral-600 text-gray-700 dark:text-gray-300 transition-colors duration-200"
                        onClick={onClose}
                    >
                        {viewOnly ? 'Close' : 'Cancel'}
                    </button>
                    {!viewOnly && (
                        <button
                            type="button"
                            className="py-2 px-6 min-h-10 bg-brand-600 hover:bg-brand-500 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors duration-200"
                            onClick={validateAndSave}
                            disabled={submitting || !roleName.trim() || selectedPermissions.size === 0}
                        >
                            {submitting && (
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                            )}
                            {role?.id ? "Update Role" : "Create Role"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CreateOrUpdateRoleModal;