export interface iRoles {
    id: string;
    name: string;
    description: string | null;
    permissions?: any;
    createdAt: string;
    updatedAt: string;
    is_mutable?: boolean;
}

export interface iCreateRoleRequest {
    name: string;
    description?: string;
    permissions?: any;
    isActive?: boolean;
}

export interface iUpdateRoleRequest {
    name?: string;
    description?: string;
    permissions?: any;
    isActive?: boolean;
}

export interface iPermissions {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface iCreatePermissionRequest {
    name: string;
    description?: string;
    isActive?: boolean;
}

export interface iUpdatePermissionRequest {
    name?: string;
    description?: string;
    isActive?: boolean;
}