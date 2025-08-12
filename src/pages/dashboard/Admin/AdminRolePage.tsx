import React, { useState } from "react";
import {
  Typography,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
} from "@mui/material";

import { Button } from "@/components/ui/ButtonVariants";
import CreateOrUpdateRoleModal from "@/components/Admin/role/modals/CreateOrUpdateRoleModal";
import {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useGetPermissionsQuery,
} from "@/store/api/rolePermissionApi";
import { PERMISSION_SLUGS, usePermissions } from "@/hooks/usePermissions";
import { PermissionGate } from "@/components/auth/PermissionGate";

const RolePage = () => {
  const { getResourcePermissions } = usePermissions();
  const [showModal, setShowModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuRole, setMenuRole] = useState<any | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const { data: roles = [], isLoading, refetch } = useGetRolesQuery();
  const { data: permissions = [] } = useGetPermissionsQuery();
  const [createRole, { isLoading: isCreating }] = useCreateRoleMutation();
  const [updateRole, { isLoading: isUpdating }] = useUpdateRoleMutation();
  const [deleteRole, { isLoading: isDeleting }] = useDeleteRoleMutation();

  // Get role permissions
  const rolePermissions = getResourcePermissions('roles');

  // Check if user has view permissions
  if (!rolePermissions.canView) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            You don&apos;t have permission to view roles.
          </p>
        </div>
      </div>
    );
  }


  const handleSave = async (roleData: {
    id?: number;
    name?: string;
    slug?: string;
    description?: string;
    permission_ids: string[];
  }) => {
    const payload: any = {
      permission_ids: roleData.permission_ids,
    };

    // Only include name and description if they are provided (not undefined for immutable roles)
    if (roleData.name !== undefined) {
      payload.name = roleData.name;
    }
    if (roleData.description !== undefined) {
      payload.description = roleData.description;
    }
    if (roleData.slug !== undefined) {
      payload.slug = roleData.slug;
    }

    try {
      if (roleData.id) {
        const { slug, ...updatePayload } = payload;
        await updateRole({ id: String(roleData.id), changes: updatePayload }).unwrap();
        console.log(slug);
      } else {
        await createRole(payload).unwrap();
      }
      await refetch();
    } catch (err) {
      // alert("Error saving role");
      console.error(err);
    } finally {
      setShowModal(false);
      setSelectedRole(null);
    }
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, role: any) => {
    setAnchorEl(event.currentTarget);
    setMenuRole(role);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuRole(null);
  };

  const handleEdit = () => {
    if (!menuRole?.id) return;
    setSelectedRole({
      id: menuRole.id,
      name: menuRole.name,
      slug: menuRole.slug,
      description: menuRole.description,
      is_mutable: menuRole.is_mutable,
      permissions: menuRole.permissions
    });
    setShowModal(true);
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    console.log("menuRole ==============>>>>>>>  ", menuRole);
    setConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    console.log("menuRole 222222222  ==============>>>>>>>  ", menuRole);
    if (!menuRole?.id) return;
    try {
      await deleteRole(String(menuRole.id)).unwrap();
      await refetch();
    } catch (error) {
      // alert("Error deleting role.");
      console.error(error);
    } finally {
      setConfirmDeleteOpen(false);
      setMenuRole(null);
      handleMenuClose();
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">Role Management</h2>
        <div className="ml-auto">
          <PermissionGate permission={PERMISSION_SLUGS.ROLES.MANAGE}>
            <button className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none"
              onClick={() => { setSelectedRole(null); setShowModal(true); }}
            >
              Create Role
            </button>
          </PermissionGate>
        </div>
      </div>

      <div className="wh-box mt-4">
        {/* <h3 className="text-gray-900 dark:text-white text-[20px] leading-[30px] font-semibold mb-3">Role Management</h3> */}
        {isLoading ? (
          <div className="py-8 flex gap-2 justify-center items-center text-brand-700 text-[18px] font-semibold">
            <CircularProgress size="24px" color="inherit" sx={{ color: 'theme(colors.brand.700)' }} /> Loading roles...
          </div>
        ) : roles.length === 0 ? (
          <Typography color="text.secondary">No roles found.</Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Role Name</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="!align-middle">{role.name}</TableCell>
                    <TableCell className="!align-middle" align="right">
                      <PermissionGate permission={PERMISSION_SLUGS.ROLES.VIEW}>
                        <button
                          className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
                          onClick={(e) => handleMenuClick(e, role)}
                        >
                          <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-5 dark:brightness-1 dark:invert" />
                        </button>
                      </PermissionGate>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </div>

      {/* Context Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <MenuItem onClick={handleEdit}>
          {rolePermissions.canManage ? 'Edit' : 'View'}
        </MenuItem>
        {rolePermissions.canManage && (
          <MenuItem onClick={handleDeleteClick} className="danger">Delete</MenuItem>
        )}
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete {menuRole?.name ? `the role "${menuRole.name}"` : "this role"}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteOpen(false)} variant="outline">
            Cancel
          </Button>
          <Button color="error" onClick={handleConfirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create/Update Modal */}
      {showModal && (
        <CreateOrUpdateRoleModal
          onClose={() => {
            setShowModal(false);
            setSelectedRole(null);
          }}
          onSave={handleSave}
          role={selectedRole}
          availablePermissions={permissions}
          viewOnly={!rolePermissions.canManage}
        />
      )}

      {/* Loading Modal */}
      <Dialog open={isCreating || isUpdating || isDeleting} maxWidth="xs">
        <DialogContent sx={{ textAlign: 'center', py: 3 }}>
          <CircularProgress size={40} sx={{ mb: 2 }} />
          <Typography variant="body1">
            {isCreating && "Creating role..."}
            {isUpdating && "Updating role..."}
            {isDeleting && "Deleting role..."}
          </Typography>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RolePage;