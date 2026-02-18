import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Checkbox, FormControlLabel } from "@mui/material";

import {
	useCreateRoleMutation,
	useGetPermissionsQuery,
	useGetRoleQuery,
	useUpdateRoleMutation,
} from "@/store/api/rolePermissionApi";
import { usePermissions } from "@/hooks/usePermissions";
import type { iPermissions } from "@/types/rolePermissionDataTypes";

type PermissionGroup = {
	category: string;
	viewPermission?: iPermissions;
	managePermission?: iPermissions;
	name?: string;
};

const RoleFormPage = () => {
	const navigate = useNavigate();
	const { id } = useParams();

	const isEditMode = Boolean(id);

	const { data: roleData, isLoading } = useGetRoleQuery(id!, {
		skip: !isEditMode,
	});

	const { data: permissions = [] } = useGetPermissionsQuery();

	const { hasManagePermission, hasViewPermission } = usePermissions();

	const [roleName, setRoleName] = useState("");
	const [description, setDescription] = useState("");
	const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());

	const [roleNameError, setRoleNameError] = useState("");
	const [permissionError, setPermissionError] = useState("");
	const [submitting, setSubmitting] = useState(false);

	useEffect(() => {
		if (roleData) {
			setRoleName(roleData.name || "");
			setDescription(roleData.description || "");

			const ids = roleData.permissions?.map((p) => p.id) || [];
			setSelectedPermissions(new Set(ids));
		}
	}, [roleData]);

	const HIDDEN_PERMISSION_SLUGS = new Set<string>([
		"manage-subscription-plans",
		"view-subscription-plans",
		"view-credits",
		"manage-credits",
		"view-subscriber-settings",
		"manage-subscriber-settings",
		"view-agent-performance",
		"manage-agent-performance",
	]);

	const filteredPermissions = permissions.filter((p) => !HIDDEN_PERMISSION_SLUGS.has(p.slug));

	const grantablePermissions = useMemo(() => {
		const canGrant = (p: iPermissions) => {
			if (p.slug === "contact-sales") return true;

			const base = p.slug.replace(/^(view|manage)-/, "");

			if (p.slug.startsWith("manage-")) {
				return hasManagePermission(base);
			}

			if (p.slug.startsWith("view-")) {
				return hasViewPermission(base) || hasManagePermission(base);
			}

			return false;
		};

		return filteredPermissions.filter(canGrant);
	}, [filteredPermissions, hasManagePermission, hasViewPermission]);

	const groupedPermissions = useMemo(() => {
		return grantablePermissions
			.reduce<PermissionGroup[]>((acc, permission) => {
				const baseCategory = permission.slug.replace(/^(view|manage)-/, "");
				const isStandalone = permission.slug === "contact-sales";

				const action = isStandalone ? "view" : permission.slug.startsWith("view-") ? "view" : "manage";

				let group = acc.find((g) => g.category === baseCategory);

				if (!group) {
					group = {
						category: baseCategory,
						name:
							baseCategory === "contact-sales"
								? "Contact Sales"
								: baseCategory
										.split("-")
										.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
										.join(" "),
					};
					acc.push(group);
				}

				if (action === "view") {
					group.viewPermission = permission;
				} else {
					group.managePermission = permission;
				}

				return acc;
			}, [])
			.sort((a, b) => a.category.localeCompare(b.category));
	}, [grantablePermissions]);

	const togglePermission = (permissionId: string) => {
		const permission = grantablePermissions.find((p) => p.id === permissionId);
		if (!permission) return;

		setSelectedPermissions((prev) => {
			const newSet = new Set(prev);
			const isSelected = newSet.has(permissionId);

			if (isSelected) {
				if (permission.slug.startsWith("view-")) {
					const base = permission.slug.replace(/^view-/, "");
					const managePermission = grantablePermissions.find((p) => p.slug === `manage-${base}`);

					if (managePermission && newSet.has(managePermission.id)) {
						return prev;
					}
				}

				newSet.delete(permissionId);
			} else {
				if (permission.slug.startsWith("manage-")) {
					const base = permission.slug.replace(/^manage-/, "");
					const viewPermission = grantablePermissions.find((p) => p.slug === `view-${base}`);

					if (viewPermission) newSet.add(viewPermission.id);
				}

				newSet.add(permissionId);
			}

			return newSet;
		});
	};

	const { getResourcePermissions } = usePermissions();
	const rolePermissions = getResourcePermissions("subscriber-roles");

	const viewOnly = !rolePermissions.canManage;

	const [createRole] = useCreateRoleMutation();
	const [updateRole] = useUpdateRoleMutation();

	const handleSubmit = async () => {
		let hasError = false;

		// ✅ Role name validation (skip if immutable system role)
		if (!(isEditMode && roleData?.is_mutable === false)) {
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

		// ✅ Permission validation
		if (selectedPermissions.size === 0) {
			setPermissionError("Please select at least one permission before saving.");
			hasError = true;
		} else {
			setPermissionError("");
		}

		if (hasError) return;

		try {
			setSubmitting(true);

			if (isEditMode) {
				const updatePayload = {
					name: roleData?.is_mutable === false ? undefined : roleName.trim(),
					description: roleData?.is_mutable === false ? undefined : description.trim() || "",
					permission_ids: Array.from(selectedPermissions),
				};

				await updateRole({
					id: id!,
					changes: updatePayload,
				}).unwrap();
			} else {
				const createPayload = {
					name: roleName.trim(), // ✅ always string
					description: description.trim() || "",
					permission_ids: Array.from(selectedPermissions),
				};

				await createRole(createPayload).unwrap();
			}

			navigate("/dashboard/admin?tab=roles");
		} catch (err) {
			console.error(err);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		// <div className="fixed inset-0 bg-black/50 z-50 flex flex-col items-center justify-center p-4">
		<div className="p-6">
			<div className="relative bg-white dark:bg-neutral-900 max-w-6xl w-full rounded-lg shadow-xl border border-gray-200 dark:border-neutral-700 flex flex-col max-h-[90vh]">
				{isLoading && (
					<div className="absolute inset-0 bg-white/70 dark:bg-neutral-900/70 flex items-center justify-center z-50">
						<div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
					</div>
				)}

				<div className="flex items-center justify-between border-b border-gray-200 dark:border-neutral-700 text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[30px] font-semibold text-left px-4 md:px-6 py-4 md:py-6">
					<h2 className="">{viewOnly ? "View Role" : roleData?.id ? "Update Role" : "Create Role"}</h2>
				</div>

				<div className="flex-1 overflow-y-auto p-6">
					<div className="space-y-4">
						<div>
							<label className="field-label required">
								Role Name
								{roleData?.is_mutable === false && (
									<span className="ml-2 text-xs font-normal text-error-500 dark:text-error-400">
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
								disabled={viewOnly || roleData?.is_mutable === false}
								className={`field ${roleNameError ? "!border-red-500" : ""} ${viewOnly || roleData?.is_mutable === false ? "opacity-60 cursor-not-allowed" : ""}`}
							/>
							{roleNameError && <p className="field-error">{roleNameError}</p>}
						</div>

						<div>
							<label className="field-label">
								Description
								{roleData?.is_mutable === false && (
									<span className="ml-2 text-xs font-normal text-error-500 dark:text-error-400">
										(Cannot be modified)
									</span>
								)}
							</label>
							<textarea
								rows={2}
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								disabled={viewOnly || roleData?.is_mutable === false}
								className={`field ${viewOnly || roleData?.is_mutable === false ? "opacity-60 cursor-not-allowed" : ""}`}
							/>
						</div>

						<div className="flex flex-col">
							<h3 className="text-gray-900 dark:text-white text-xl font-medium mt-2">
								Allows Permissions for
							</h3>

							{groupedPermissions.map((group) => (
								<div
									key={group.category}
									className="flex flex-wrap border-b border-b-[#E9EAEB] dark:border-b-gray-700 py-6"
								>
									<div className="inline-flex w-full sm:w-[336px] sm:max-w-1/3 sm:pr-6 pb-3 sm:pb-0 text-gray-700 dark:text-gray-200 font-medium">
										{group.name}
									</div>

									<div className="flex flex-col w-full flex-1">
										<div className="flex flex-col w-full flex-1 gap-8">
											{/* VIEW PERMISSION */}
											{group.viewPermission && (
												<FormControlLabel
													control={
														<Checkbox
															size="small"
															checked={selectedPermissions.has(group.viewPermission.id)}
															onChange={() => togglePermission(group.viewPermission!.id)}
															disabled={viewOnly}
															className="circle-check v2 !-mt-1.75"
														/>
													}
													label={
														<div className="flex flex-col gap-0.75">
															<div className="text-gray-700 dark:text-gray-50 text-sm">
																{group.viewPermission.name}
																{group.viewPermission.slug.startsWith("view-") && (
																	<span className="ml-1 text-xs text-gray-500">
																		(required)
																	</span>
																)}
															</div>
															<div className="text-gray-600 dark:text-gray-300 text-xs">
																{group.viewPermission.description}
															</div>
														</div>
													}
													className="checkbox-formlabel !items-start [&>.MuiCheckbox-root]:!top-0"
												/>
											)}

											{/* MANAGE PERMISSION */}
											{group.managePermission && (
												<FormControlLabel
													control={
														<Checkbox
															size="small"
															checked={selectedPermissions.has(group.managePermission.id)}
															onChange={() =>
																togglePermission(group.managePermission!.id)
															}
															disabled={viewOnly}
															className="circle-check v2 !-mt-1.75"
														/>
													}
													label={
														<div className="flex flex-col gap-0.75">
															<div className="text-gray-700 dark:text-gray-50 text-sm">
																{group.managePermission.name}
															</div>
															<div className="text-gray-600 dark:text-gray-300 text-xs">
																{group.managePermission.description}
															</div>
														</div>
													}
													className="checkbox-formlabel !items-start [&>.MuiCheckbox-root]:!top-0"
												/>
											)}
										</div>
									</div>
								</div>
							))}

							{permissionError && <p className="text-red-500 text-xs mt-2">{permissionError}</p>}
						</div>

						<div className="flex flex-wrap gap-3 justify-between items-center w-full">
							<button
								type="button"
								className="site-btn border-btn gray"
								onClick={() => navigate("/dashboard/admin?tab=roles")}
							>
								{viewOnly ? "Close" : "Back"}
							</button>
							{!viewOnly && (
								<button
									type="button"
									className="site-btn"
									onClick={handleSubmit}
									disabled={!roleName.trim() || selectedPermissions.size === 0}
								>
									{submitting && (
										<span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
									)}
									{roleData?.id ? "Save Changes" : "Create Role"}
								</button>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default RoleFormPage;
